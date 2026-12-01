
# canonical-check.ps1
# Run from the project root while "ng serve" is running:
# powershell -NoProfile -ExecutionPolicy Bypass -File .\canonical-check.ps1

param(
    [string]$Base = "http://localhost:4200",
    [string]$Prod = "https://drsaketmundhada.com"
)

$ErrorActionPreference = "Stop"

# ---------- Find Microsoft Edge ----------
$edgeCandidates = @(
    "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    "C:\Program Files\Microsoft\Edge\Application\msedge.exe"
)

$edge = $edgeCandidates |
    Where-Object { Test-Path $_ } |
    Select-Object -First 1

if (-not $edge) {
    Write-Host "Microsoft Edge was not found." -ForegroundColor Red
    exit 1
}

Write-Host "Microsoft Edge: $edge"
Write-Host ""
Write-Host "========== CANONICAL AUDIT ==========" -ForegroundColor Cyan

# ---------- Extract canonical href values ----------
function Get-CanonicalHrefs {
    param([AllowEmptyString()][string]$Html)

    $values = @()

    if ([string]::IsNullOrWhiteSpace($Html)) {
        return ,$values
    }

    $linkTags = [regex]::Matches(
        $Html,
        '<link\b[^>]*>',
        [System.Text.RegularExpressions.RegexOptions]::IgnoreCase
    )

    foreach ($tagMatch in $linkTags) {
        $tag = $tagMatch.Value

        $relMatch = [regex]::Match(
            $tag,
            '\brel\s*=\s*["'']([^"'']*)["'']',
            [System.Text.RegularExpressions.RegexOptions]::IgnoreCase
        )

        if (-not $relMatch.Success) {
            continue
        }

        $relTokens = @($relMatch.Groups[1].Value -split '\s+')

        if ($relTokens -notcontains "canonical") {
            continue
        }

        $hrefMatch = [regex]::Match(
            $tag,
            '\bhref\s*=\s*["'']([^"'']*)["'']',
            [System.Text.RegularExpressions.RegexOptions]::IgnoreCase
        )

        if ($hrefMatch.Success) {
            $values += [System.Net.WebUtility]::HtmlDecode(
                $hrefMatch.Groups[1].Value.Trim()
            )
        }
        else {
            $values += ""
        }
    }

    return ,$values
}

# ---------- Normalize URLs for comparison ----------
function Normalize-CanonicalUrl {
    param([AllowNull()][string]$Url)

    if ([string]::IsNullOrWhiteSpace($Url)) {
        return ""
    }

    $clean = $Url.Trim()
    $clean = ($clean -split '[?#]', 2)[0]

    try {
        $uri = [System.Uri]$clean

        if ($uri.IsAbsoluteUri) {
            $authority = $uri.GetLeftPart(
                [System.UriPartial]::Authority
            )

            $path = $uri.AbsolutePath.TrimEnd('/')

            if ([string]::IsNullOrEmpty($path)) {
                return ($authority + "/").ToLowerInvariant()
            }

            return ($authority + $path).ToLowerInvariant()
        }
    }
    catch {
        # Fall through to basic string normalization.
    }

    return $clean.TrimEnd('/').ToLowerInvariant()
}

# ---------- Build the expected canonical URL ----------
function Get-ExpectedCanonical {
    param(
        [string]$ProductionDomain,
        [string]$Path
    )

    $domain = $ProductionDomain.Trim().TrimEnd('/')

    if ($Path -eq "/") {
        return "$domain/"
    }

    return "$domain$Path"
}

# ---------- Build the list of paths ----------
$paths = @(
    '/',
    '/about',
    '/services',
    '/appointment',
    '/gallery',
    '/blog',
    '/contact'
)

# ---------- Service pages ----------
$serviceSlugFile = ".\src\app\service-slugs.ts"

if (-not (Test-Path $serviceSlugFile)) {
    Write-Host "Missing file: $serviceSlugFile" -ForegroundColor Red
    Write-Host "Run this script from the project root." -ForegroundColor Yellow
    exit 1
}

$slugText = Get-Content $serviceSlugFile -Raw

$slugs = @(
    [regex]::Matches(
        $slugText,
        "['""]([a-z0-9-]+-in-nagpur)['""]"
    ) |
    ForEach-Object {
        $_.Groups[1].Value
    } |
    Select-Object -Unique
)

$paths += $slugs | ForEach-Object {
    "/$_"
}

# ---------- Location pages ----------
$paths += '/knee-replacement-specialist-nagpur'

