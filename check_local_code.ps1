# check_local_code.ps1 - Saket website: LOCAL CODE checker (no install needed)
#
# Ye script aapke computer par website ke source code folder ko padhti hai
# (internet ki zaroorat nahi) aur batati hai fix-pack ka kaunsa item code mein
# ho gaya (DONE) aur kaunsa baaki hai (NOT DONE), file:line ke saath.
#
# RUN (PowerShell mein, project folder ke andar jahan angular.json hai):
#   powershell -ExecutionPolicy Bypass -File .\check_local_code.ps1
# Ya kisi aur jagah se:
#   powershell -ExecutionPolicy Bypass -File .\check_local_code.ps1 -Path "C:\Users\hp\Downloads\dr.saket-main\dr.saket-main"
#
# Status: DONE | NOT DONE | MANUAL (browser/build ke baad dekhna) | WAIT (Dr. Saket ka input)
# Output: list window mein + local_code_report.html (isi folder mein jahan se chalaya)

param([string]$Path = '.')

$root = (Resolve-Path $Path).Path
if (-not (Test-Path (Join-Path $root 'angular.json'))) {
  $sub = Get-ChildItem -Path $root -Directory -ErrorAction SilentlyContinue |
         Where-Object { Test-Path (Join-Path $_.FullName 'angular.json') } | Select-Object -First 1
  if ($sub) { $root = $sub.FullName }
}
$hasAngular = Test-Path (Join-Path $root 'angular.json')
$reportDir = (Get-Location).Path

Write-Host "Project folder: $root" -ForegroundColor Cyan
if (-not $hasAngular) {
  Write-Host "WARNING: angular.json is folder mein nahi mila. Sahi project folder ka -Path do." -ForegroundColor Yellow
}

