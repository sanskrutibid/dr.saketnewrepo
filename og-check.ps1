
param(
    [string]$Base = "http://localhost:4200",
    [string]$Prod = "https://drsaketmundhada.com"
)

$edge = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
if (-not (Test-Path $edge)) {
    $edge = "C:\Program Files\Microsoft\Edge\Application\msedge.exe"
}
if (-not (Test-Path $edge)) {
    Write-Host "Edge not found" -ForegroundColor Red
    exit 1
}

function Get-Meta($html, $prop) {
    $pattern = '<meta\b[^>]*(?:property|name)\s*=\s*["'']' +
        [regex]::Escape($prop) + '["''][^>]*>'

    foreach ($x in [regex]::Matches(
        $html, $pattern,
        [System.Text.RegularExpressions.RegexOptions]::IgnoreCase
    )) {
        $c = [regex]::Match(
            $x.Value, 'content\s*=\s*["'']([^"'']*)["'']',
            [System.Text.RegularExpressions.RegexOptions]::IgnoreCase
        )
        if ($c.Success -and $c.Groups[1].Value.Trim()) {
            return $c.Groups[1].Value.Trim()
        }
    }
    return $null
}

# Main pages
$paths = @(
    '/', '/about', '/services', '/appointment',
    '/gallery', '/blog', '/contact'
)

# Service pages
$slugText = Get-Content .\src\app\service-slugs.ts -Raw
$slugs = @(
    [regex]::Matches(
        $slugText, "['""]([a-z0-9-]+-in-nagpur)['""]"
    ) | ForEach-Object { '/' + $_.Groups[1].Value }
)
$paths += $slugs

# Location pages
$paths += '/knee-replacement-specialist-nagpur'
$areas = @(
    'dharampeth', 'civil-lines', 'sadar', 'wardha-road',
    'manish-nagar', 'pratap-nagar', 'trimurti-nagar',
    'narendra-nagar', 'somalwada', 'khamla', 'ramdaspeth',
    'bajaj-nagar', 'laxmi-nagar', 'sitabuldi'
)
$paths += $areas | ForEach-Object {
    "/knee-replacement-specialist-near-$_-nagpur"
}

# Blog slugs: read from blog.data.ts
$blogText = Get-Content .\src\app\blog\blog.data.ts -Raw
$blogSlugs = @(
    [regex]::Matches(
        $blogText, "slug\s*:\s*['""]([^'""]+)['""]"
    ) | ForEach-Object { $_.Groups[1].Value } |
        Select-Object -Unique
)
$paths += $blogSlugs | ForEach-Object { "/blog/$_" }

Write-Host (
    "Service pages: {0} | Blog posts: {1} | Total URLs: {2}" -f
    $slugs.Count, $blogSlugs.Count, $paths.Count
) -ForegroundColor Cyan

# Scan pages
Remove-Item "$env:TEMP\edge-og-profile" -Recurse -Force `
    -ErrorAction SilentlyContinue

$og = @()
$i = 0

foreach ($p in $paths) {
    $i++
    $html = ''

    foreach ($attempt in 1..2) {
        $budget = if ($attempt -eq 1) { 10000 } else { 25000 }
        $html = & $edge --headless --disable-gpu `
            "--user-data-dir=$env:TEMP\edge-og-profile" `
            "--virtual-time-budget=$budget" `
            --dump-dom "$Base$p" 2>$null | Out-String

        if (Get-Meta $html 'og:title') { break }
    }

    if ($p -match '^/blog/.+') {
        $cat = 'Blog post'
    } elseif ($p -eq '/blog') {
        $cat = 'Blog list'
    } elseif ($p -match 'specialist') {
        $cat = 'Location'
    } elseif ($p -match '-in-nagpur$') {
        $cat = 'Sub-service'
    } elseif ($p -eq '/services') {
        $cat = 'Services'
    } else {
        $cat = 'Main page'
    }

    $t = Get-Meta $html 'og:title'
    $d = Get-Meta $html 'og:description'
    $img = Get-Meta $html 'og:image'
    $type = Get-Meta $html 'og:type'
    $tw = Get-Meta $html 'twitter:card'
    $url = Get-Meta $html 'og:url'
    $expected = ($Prod.TrimEnd('/') + $p).TrimEnd('/')
    $urlOK = [bool]($url -and $url.TrimEnd('/') -eq $expected)

    $status = 'MISSING'
    if ($t -and $d -and $img -match '^https?://' -and
        $type -and $tw -and $urlOK) {
        $status = 'OK'
    }

    $og += [pscustomobject]@{
        Category = $cat
        Path = $p
        Title = [bool]$t
        Desc = [bool]$d
        Image = [bool]($img -match '^https?://')
        OgType = [bool]$type
        TwCard = [bool]$tw
        UrlOK = $urlOK
        OgUrl = $url
        TitleTxt = $t
        Status = $status
    }

    Write-Host ("{0}/{1} {2} {3}" -f
        $i, $paths.Count, $status, $p)
}

# Summary
Write-Host "`n===== SUMMARY BY CATEGORY =====" -ForegroundColor Cyan

$og | Group-Object Category | ForEach-Object {
    [pscustomobject]@{
        Category = $_.Name
        Total = $_.Count
        OK = @($_.Group | Where-Object Status -eq 'OK').Count
        Missing = @($_.Group | Where-Object Status -eq 'MISSING').Count
    }
} | Format-Table -AutoSize

$ok = @($og | Where-Object Status -eq 'OK').Count
$missing = @($og | Where-Object Status -eq 'MISSING').Count

Write-Host ("OK: {0} | MISSING: {1} | TOTAL: {2}" -f
    $ok, $missing, $og.Count) -ForegroundColor Green

$bad = @($og | Where-Object Status -eq 'MISSING')
if ($bad.Count -gt 0) {
    Write-Host "`n===== PAGES WITH MISSING OR WRONG TAGS =====" `
        -ForegroundColor Yellow
    $bad | Select-Object Path, Title, Desc, Image, OgType,
        TwCard, UrlOK, OgUrl | Format-Table -AutoSize
}

$dups = @(
    $og | Where-Object TitleTxt |
        Group-Object TitleTxt | Where-Object Count -gt 1
)
if ($dups.Count -gt 0) {
    Write-Host "`n===== DUPLICATE og:title =====" -ForegroundColor Yellow
    $dups | Select-Object Count, Name | Format-Table -AutoSize -Wrap
} else {
    Write-Host "No duplicate og:title." -ForegroundColor Green
}
   