$areas = @(
    'dharampeth',
    'civil-lines',
    'sadar',
    'wardha-road',
    'manish-nagar',
    'pratap-nagar',
    'trimurti-nagar',
    'narendra-nagar',
    'somalwada',
    'khamla',
    'ramdaspeth',
    'bajaj-nagar',
    'laxmi-nagar',
    'sitabuldi'
)

$paths += $areas | ForEach-Object {
    "/knee-replacement-specialist-near-$_-nagpur"
}

# ---------- Blog posts ----------
$blogDataFile = ".\src\app\blog\blog.data.ts"

if (-not (Test-Path $blogDataFile)) {
    Write-Host "Missing file: $blogDataFile" -ForegroundColor Red
    exit 1
}

$blogText = Get-Content $blogDataFile -Raw

$blogSlugs = @(
    [regex]::Matches(
        $blogText,
        "slug\s*:\s*['""]([^'""]+)['""]"
    ) |
    ForEach-Object {
        $_.Groups[1].Value
    } |
    Select-Object -Unique
)

$paths += $blogSlugs | ForEach-Object {
    "/blog/$_"
}

# Remove duplicate paths.
$paths = @($paths | Select-Object -Unique)

Write-Host ("Service pages: {0}" -f $slugs.Count)
Write-Host ("Location pages: {0}" -f (1 + $areas.Count))
Write-Host ("Blog posts: {0}" -f $blogSlugs.Count)
Write-Host ("Total URLs: {0}" -f $paths.Count)
Write-Host ("Local site: {0}" -f $Base)
Write-Host ("Expected domain: {0}" -f $Prod)
Write-Host ""

if ($slugs.Count -eq 0) {
    Write-Host "WARNING: No service slugs found." -ForegroundColor Yellow
}

if ($blogSlugs.Count -eq 0) {
    Write-Host "WARNING: No blog slugs found." -ForegroundColor Yellow
}