# ----------------------------------------------------------- read files ----
$exclude = '(^|/)(node_modules|dist|\.angular|\.git|out-tsc|coverage)/'
$Files = New-Object System.Collections.ArrayList
function Walk([string]$dir) {
  foreach ($e in Get-ChildItem -LiteralPath $dir -Force -ErrorAction SilentlyContinue) {
    if ($e.PSIsContainer) {
      if ($e.Name -in 'node_modules', 'dist', '.angular', '.git', 'out-tsc', 'coverage') { continue }
      Walk $e.FullName
    } else { $e }
  }
}
$all = @(Walk $root)
foreach ($f in $all) {
  $rel = ($f.FullName.Substring($root.Length).TrimStart('\', '/')) -replace '\\', '/'
  if ($rel -match $exclude) { continue }
  if ($f.Name -eq 'package-lock.json') { continue }
  if (-not (($f.Name -match '\.(html|ts|json|css|scss|txt|xml|md)$') -or ($f.Name -eq '.htaccess'))) { continue }
  if ($f.Length -gt 1500000) { continue }
  $txt = ''
  try { $txt = [IO.File]::ReadAllText($f.FullName) } catch { continue }
  [void]$Files.Add([pscustomobject]@{ Rel = $rel; Name = $f.Name; Text = $txt; Lines = ($txt -split "`r?`n") })
}
Write-Host ("{0} files scan kiye (node_modules, dist, .git chhod kar)." -f $Files.Count)

# -------------------------------------------------------------- helpers ----
$CODE = '\.(html|ts)$'

function Find-In([string]$pattern, [string]$fileRegex = '\.(html|ts)$') {
  $hits = New-Object System.Collections.ArrayList
  foreach ($f in $Files) {
    if ($f.Rel -notmatch $fileRegex) { continue }
    for ($i = 0; $i -lt $f.Lines.Count; $i++) {
      if ($f.Lines[$i] -match $pattern) { [void]$hits.Add(("{0}:{1}" -f $f.Rel, ($i + 1))) }
    }
  }
  return $hits
}
function Get-File([string]$regex) { return @($Files | Where-Object { $_.Rel -match $regex }) }
function Show-Hits($h) {
  $h = @($h)
  $first = ($h | Select-Object -First 3) -join ', '
  if ($h.Count -gt 3) { $first += (" ... (+{0} aur)" -f ($h.Count - 3)) }
  return $first
}

$Results = New-Object System.Collections.ArrayList
function Rec([string]$stage, [string]$name, [string]$status, [string]$detail = '') {
  [void]$Results.Add([pscustomobject]@{ Stage = $stage; Name = $name; Status = $status; Detail = $detail })
}
# Purani cheez code mein NAHI honi chahiye
function Bad([string]$stage, [string]$name, [string]$pattern, [string]$fileRegex = '\.(html|ts)$') {
  $h = @(Find-In $pattern $fileRegex)
  if ($h.Count -eq 0) { Rec $stage $name 'DONE' '' }
  else { Rec $stage $name 'NOT DONE' ("{0} jagah purana code: {1}" -f $h.Count, (Show-Hits $h)) }
}
# Nayi cheez code mein HONI chahiye
function Good([string]$stage, [string]$name, [string]$pattern, [string]$fileRegex = '\.(html|ts)$') {
  $h = @(Find-In $pattern $fileRegex)
  if ($h.Count -gt 0) { Rec $stage $name 'DONE' ("{0} jagah mila" -f $h.Count) }
  else { Rec $stage $name 'NOT DONE' 'code mein kahin nahi mila' }
}
function Chk([string]$stage, [string]$name, [bool]$cond, [string]$fail = '', [string]$ok = '') {
  if ($cond) { Rec $stage $name 'DONE' $ok } else { Rec $stage $name 'NOT DONE' $fail }
}

$S1 = 'Stage 1 - sitemap, redirects, head, scripts'
$S2 = 'Stage 2 - every address answers as itself'
$S3 = 'Stage 3 - prerender (content in the HTML)'
$S4 = 'Stage 4 - new pages and content'
$SD = 'Doctor inputs (Dr. Saket)'

# ================================================================ STAGE 1 ===
# ---- index.html
$idx = @(Get-File '(^|/)src/index\.html$') | Select-Object -First 1
if (-not $idx) { $idx = @(Get-File '(^|/)index\.html$') | Select-Object -First 1 }
if (-not $idx) {
  Rec $S1 'index.html found' 'NOT DONE' 'index.html project mein nahi mili'
} else {
  $it = $idx.Text
  Rec $S1 ("index.html mili: " + $idx.Rel) 'DONE' ''
  $dm = [regex]::Match($it, 'name\s*=\s*"description"\s+content\s*=\s*"([^"]*)"', 'IgnoreCase,Singleline')
  if (-not $dm.Success) { $dm = [regex]::Match($it, 'content\s*=\s*"([^"]*)"\s+name\s*=\s*"description"', 'IgnoreCase,Singleline') }
  $d = ''; if ($dm.Success) { $d = ($dm.Groups[1].Value -replace '\s+', ' ').Trim() }
  Chk $S1 'index.html meta description is 160 characters or fewer' (($d.Length -gt 0) -and ($d.Length -le 160)) ("{0} characters" -f $d.Length) ("{0} characters" -f $d.Length)
  Chk $S1 'Meta description uses 13+ / 2,000+ / 800+ figures' (($d -like '*13+*') -and ($d -like '*2,000+*') -and ($d -like '*800+*')) ('abhi: ' + $d)
  Chk $S1 'index.html: Zoho placeholder removed' ($it -notmatch 'YOUR_ZOHO_WIDGET_CODE')
  Chk $S1 'index.html: stylesheet links 5 or fewer' (([regex]::Matches($it, 'rel\s*=\s*"stylesheet"', 'IgnoreCase').Count) -le 5) ("{0} stylesheet links" -f [regex]::Matches($it, 'rel\s*=\s*"stylesheet"', 'IgnoreCase').Count)
  $bs = @([regex]::Matches($it, 'bootstrap(?:@|/)(\d+\.\d+\.\d+)') | ForEach-Object { $_.Groups[1].Value } | Sort-Object -Unique)
  Chk $S1 'index.html: one Bootstrap version only' ($bs.Count -le 1) ('versions: ' + ($bs -join ', '))
  $icons = @()
  if ($it -match '(?i)font-?awesome') { $icons += 'FontAwesome' }
  if ($it -match '(?i)bootstrap-icons') { $icons += 'Bootstrap Icons' }
  if ($it -match '(?i)Material\+Icons|material-icons') { $icons += 'Material Icons' }
  Chk $S1 'index.html: one icon set only' ($icons.Count -le 1) ('abhi: ' + ($icons -join ', '))
  Chk $S1 'index.html: Physician schema (JSON-LD) added' ($it -match 'ld\+json' -and $it -match 'Physician') 'schema-home.json ka content index.html mein nahi hai (ya TS mein dekho)'
}
Bad  $S1 'Meta keywords tag removed (html/ts)' 'name\s*[=:]\s*["'']keywords["'']'
Good $S1 'og:image uses assets/og/ image' 'assets/og/'
Bad  $S1 'Zoho placeholder gone from whole project' 'YOUR_ZOHO_WIDGET_CODE' '\.(html|ts|json)$'

# ---- sitemap
$sm = @(Get-File '(^|/)sitemap\.xml$') | Select-Object -First 1
if (-not $sm) {
  Rec $S1 'sitemap.xml project mein hai' 'NOT DONE' 'sitemap.xml code mein nahi mili. public/ folder mein daalo.'
} else {
  $st = $sm.Text
  $locs = @([regex]::Matches($st, '<loc>\s*([^<\s]+)\s*</loc>') | ForEach-Object { $_.Groups[1].Value })
  $miss = @(@('acl-pcl-tear-treatment-in-nagpur','meniscus-tear-treatment-in-nagpur','high-tibial-osteotomy-hto-in-nagpur','gfc-therapy-in-nagpur','goldic-therapy-in-nagpur','foot-and-ankle-treatment-in-nagpur') | Where-Object { $st -notlike ('*' + $_ + '*') })
  Chk $S1 ("sitemap.xml: naye treatment addresses (" + $sm.Rel + ")") ($miss.Count -eq 0) ('missing: ' + ($miss -join ', '))
  Chk $S1 "sitemap.xml: no 'knee-replacement-specialist' pages" ($st -notlike '*knee-replacement-specialist*')
  $mg = @(@('knee-replacement-guide','prp-regenerative-treatment-guide','shoulder-replacement-guide','meniscus-tear-guide','fracture-treatment-guide') | Where-Object { $st -notlike ('*' + $_ + '*') })
  Chk $S1 'sitemap.xml: 5 blog guides' ($mg.Count -eq 0) ('missing: ' + ($mg -join ', '))
  Chk $S1 'sitemap.xml: /location' ($st -like '*drsaketmundhada.com/location*')
  $lm = [regex]::Matches($st, '<lastmod>').Count
  Chk $S1 'sitemap.xml: lastmod dates' (($locs.Count -gt 0) -and ($lm -ge $locs.Count)) ("{0} lastmod for {1} URLs" -f $lm, $locs.Count)
  Chk $S2 'sitemap.xml: /terms and /privacy added' (($st -like '*/terms*') -and ($st -like '*/privacy*')) '/terms ya /privacy sitemap mein nahi'
}

# ---- .htaccess
$ht = @(Get-File '(^|/)\.htaccess$') | Select-Object -First 1
if (-not $ht) {
  Rec $S1 '.htaccess redirects (project mein)' 'NOT DONE' '.htaccess code mein nahi hai. Server par ho sakti hai, par public/ mein bhi rakho taaki deploy par na jaaye.'
} else {
  $h = $ht.Text
  Chk $S1 '.htaccess: 17 old treatment redirects' (([regex]::Matches($h, 'RewriteRule\s+\^[a-z-]+-in-nagpur/\?\$\s+/[a-z-]+-in-nagpur\s+\[R=301')).Count -ge 17) 'treatment redirects poore nahi'
  Chk $S1 '.htaccess: 5 blog redirects' (([regex]::Matches($h, 'RewriteRule\s+\^blog/')).Count -ge 5) 'blog redirects nahi'
  Chk $S1 '.htaccess: /index.html redirect' ($h -match 'index\\\.html')
  Chk $S1 '.htaccess: knee-replacement-specialist-nagpur redirect' ($h -match 'knee-replacement-specialist-nagpur')
}

# ---- llms.txt
$ll = @(Get-File '(^|/)llms\.txt$') | Select-Object -First 1
if (-not $ll) { Rec $S1 'llms.txt hours (project mein)' 'NOT DONE' 'llms.txt code mein nahi mili' }
else { Chk $S1 ("llms.txt: clinic hours 17:00-20:30 (" + $ll.Rel + ")") ($ll.Text -match '17:00|20:30') 'abhi sirf 11:00-16:00 likha hai' }

# ---- homepage / component code
Good $S1 'Phone number is a tel: link' 'href\s*=\s*"tel:\+918518881929"'
Bad  $S1 "'Open in Maps' link (maps/undefined)" 'maps/undefined'
Bad  $S1 'YouTube icon: generic youtube.com link' 'href\s*=\s*"https://www\.youtube\.com/?"'
Good $S1 'YouTube icon: @drsaket.mundhada' 'youtube\.com/@drsaket\.mundhada'
Bad  $S1 'LinkedIn icon: generic linkedin.com link' 'href\s*=\s*"https://(www\.)?linkedin\.com/?"'
Good $S1 'LinkedIn icon: /in/drsaketmundhada' 'linkedin\.com/in/drsaketmundhada'
Bad  $S1 'Old counters (6,000 / 10,000 / awards line)' '\b(6,?000|10,?000)\b|innovations in Healthcare|Medical Awards'
Good $S1 'New counters (2,000 joint replacements / 800 arthroscopies)' '\b2,?000\b.*|\b800\b'
Bad  $S1 "Keyword-stuffed alt text ('Best ...')" 'alt\s*=\s*"[^"]*\bBest [^"]*"' '\.html$'
$h2 = @(Find-In '<h2[^>]*>\s*Dr\.? Saket Mundhada\s*</h2>' '\.html$')
Chk $S1 "Only one <h2>Dr. Saket Mundhada</h2> (slides use <p>)" ($h2.Count -le 1) ("{0} jagah: {1}" -f $h2.Count, (Show-Hits $h2))
Bad  $S1 "Emergency line 'Appointment only'" 'Appointment only'
Bad  $S1 'Copyright stuck on 2025' '(©|&copy;)\s*2025'
Good $S1 'Hours with days (Monday to Saturday)' 'Monday\s*(to|-)\s*Saturday'
Good $S1 'Intro paragraph under H1 (hero-lead / 13 years)' 'hero-lead|over 13 years'
Good $S1 "Counter section renamed 'In numbers'" '>\s*In numbers\s*<'
Bad  $S1 'Blog list links to long /blog/<title> addresses' 'blog/(knee-replacement-a-complete|prp-regenerative-treatment-can|shoulder-replacement-when-pain|meniscus-tear-causes|fracture-treatment-in-nagpur-types)'

# ================================================================ STAGE 2 ===
$wild = @($Files | Where-Object { ($_.Rel -match 'routes?.*\.ts$') -and ($_.Text -match '(?s)path:\s*[''"]\*\*[''"][^}]*redirectTo') })
if ($wild.Count -eq 0) { Rec $S2 "Wildcard route no longer redirects to /blog" 'DONE' '' }
else { Rec $S2 "Wildcard route no longer redirects to /blog" 'NOT DONE' ("wildcard '**' abhi redirectTo karta hai: " + $wild[0].Rel) }
$nf = @(Get-File '(?i)not-?found|404')
Chk $S2 'Not-found (404) component exists' ($nf.Count -gt 0) 'koi not-found component nahi mila'
Good $S2 "Route for 404 page (path: '404')" 'path:\s*[''"]404[''"]' '\.ts$'
Chk $S2 'app.routes.server.ts exists' ((@(Get-File 'app\.routes\.server\.ts$')).Count -gt 0) 'file nahi mili'

# ================================================================ STAGE 3 ===
Good $S3 'angular.json: outputMode static' '"outputMode"\s*:\s*"static"' '(^|/)angular\.json$'
Good $S3 "app.routes.server.ts: RenderMode.Prerender" 'RenderMode\.Prerender' '\.ts$'
Good $S3 'provideClientHydration() added' 'provideClientHydration' '\.ts$'
Good $S3 '@angular/ssr in package.json' '"@angular/ssr"' '(^|/)package\.json$'
Good $S3 'Browser-only code guarded (afterNextRender / isPlatformBrowser)' 'afterNextRender|isPlatformBrowser' '\.ts$'
$aos = @(Find-In 'data-aos' '\.html$')
Rec $S3 'AOS reveal-on-scroll must not ship opacity:0' 'MANUAL' ("{0} data-aos elements. Build ke baad View Source mein dekho." -f $aos.Count)

# ================================================================ STAGE 4 ===
Good $S4 'Robotic joint replacement page/route' 'robotic-joint-replacement-in-nagpur'
Good $S4 'Spine surgery page/route' 'spine-surgery-in-nagpur'
Bad  $S4 "Shoulder replacement title 'Expert Orthopaedic Care'" 'Expert Orthopaedic Care'
Good $S4 'Blog guides: BlogPosting / MedicalWebPage schema' 'BlogPosting|MedicalWebPage'
Good $S4 'Blog guides: byline (By Dr. Saket Mundhada)' 'By Dr\.? Saket Mundhada'
Good $S4 'FAQ: cost of knee replacement' 'How much does knee replacement cost'
Good $S4 'FAQ: cashless insurance' 'cashless insurance'
Good $S4 'FAQ: robotic knee replacement' 'Do you offer robotic knee replacement|robotic knee replacement'
Good $S4 'FAQ: spine operations' 'Do you operate on the spine'
Good $S4 'FAQ: Hindi answer (Devanagari text)' '[\u0900-\u097F]{10,}'
$area = @(Find-In 'knee-replacement-specialist-near' '\.(ts|html)$')
if ($area.Count -eq 0) { Rec $S4 "14 'specialist near [area]' pages removed" 'DONE' '' }
else { Rec $S4 "14 'specialist near [area]' pages removed" 'WAIT' ("{0} jagah abhi hain. Pehle Search Console mein clicks dekho, phir hatao." -f $area.Count) }
Bad  $S4 '[bracket] placeholders in site text' '\[(Doctor|Hospital|which|One sentence|N\]|date\])' '\.html$'

# ============================================================ DOCTOR INPUTS ==
$gm = @(Find-In 'gmail\.com' '\.(html|ts)$')
if ($gm.Count -eq 0) { Rec $SD 'Clinic-domain email instead of Gmail (item 12)' 'DONE' '' }
else { Rec $SD 'Clinic-domain email instead of Gmail (item 12)' 'WAIT' ("Gmail abhi use ho raha: " + (Show-Hits $gm)) }
$v = @(Find-In '100\+\s*Verified' '\.(html|ts)$')
if ($v.Count -eq 0) { Rec $SD 'Real Google review count (item 5)' 'DONE' '' }
else { Rec $SD 'Real Google review count (item 5)' 'WAIT' ("'100+ Verified' abhi hai: " + (Show-Hits $v)) }
$rg = @(Find-In 'registration|MMC|medical council' '\.html$')
if ($rg.Count -gt 0) { Rec $SD 'Medical council registration number (item 3)' 'DONE' '' }
else { Rec $SD 'Medical council registration number (item 3)' 'WAIT' 'doctor se number lena hai' }
foreach ($p in @('Item 1: confirmed years / replacements / arthroscopies', 'Item 2: awards named or removed', 'Item 10: cost, insurance, recovery text', "Item 11: 'How Dr. Saket works' 3 sentences", "Item 18: keep or drop 'Best' in title")) {
  Rec $SD $p 'WAIT' 'doctor ka input / decision chahiye'
}

# ================================================================ OUTPUT ====
$colors = @{ 'DONE' = 'Green'; 'NOT DONE' = 'Red'; 'MANUAL' = 'Yellow'; 'WAIT' = 'Cyan' }
$stages = @($Results | ForEach-Object { $_.Stage } | Select-Object -Unique)
Write-Host ''
foreach ($s in $stages) {
  $rows = @($Results | Where-Object { $_.Stage -eq $s })
  $dn = @($rows | Where-Object { $_.Status -eq 'DONE' }).Count
  Write-Host ('=' * 72)
  Write-Host ("{0}   [{1}/{2} done]" -f $s.ToUpper(), $dn, $rows.Count) -ForegroundColor White
  Write-Host ('=' * 72)
  foreach ($row in $rows) {
    Write-Host ("  [{0,-8}] " -f $row.Status) -ForegroundColor $colors[$row.Status] -NoNewline
    Write-Host $row.Name
    if ($row.Detail -and ($row.Status -ne 'DONE')) { Write-Host ("             -> " + $row.Detail) -ForegroundColor DarkGray }
  }
  Write-Host ''
}
$cnt = @{}
foreach ($k in 'DONE', 'NOT DONE', 'MANUAL', 'WAIT') { $cnt[$k] = @($Results | Where-Object { $_.Status -eq $k }).Count }
Write-Host ('-' * 72)
Write-Host ("TOTAL: {0} checks | DONE {1} | NOT DONE {2} | MANUAL {3} | WAIT {4}" -f $Results.Count, $cnt['DONE'], $cnt['NOT DONE'], $cnt['MANUAL'], $cnt['WAIT']) -ForegroundColor White
Write-Host ('-' * 72)

# ---- HTML report
$hex = @{ 'DONE' = '#1a7f37'; 'NOT DONE' = '#cf222e'; 'MANUAL' = '#9a6700'; 'WAIT' = '#0969da' }
$enc = { param($x) [System.Net.WebUtility]::HtmlEncode([string]$x) }
$sb = New-Object System.Text.StringBuilder
[void]$sb.Append(@'
<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Local code check</title><style>
body{font-family:system-ui,Segoe UI,Arial;margin:0;background:#f6f8fa;color:#1f2328}
.w{max-width:980px;margin:auto;padding:20px}h1{font-size:22px;margin:0 0 4px}
.sum{display:flex;gap:10px;flex-wrap:wrap;margin:14px 0}
.c{background:#fff;border:1px solid #d0d7de;border-radius:10px;padding:10px 16px;min-width:110px}
.c b{font-size:24px;display:block}h2{font-size:16px;margin:26px 0 8px}
table{width:100%;border-collapse:collapse;background:#fff;border:1px solid #d0d7de}
td{padding:9px 12px;border-bottom:1px solid #eaeef2;vertical-align:top;font-size:14px}
.b{color:#fff;font-weight:600;font-size:12px;padding:3px 9px;border-radius:99px;white-space:nowrap}
.d{color:#57606a;font-size:12.5px;margin-top:3px;word-break:break-all}
.f button{margin:0 6px 6px 0;padding:6px 12px;border:1px solid #d0d7de;background:#fff;border-radius:99px;cursor:pointer}
</style></head><body><div class="w"><h1>Saket website - LOCAL CODE check</h1>
'@)
[void]$sb.Append("<div style='color:#57606a;font-size:13px'>" + (& $enc $root) + " &middot; " + (Get-Date -Format 'dd MMM yyyy, HH:mm') + "</div><div class='sum'>")
foreach ($k in 'DONE', 'NOT DONE', 'MANUAL', 'WAIT') { [void]$sb.Append("<div class='c'><b style='color:" + $hex[$k] + "'>" + $cnt[$k] + "</b>" + $k + "</div>") }
[void]$sb.Append("</div><div class='f'><button onclick=""f('')"">All</button>")
foreach ($k in 'DONE', 'NOT DONE', 'MANUAL', 'WAIT') { [void]$sb.Append("<button onclick=""f('" + $k + "')"">" + $k + "</button>") }
[void]$sb.Append("</div>")
foreach ($s in $stages) {
  [void]$sb.Append("<h2>" + (& $enc $s) + "</h2><table>")
  foreach ($row in @($Results | Where-Object { $_.Stage -eq $s })) {
    $det = ''
    if ($row.Detail -and ($row.Status -ne 'DONE')) { $det = "<div class='d'>" + (& $enc $row.Detail) + "</div>" }
    [void]$sb.Append("<tr data-s='" + $row.Status + "'><td style='width:96px'><span class='b' style='background:" + $hex[$row.Status] + "'>" + $row.Status + "</span></td><td>" + (& $enc $row.Name) + $det + "</td></tr>")
  }
  [void]$sb.Append("</table>")
}
[void]$sb.Append("<script>function f(s){document.querySelectorAll('tr').forEach(function(r){r.style.display=(!s||r.dataset.s===s)?'':'none'})}</script></div></body></html>")
$outFile = Join-Path $reportDir 'local_code_report.html'
try {
  [System.IO.File]::WriteAllText($outFile, $sb.ToString(), (New-Object System.Text.UTF8Encoding($false)))
  Write-Host "HTML report saved: $outFile" -ForegroundColor Cyan
} catch { Write-Host "(HTML report save nahi hua: $_)" -ForegroundColor DarkGray }