# ---------- Check the local server ----------
try {
    $null = Invoke-WebRequest `
        -Uri ($Base.TrimEnd('/') + '/') `
        -UseBasicParsing `
        -TimeoutSec 10
}
catch {
    Write-Host "WARNING: Could not verify $Base." -ForegroundColor Yellow
    Write-Host "Make sure ng serve is running in another terminal." -ForegroundColor Yellow
    Write-Host "Continuing with the audit..." -ForegroundColor Yellow
    Write-Host ""
}

# ---------- Scan pages using Edge ----------
$tempProfile = Join-Path $env:TEMP (
    "edge-canonical-" + [guid]::NewGuid().ToString("N")
)

$results = @()
$i = 0

try {
    foreach ($p in $paths) {
        $i++

        $url = $Base.TrimEnd('/') + $p
        $html = ""
        $pageLoaded = $false
        $canonicals = @()
        $loadError = ""

        Write-Host (
            "Scanning {0}/{1}: {2}" -f $i, $paths.Count, $p
        )

        # Try twice, with a longer rendering budget on the second attempt.
        foreach ($attempt in 1..2) {
            $budget = if ($attempt -eq 1) {
                12000
            }
            else {
                25000
            }

            $profileForAttempt = "$tempProfile-$attempt"
            $html = ""

            try {
                $edgeOutput = & $edge `
                    --headless=new `
                    --disable-gpu `
                    --no-first-run `
                    --no-default-browser-check `
                    --disable-extensions `
                    "--user-data-dir=$profileForAttempt" `
                    "--virtual-time-budget=$budget" `
                    --dump-dom `
                    "$url" 2>$null

                $html = ($edgeOutput | Out-String)

                if (-not [string]::IsNullOrWhiteSpace($html)) {
                    $canonicals = @(
                        Get-CanonicalHrefs -Html $html
                    )

                    # Detect whether Edge returned HTML.
                    # Do not rely only on the browser exit code.
                    if (
                        $html -match '<html\b' -or
                        $html -match '<!doctype\s+html' -or
                        $html -match '<head\b' -or
                        $html -match '<body\b' -or
                        $canonicals.Count -gt 0
                    ) {
                        $pageLoaded = $true
                    }
                }

                if ($pageLoaded) {
                    break
                }
            }
            catch {
                $loadError = $_.Exception.Message
            }
        }

        # Extract canonical values again after the final attempt.
        $canonicals = @(Get-CanonicalHrefs -Html $html)
        $canonicalCount = $canonicals.Count

        $actual = ""

        if ($canonicalCount -gt 0) {
            # IMPORTANT: cast the value to string.
            # This fixes the System.Object[] .Trim() error.
            $actual = [string]$canonicals[0]
        }

        $expected = Get-ExpectedCanonical `
            -ProductionDomain $Prod `
            -Path $p

        $normalizedActual = Normalize-CanonicalUrl `
            -Url ([string]$actual)

        $normalizedExpected = Normalize-CanonicalUrl `
            -Url ([string]$expected)

        # Determine whether the canonical is relative.
        $isRelative = $false

        if (-not [string]::IsNullOrWhiteSpace($actual)) {
            $parsedActual = $null

            $isAbsolute = [System.Uri]::TryCreate(
                ([string]$actual),
                [System.UriKind]::Absolute,
                [ref]$parsedActual
            )

            $isRelative = -not $isAbsolute
        }

        # ---------- Determine status ----------
        if (-not $pageLoaded) {
            $status = "PAGE LOAD FAILED"
        }
        elseif ($canonicalCount -eq 0) {
            $status = "MISSING"
        }
        elseif ($canonicalCount -gt 1) {
            $status = "DUPLICATE"
        }
        elseif ($isRelative) {
            $status = "RELATIVE"
        }
        elseif ($normalizedActual -ne $normalizedExpected) {
            $status = "WRONG"
        }
        else {
            $status = "CORRECT"
        }

        # ---------- Categorize page ----------
        if ($p -match '^/blog/.+') {
            $category = "Blog post"
        }
        elseif ($p -eq '/blog') {
            $category = "Blog list"
        }
        elseif ($p -match 'specialist') {
            $category = "Location"
        }
        elseif ($p -match '-in-nagpur$') {
            $category = "Service"
        }
        else {
            $category = "Main page"
        }

        $results += [pscustomobject]@{
            Category       = $category
            Path           = $p
            TestedURL      = $url
            Status         = $status
            CanonicalCount = $canonicalCount
            Canonical      = [string]$actual
            Expected       = [string]$expected
            PageLoaded     = [bool]$pageLoaded
            Error          = [string]$loadError
        }

        Write-Host (
            "    {0} | Canonicals: {1} | {2}" -f
            $status,
            $canonicalCount,
            $actual
        )
    }
}
finally {
    foreach ($attempt in 1..2) {
        $profileForAttempt = "$tempProfile-$attempt"

        Remove-Item $profileForAttempt `
            -Recurse `
            -Force `
            -ErrorAction SilentlyContinue
    }
}

# ---------- Final summary ----------
$correct = @(
    $results | Where-Object { $_.Status -eq "CORRECT" }
).Count

$missing = @(
    $results | Where-Object { $_.Status -eq "MISSING" }
).Count

$wrong = @(
    $results | Where-Object { $_.Status -eq "WRONG" }
).Count

$duplicate = @(
    $results | Where-Object { $_.Status -eq "DUPLICATE" }
).Count

$relative = @(
    $results | Where-Object { $_.Status -eq "RELATIVE" }
).Count

$failed = @(
    $results | Where-Object { $_.Status -eq "PAGE LOAD FAILED" }
).Count

Write-Host ""
Write-Host "========== FINAL SUMMARY ==========" -ForegroundColor Cyan
Write-Host ("Correct:          {0}" -f $correct) -ForegroundColor Green
Write-Host ("Missing:          {0}" -f $missing) -ForegroundColor Yellow
Write-Host ("Wrong:            {0}" -f $wrong) -ForegroundColor Yellow
Write-Host ("Duplicate:        {0}" -f $duplicate) -ForegroundColor Yellow
Write-Host ("Relative:         {0}" -f $relative) -ForegroundColor Yellow
Write-Host ("Page load failed: {0}" -f $failed) -ForegroundColor Red
Write-Host ("Total URLs:       {0}" -f $results.Count)

# ---------- Display problem pages ----------
$problems = @(
    $results | Where-Object { $_.Status -ne "CORRECT" }
)

if ($problems.Count -gt 0) {
    Write-Host ""
    Write-Host "========== PAGES TO CHECK ==========" -ForegroundColor Yellow

    $problems |
        Select-Object Path, Status, CanonicalCount, Canonical, Expected, Error |
        Format-Table -AutoSize -Wrap
}
else {
    Write-Host ""
    Write-Host "All canonical tags are correct." -ForegroundColor Green
}

# ---------- Export CSV ----------
$csvPath = Join-Path (
    Get-Location
) "canonical-audit-results.csv"

$results |
    Export-Csv `
        -Path $csvPath `
        -NoTypeInformation `
        -Encoding UTF8

Write-Host ""
Write-Host "CSV report saved to:" -ForegroundColor Cyan
Write-Host $csvPath
