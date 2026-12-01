# check_saket_site.ps1  -  drsaketmundhada.com fix-pack checker (PowerShell, no install needed)
#
# RUN (PowerShell, in the folder where this file is):
#   powershell -ExecutionPolicy Bypass -File .\check_saket_site.ps1
#   powershell -ExecutionPolicy Bypass -File .\check_saket_site.ps1 -Base https://staging.example.com
#
# Status:  DONE | NOT DONE | MANUAL (body not in HTML yet, check in browser) | WAIT (needs Dr. Saket)
# Output:  list in the window + saket_check_report.html in the same folder.

param([string]$Base = "https://drsaketmundhada.com")

$Base = $Base.TrimEnd('/')
$Live = "https://drsaketmundhada.com"
$UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126 Safari/537.36"
$HomeTitle = "Best Orthopedic Doctor in Nagpur | Dr. Saket Mundhada"
try { [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12 } catch {}

# ------------------------------------------------------------------ data ---
$OldToNew = [ordered]@{
  'acl-pcl-tear-in-nagpur'              = 'acl-pcl-tear-treatment-in-nagpur'
  'meniscus-tear-in-nagpur'             = 'meniscus-tear-treatment-in-nagpur'
  'cartilage-injury-in-nagpur'          = 'cartilage-injury-treatment-in-nagpur'
  'hto-in-nagpur'                       = 'high-tibial-osteotomy-hto-in-nagpur'
  'knee-deformity-in-nagpur'            = 'knee-deformity-correction-in-nagpur'
  'knee-arthritis-in-nagpur'            = 'knee-arthritis-treatment-in-nagpur'
  'shoulder-dislocation-in-nagpur'      = 'shoulder-dislocation-treatment-in-nagpur'
  'rotator-cuff-tear-in-nagpur'         = 'rotator-cuff-tear-treatment-in-nagpur'
  'frozen-shoulder-in-nagpur'           = 'frozen-shoulder-treatment-in-nagpur'
  'slap-tear-in-nagpur'                 = 'slap-tear-treatment-in-nagpur'
  'shoulder-arthritis-in-nagpur'        = 'shoulder-arthritis-treatment-in-nagpur'
  'hemi-replacement-in-nagpur'          = 'hemi-hip-replacement-in-nagpur'
  'avn-hip-in-nagpur'                   = 'avn-hip-treatment-in-nagpur'
  'pelvi-acetabular-fracture-in-nagpur' = 'pelvi-acetabular-fracture-treatment-in-nagpur'
  'gfc-in-nagpur'                       = 'gfc-therapy-in-nagpur'
  'goldic-in-nagpur'                    = 'goldic-therapy-in-nagpur'
  'foot-and-ankle-in-nagpur'            = 'foot-and-ankle-treatment-in-nagpur'
}
$BlogMap = [ordered]@{
  'blog/knee-replacement-a-complete-guide-to-treatment-surgery-and-recovery'  = 'knee-replacement-guide'
  'blog/prp-regenerative-treatment-can-your-own-blood-help-support-healing'   = 'prp-regenerative-treatment-guide'
  'blog/shoulder-replacement-when-pain-starts-limiting-your-everyday-life'    = 'shoulder-replacement-guide'
  'blog/meniscus-tear-causes-symptoms-diagnosis-treatment-and-recovery'       = 'meniscus-tear-guide'
  'blog/fracture-treatment-in-nagpur-types-treatment-options-and-recovery'    = 'fracture-treatment-guide'
}
$Guides = @($BlogMap.Values)
$OwnHtmlPages = $Guides + @('terms', 'privacy')
$Areas = @('dharampeth','civil-lines','sadar','wardha-road','manish-nagar','pratap-nagar','trimurti-nagar',
           'narendra-nagar','somalwada','khamla','ramdaspeth','bajaj-nagar','laxmi-nagar','sitabuldi')
$ThinPages = @('shoulder-replacement-in-nagpur','shoulder-dislocation-treatment-in-nagpur','slap-tear-treatment-in-nagpur',
               'shoulder-arthritis-treatment-in-nagpur','rotator-cuff-tear-treatment-in-nagpur',
               'frozen-shoulder-treatment-in-nagpur','hemi-hip-replacement-in-nagpur','avn-hip-treatment-in-nagpur',
               'pelvi-acetabular-fracture-treatment-in-nagpur')

# --------------------------------------------------------------- fetching --
$script:Cache = @{}

function Get-Page([string]$Url, [bool]$Follow = $true) {
  $key = "$Url|$Follow"
  if ($script:Cache.ContainsKey($key)) { return $script:Cache[$key] }
  $cur = $Url
  $out = [pscustomobject]@{ Status = 0; Location = ''; Body = ''; Url = $Url }
  for ($i = 0; $i -le 5; $i++) {
    $resp = $null
    try {
      $req = [Net.HttpWebRequest]::Create($cur)
      $req.UserAgent = $UA
      $req.AllowAutoRedirect = $false
      $req.Timeout = 25000
      $resp = $req.GetResponse()
    } catch [Net.WebException] {
      $resp = $_.Exception.Response
    } catch {
      $resp = $null
    }
    if ($null -eq $resp) { break }
    $status = [int]$resp.StatusCode
    $loc = $resp.Headers['Location']
    $body = ''
    try {
      $sr = New-Object IO.StreamReader($resp.GetResponseStream(), [Text.Encoding]::UTF8)
      $body = $sr.ReadToEnd(); $sr.Close()
    } catch {}
    $resp.Close()
    $out = [pscustomobject]@{ Status = $status; Location = $loc; Body = $body; Url = $cur }
    if ($Follow -and ($status -in 301,302,303,307,308) -and $loc) {
      $cur = ([Uri]::new([Uri]$cur, $loc)).AbsoluteUri
      continue
    }
    break
  }
  $script:Cache[$key] = $out
  return $out
}

function Page([string]$Path, [bool]$Follow = $true) { return Get-Page ($Base + '/' + $Path.TrimStart('/')) $Follow }

# ---------------------------------------------------------------- parsing --
function Get-Title([string]$h) {
  $m = [regex]::Match($h, '<title[^>]*>(.*?)</title>', 'Singleline,IgnoreCase')
  if ($m.Success) { return (($m.Groups[1].Value -replace '\s+', ' ').Trim()) }
  return ''
}
function Get-Meta([string]$h, [string]$key, [string]$val) {
  foreach ($t in [regex]::Matches($h, '<meta\b[^>]*>', 'IgnoreCase')) {
    $tag = $t.Value
    if ($tag -match ('\b' + $key + '\s*=\s*["'']' + [regex]::Escape($val) + '["'']')) {
      $m = [regex]::Match($tag, 'content\s*=\s*"([^"]*)"')
      if (-not $m.Success) { $m = [regex]::Match($tag, "content\s*=\s*'([^']*)'") }
      if ($m.Success) { return $m.Groups[1].Value } else { return '' }
    }
  }
  return $null
}
function Get-Canonical([string]$h) {
  foreach ($t in [regex]::Matches($h, '<link\b[^>]*>', 'IgnoreCase')) {
    if ($t.Value -match 'rel\s*=\s*["'']canonical["'']') {
      $m = [regex]::Match($t.Value, 'href\s*=\s*["'']([^"'']*)["'']')
      if ($m.Success) { return $m.Groups[1].Value }
    }
  }
  return ''
}
function Remove-Tags([string]$h) {
  $h = [regex]::Replace($h, '<(script|style)\b.*?</\1>', ' ', 'Singleline,IgnoreCase')
  $h = [regex]::Replace($h, '<[^>]+>', ' ')
  return (($h -replace '\s+', ' ').Trim())
}
function Get-PWords([string]$h) {
  $total = 0
  foreach ($m in [regex]::Matches($h, '<p[\s>].*?</p>', 'Singleline,IgnoreCase')) {
    $s = Remove-Tags $m.Value
    if ($s) { $total += ($s -split ' ').Count }
  }
  return $total
}
function PathOf([string]$u) {
  if (-not $u) { return '' }
  if ($u -match '^https?://') { $u = ([Uri]$u).AbsolutePath }
  $u = ($u -split '\?')[0].TrimEnd('/')
  if ($u -eq '') { return '/' }
  return $u
}

# ---------------------------------------------------------------- results --
$Results = New-Object System.Collections.ArrayList
function Rec([string]$stage, [string]$name, [string]$status, [string]$detail = '') {
  [void]$Results.Add([pscustomobject]@{ Stage = $stage; Name = $name; Status = $status; Detail = $detail })
}
function Chk([string]$stage, [string]$name, [bool]$cond, [string]$fail = '', [string]$ok = '') {
  if ($cond) { Rec $stage $name 'DONE' $ok } else { Rec $stage $name 'NOT DONE' $fail }
}
function BodyChk([string]$stage, [string]$name, [bool]$cond, [string]$fail = '') {
  if ($script:BODY) { Chk $stage $name $cond $fail }
  else { Rec $stage $name 'MANUAL' 'page body not in HTML yet (Stage 3). Browser mein dekho.' }
}
function RedirOk([string]$src, [string]$dst) {
  $r = Get-Page ($Base + '/' + $src) $false
  $ok = (($r.Status -in 301,308) -and ((PathOf $r.Location) -eq (PathOf ('/' + $dst))))
  return [pscustomobject]@{ Ok = $ok; Status = $r.Status }
}

# ================================================================== run =====
Write-Host "Checking $Base ... (1-2 minute lagenge, thoda ruko)" -ForegroundColor Cyan
$homeR = Page '/'
if ($homeR.Status -eq 0) { Write-Host "ERROR: site se connect nahi ho paya. Internet / URL check karo." -ForegroundColor Red; exit 1 }
$HomeHtml = $homeR.Body
$Sitemap = (Page '/sitemap.xml').Body
$script:BODY = [bool]([regex]::IsMatch($HomeHtml, '<h1[\s>]', 'IgnoreCase'))
$HomeText = Remove-Tags $HomeHtml

$S1 = 'Stage 1 - sitemap, redirects, head, scripts'
$S2 = 'Stage 2 - every address answers as itself'
$S3 = 'Stage 3 - content in the HTML (prerender)'
$S4 = 'Stage 4 - new pages and content'
$SD = 'Doctor inputs (Dr. Saket)'
$RG = 'Regression guards (should stay DONE)'

# ---- Stage 1: sitemap
$urls = @([regex]::Matches($Sitemap, '<loc>\s*([^<\s]+)\s*</loc>') | ForEach-Object { $_.Groups[1].Value })
$paths = @($urls | ForEach-Object { PathOf $_ })
$bad = @()
foreach ($p in $paths) {
  if ($p -eq '/') { continue }
  $r = Page $p
  $t = Get-Title $r.Body
  if (($r.Status -ne 200) -or (-not $t) -or ($t -eq $HomeTitle)) { $bad += $p }
}
if ($urls.Count -gt 0) {
  Chk $S1 'Every sitemap URL is a real page with its own title' ($bad.Count -eq 0) ("{0} of {1} URLs are not real pages (e.g. {2})" -f $bad.Count, $urls.Count, (($bad | Select-Object -First 4) -join ', ')) ("{0} URLs checked" -f $urls.Count)
} else {
  Rec $S1 'Every sitemap URL is a real page with its own title' 'NOT DONE' 'sitemap.xml not found / empty'
}
$missNew = @($OldToNew.Values | Where-Object { $paths -notcontains ('/' + $_) })
Chk $S1 'Sitemap lists the real treatment addresses (17 new ones)' ($missNew.Count -eq 0) ('missing: ' + ($missNew -join ', '))
Chk $S1 "Sitemap has no 'knee-replacement-specialist' pages" (@($paths | Where-Object { $_ -like '*knee-replacement-specialist*' }).Count -eq 0)
$missG = @($Guides | Where-Object { $paths -notcontains ('/' + $_) })
Chk $S1 'Sitemap has all 5 blog guides' ($missG.Count -eq 0) ('missing: ' + ($missG -join ', '))
Chk $S1 'Sitemap has /location' ($paths -contains '/location')
$lm = [regex]::Matches($Sitemap, '<lastmod>').Count
Chk $S1 'Sitemap has real <lastmod> dates' (($urls.Count -gt 0) -and ($lm -ge $urls.Count)) ("{0} lastmod tags for {1} URLs" -f $lm, $urls.Count)

# ---- Stage 1: redirects
$failed = @()
foreach ($k in $OldToNew.Keys) { $x = RedirOk $k $OldToNew[$k]; if (-not $x.Ok) { $failed += ("{0}({1})" -f $k, $x.Status) } }
Chk $S1 '17 old treatment addresses 301 to the new ones' ($failed.Count -eq 0) ("{0} of 17 failing, e.g. {1}" -f $failed.Count, (($failed | Select-Object -First 3) -join ', ')) 'all 17 redirect'
$failed = @()
foreach ($k in $BlogMap.Keys) { $x = RedirOk $k $BlogMap[$k]; if (-not $x.Ok) { $failed += ("{0}({1})" -f $BlogMap[$k], $x.Status) } }
Chk $S1 '5 long blog addresses 301 to the short -guide addresses' ($failed.Count -eq 0) ("{0} of 5 failing: {1}" -f $failed.Count, ($failed -join ', ')) 'all 5 redirect'
$x = RedirOk 'knee-replacement-specialist-nagpur' 'knee-replacement-in-nagpur'
Chk $S1 'Duplicate knee page 301s to /knee-replacement-in-nagpur' $x.Ok ("status {0}" -f $x.Status)
$x = RedirOk 'index.html' '/'
Chk $S1 '/index.html 301s to /' $x.Ok ("status {0}" -f $x.Status)

# ---- Stage 1: head and scripts
$d = Get-Meta $HomeHtml 'name' 'description'; if ($null -eq $d) { $d = '' }
Chk $S1 'Homepage meta description is 160 characters or fewer' (($d.Length -gt 0) -and ($d.Length -le 160)) ("{0} characters" -f $d.Length) ("{0} characters" -f $d.Length)
Chk $S1 'Meta description uses the 13+/2,000+/800+ figures' (($d -like '*13+*') -and ($d -like '*2,000+*') -and ($d -like '*800+*')) ('got: ' + $d)
Chk $S1 'Meta keywords tag removed' ($null -eq (Get-Meta $HomeHtml 'name' 'keywords'))
$og = Get-Meta $HomeHtml 'property' 'og:image'; if ($null -eq $og) { $og = '' }
Chk $S1 'og:image in HTML is the assets/og/ image' ($og -like '*assets/og/*') ('got: ' + $og)
Chk $S1 'Schema (ld+json) is in the homepage HTML' ($HomeHtml -like '*application/ld+json*')
Chk $S1 'Placeholder Zoho chat widget removed' ($HomeHtml -notlike '*YOUR_ZOHO_WIDGET_CODE*')
$nCss = [regex]::Matches($HomeHtml, 'rel\s*=\s*["'']stylesheet["'']', 'IgnoreCase').Count
Chk $S1 '5 or fewer stylesheet links' ($nCss -le 5) ("{0} stylesheet links" -f $nCss) ("{0}" -f $nCss)
$nApp = [regex]::Matches($HomeHtml, 'styles-\w+\.css').Count
Chk $S1 'App stylesheet (styles-xxxx.css) linked only once' ($nApp -le 1) ("linked {0} times" -f $nApp)
$bs = @([regex]::Matches($HomeHtml, 'bootstrap(?:@|/)(\d+\.\d+\.\d+)') | ForEach-Object { $_.Groups[1].Value } | Sort-Object -Unique)
Chk $S1 'One Bootstrap version only' ($bs.Count -le 1) ('versions: ' + ($bs -join ', '))
$icons = @()
if ($HomeHtml -match '(?i)font-?awesome') { $icons += 'FontAwesome' }
if ($HomeHtml -match '(?i)bootstrap-icons') { $icons += 'Bootstrap Icons' }
if ($HomeHtml -match '(?i)Material\+Icons|material-icons') { $icons += 'Material Icons' }
Chk $S1 'One icon set only' ($icons.Count -le 1) ('still loading: ' + ($icons -join ', '))
$llms = (Page '/llms.txt').Body
Chk $S1 'llms.txt gives clinic evening hours (17:00-20:30)' ([regex]::IsMatch($llms, '17:00|5:00\s*PM|5\s*pm|20:30|8:30', 'IgnoreCase'))

# ---- Stage 1: items that need the body
BodyChk $S1 'Phone number is a tap-to-call link (tel:+918518881929)' ($HomeHtml -like '*href="tel:+918518881929"*')
BodyChk $S1 "'Open in Maps' link works (no maps/undefined)" ($HomeHtml -notlike '*maps/undefined*')
BodyChk $S1 'YouTube icon links to @drsaket.mundhada' ($HomeHtml -like '*youtube.com/@drsaket.mundhada*')
BodyChk $S1 'LinkedIn icon links to real profile' ($HomeHtml -like '*linkedin.com/in/drsaketmundhada*')
BodyChk $S1 'Counters do not read 0+ in the HTML' (-not [regex]::IsMatch($HomeHtml, '>\s*0\+\s*<'))
BodyChk $S1 'Old counter figures removed (6,000+, 10,000+, 20+ awards)' (-not [regex]::IsMatch($HomeText, '6,000\+|10,000\+|20\+\s*innovations')) 'old figures still on page'
$nBest = [regex]::Matches($HomeHtml, 'alt\s*=\s*"[^"]*best [^"]*"', 'IgnoreCase').Count
BodyChk $S1 "No keyword-stuffed 'Best ...' image alt text" ($nBest -eq 0) ("{0} images" -f $nBest)
$h2n = [regex]::Matches($HomeHtml, '<h2[^>]*>\s*Dr\.? Saket Mundhada\s*</h2>', 'IgnoreCase').Count
BodyChk $S1 "Only one H2 'Dr. Saket Mundhada' (slides use <p>)" ($h2n -le 1) ("{0} found" -f $h2n)
BodyChk $S1 'Emergency line updated (no "Appointment only")' ($HomeText -notlike '*Appointment only*')
BodyChk $S1 'Footer copyright not stuck on 2025' (($HomeHtml -notlike '*© 2025*') -and ($HomeHtml -notlike '*&copy; 2025*'))
BodyChk $S1 'Hours shown with days (Monday to Saturday)' ([regex]::IsMatch($HomeText, 'Monday\s*(to|-)\s*Saturday', 'IgnoreCase'))
BodyChk $S1 "Intro paragraph under the H1 (hero-lead, '13 years')" (($HomeHtml -like '*hero-lead*') -or ($HomeText -like '*over 13 years*'))
BodyChk $S1 "Counter section renamed 'In numbers'" ($HomeText -like '*In numbers*')

$blogHtml = (Page '/blog').Body
if ([regex]::IsMatch($blogHtml, '<h1[\s>]', 'IgnoreCase')) {
  $missing = @($Guides | Where-Object { $blogHtml -notlike ('*' + $_ + '*') })
  $longLinks = @($BlogMap.Keys | Where-Object { $blogHtml -like ('*' + $_ + '*') })
  Chk $S1 '/blog list links to the short -guide addresses' (($missing.Count -eq 0) -and ($longLinks.Count -eq 0)) 'list still links to long /blog/<title> addresses'
} else {
  Rec $S1 '/blog list links to the short -guide addresses' 'MANUAL' 'page body not in HTML yet. Browser mein /blog ke links dekho.'
}

# ---- Stage 2
foreach ($p in $OwnHtmlPages) {
  $r = Page ('/' + $p); $t = Get-Title $r.Body
  $cn = Get-Canonical $r.Body
  $c = ''; if ($cn) { $c = PathOf $cn }
  $good = (($r.Status -eq 200) -and $t -and ($t -ne $HomeTitle) -and ($c -eq ('/' + $p)))
  if (-not $t) { $t = 'none' }; if (-not $c) { $c = 'none' }
  Chk $S2 "/$p has its own title and canonical" ([bool]$good) ("status {0}, title: {1}, canonical: {2}" -f $r.Status, $t, $c)
}
$r = Page '/this-page-does-not-exist-xyz' $false
Chk $S2 'Unknown address returns real 404 status' ($r.Status -eq 404) ("status {0}" -f $r.Status)
$r = Page '/404' $false; $t = Get-Title $r.Body
$head3000 = $r.Body; if ($head3000.Length -gt 3000) { $head3000 = $head3000.Substring(0, 3000) }
Chk $S2 'A /404 not-found page exists' ((($r.Status -eq 200) -or ($r.Status -eq 404)) -and [regex]::IsMatch(($t + $head3000), 'not found|404', 'IgnoreCase') -and ($t -ne $HomeTitle)) ("status {0}, title: {1}" -f $r.Status, $t)
Chk $S2 '/terms and /privacy are in the sitemap' (($paths -contains '/terms') -and ($paths -contains '/privacy'))

# ---- Stage 3
Chk $S3 'Homepage HTML contains its <h1>' $script:BODY
$w = Get-PWords $HomeHtml
Chk $S3 'Homepage HTML has 200+ words of paragraph text' ($w -ge 200) ("{0} words" -f $w) ("{0} words" -f $w)
$kw = Get-PWords (Page '/knee-replacement-in-nagpur').Body
Chk $S3 'Knee replacement page text is in the HTML (200+ words)' ($kw -ge 200) ("{0} words" -f $kw)
$ws = Get-PWords (Page '/shoulder-replacement-in-nagpur').Body
Chk $S3 'Shoulder replacement page has 250+ words in the HTML' ($ws -ge 250) ("{0} words" -f $ws)
$opac = $true
if ($script:BODY) { $opac = [regex]::IsMatch($HomeHtml, 'opacity\s*:\s*0\b') }
Chk $S3 'Prerendered body not shipped with opacity:0 (AOS)' ($script:BODY -and (-not $opac)) 'body not prerendered yet, or opacity:0 found'

# ---- Stage 4
foreach ($pg in @(@('robotic-joint-replacement-in-nagpur', 'Robotic joint replacement page'), @('spine-surgery-in-nagpur', 'Spine surgery page'))) {
  $r = Page ('/' + $pg[0]) $false; $t = Get-Title $r.Body
  $pageLive = (($r.Status -eq 200) -and $t -and ($t -ne $HomeTitle))
  $txt = Remove-Tags $r.Body
  if ($pageLive -and [regex]::IsMatch($txt, '\[(Doctor|Hospital|which|robotic)', 'IgnoreCase')) {
    Rec $S4 ($pg[1] + ' exists') 'NOT DONE' 'live but has [bracket] placeholder text. Hataao!'
  } elseif ($pageLive) { Rec $S4 ($pg[1] + ' exists') 'DONE' $t }
  else { Rec $S4 ($pg[1] + ' exists') 'WAIT' "page not live (needs doctor's items 8/9 first)" }
}
$st = Get-Title (Page '/shoulder-replacement-in-nagpur').Body
Chk $S4 "Shoulder replacement title ends '| Dr. Saket Mundhada'" ($st.EndsWith('| Dr. Saket Mundhada')) ('title: ' + $st)
$thin = @()
foreach ($p in $ThinPages) { $c = Get-PWords (Page ('/' + $p)).Body; if ($c -lt 250) { $thin += ("{0}({1})" -f ($p -replace '-in-nagpur', ''), $c) } }
if (($thin.Count -eq $ThinPages.Count) -and (-not $script:BODY)) {
  Rec $S4 'Thin shoulder/hip pages expanded to 250+ words' 'MANUAL' 'body not in HTML yet. Browser mein word count dekho.'
} else {
  Chk $S4 'Thin shoulder/hip pages expanded to 250+ words (9 known pages)' ($thin.Count -eq 0) ('still thin: ' + (($thin | Select-Object -First 5) -join ', '))
}
$redirected = 0
foreach ($a in $Areas) { $r = Page ("/knee-replacement-specialist-near-$a-nagpur") $false; if ($r.Status -in 301,308) { $redirected++ } }
if ($redirected -eq 14) { Rec $S4 "14 'specialist near [area]' pages redirected" 'DONE' 'all 14 redirect' }
else { Rec $S4 "14 'specialist near [area]' pages redirected" 'WAIT' ("{0} of 14 redirected. Pehle Search Console mein clicks check karo, zero-click wale redirect karo." -f $redirected) }

$schemaOk = 0; $ownDesc = 0; $byl = 0; $guideBodyThere = $false
foreach ($g in $Guides) {
  $b = (Page ('/' + $g)).Body
  if ($b -match 'BlogPosting|MedicalWebPage') { $schemaOk++ }
  $gd = Get-Meta $b 'name' 'description'
  if (($gd) -and ($gd -ne $d)) { $ownDesc++ }
  if ((Remove-Tags $b) -match 'By Dr\.? Saket Mundhada') { $byl++ }
  if ($b -match '(?i)<h1[\s>]') { $guideBodyThere = $true }
}
Chk $S4 'Blog guides have BlogPosting/MedicalWebPage schema' ($schemaOk -eq 5) ("{0} of 5 have it" -f $schemaOk)
Chk $S4 'Blog guides have their own meta description' ($ownDesc -eq 5) ("{0} of 5 have their own" -f $ownDesc)
if (($byl -eq 0) -and (-not $guideBodyThere)) { Rec $S4 "Blog guides show a byline ('By Dr. Saket Mundhada...')" 'MANUAL' 'body not in HTML yet. Browser mein dekho.' }
else { Chk $S4 "Blog guides show a byline ('By Dr. Saket Mundhada...')" ($byl -eq 5) ("{0} of 5" -f $byl) }

BodyChk $S4 'FAQ: cost of knee replacement in Nagpur' ($HomeText -match '(?i)How much does knee replacement cost') 'question not on homepage'
BodyChk $S4 'FAQ: cashless insurance' ($HomeText -match '(?i)cashless insurance') 'question not on homepage'
BodyChk $S4 'FAQ: robotic knee replacement' ($HomeText -match '(?i)robotic knee replacement') 'question not on homepage'
BodyChk $S4 'FAQ: spine operations' ($HomeText -match '(?i)Do you operate on the spine') 'question not on homepage'
BodyChk $S4 'FAQ: Hindi answer present (Devanagari text)' ([regex]::IsMatch($HomeText, '[\u0900-\u097F]{10,}')) 'no Hindi text found'

# ---- Doctor inputs
$aboutTxt = Remove-Tags (Page '/about').Body
$leak = @([regex]::Matches(($HomeText + ' ' + $aboutTxt), '\[(?:Doctor|N\]|date\]|One sentence|Hospital|which)[^\]]{0,40}\]?') | ForEach-Object { $_.Value })
if ($script:BODY) { Chk $SD 'No [bracket] placeholders visible to patients' ($leak.Count -eq 0) ('placeholder text live: ' + (($leak | Select-Object -First 3) -join '; ')) }
else { Rec $SD 'No [bracket] placeholders visible to patients' 'MANUAL' 'body not in HTML yet. Browser mein dekho.' }
$all = $aboutTxt + ' ' + $HomeText
if ($all -match '(?i)registration|reg\.?\s*no|MMC|council') { Rec $SD 'Medical council registration number shown (item 3)' 'DONE' '' }
else { Rec $SD 'Medical council registration number shown (item 3)' 'WAIT' 'doctor se number lena hai' }
if (($HomeHtml -match 'g\.page|maps\.app\.goo\.gl|share\.google|google\.com/maps/place') -and ($HomeText -notlike '*100+*')) { Rec $SD 'Google Business Profile link + real review count (item 5)' 'DONE' '' }
else { Rec $SD 'Google Business Profile link + real review count (item 5)' 'WAIT' "badge abhi '100+' / link nahi" }
if ($script:BODY -and ($HomeHtml -notlike '*gmail.com*')) { Rec $SD 'Clinic-domain email instead of Gmail (item 12)' 'DONE' '' }
else { Rec $SD 'Clinic-domain email instead of Gmail (item 12)' 'WAIT' 'abhi Gmail use ho raha hai' }
$items = @(
  @(1, 'Doctor confirmed years / joint replacements / arthroscopies'),
  @(2, 'Awards named or removed'),
  @(4, 'MBBS college / ECFMG / FARS clarified'),
  @(10, 'Cost, insurance, recovery text in doctor''s words'),
  @(11, "'How Dr. Saket works' - 3 sentences from doctor"),
  @(18, "Decision: keep or drop 'Best' in the title"))
foreach ($it in $items) {
  $stt = 'WAIT'; $det = 'doctor ka confirm/input chahiye'
  if (($it[0] -eq 18) -and ((Get-Title $HomeHtml) -ne $HomeTitle)) { $stt = 'DONE'; $det = 'title changed: ' + (Get-Title $HomeHtml) }
  if (($it[0] -eq 11) -and $script:BODY -and ($HomeText -match '(?i)How Dr\.? Saket works') -and ($leak.Count -eq 0)) { $stt = 'DONE'; $det = '' }
  Rec $SD ("Item {0}: {1}" -f $it[0], $it[1]) $stt $det
}

# ---- Regression guards
Chk $RG 'Homepage title unchanged' ((Get-Title $HomeHtml) -eq $HomeTitle) ('title: ' + (Get-Title $HomeHtml))
$hc = Get-Canonical $HomeHtml
Chk $RG 'Homepage canonical present' (($hc -ne '') -and ((PathOf $hc) -eq '/'))
$kt = Get-Title (Page '/knee-replacement-in-nagpur').Body
Chk $RG 'Treatment page keeps its own title' ($kt.StartsWith('Knee Replacement in Nagpur')) ('title: ' + $kt)
if ($Base -eq $Live) {
  $r = Get-Page 'https://www.drsaketmundhada.com/about' $false
  Chk $RG 'www still redirects to non-www' (($r.Status -in 301,308) -and ([string]$r.Location).StartsWith('https://drsaketmundhada.com')) ("status {0}" -f $r.Status)
}

# ================================================================ output ====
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
<title>Saket site check</title><style>
body{font-family:system-ui,Segoe UI,Arial;margin:0;background:#f6f8fa;color:#1f2328}
.w{max-width:980px;margin:auto;padding:20px}h1{font-size:22px;margin:0 0 4px}
.sum{display:flex;gap:10px;flex-wrap:wrap;margin:14px 0}
.c{background:#fff;border:1px solid #d0d7de;border-radius:10px;padding:10px 16px;min-width:110px}
.c b{font-size:24px;display:block}h2{font-size:16px;margin:26px 0 8px}
table{width:100%;border-collapse:collapse;background:#fff;border:1px solid #d0d7de}
td{padding:9px 12px;border-bottom:1px solid #eaeef2;vertical-align:top;font-size:14px}
.b{color:#fff;font-weight:600;font-size:12px;padding:3px 9px;border-radius:99px;white-space:nowrap}
.d{color:#57606a;font-size:12.5px;margin-top:3px}
.f button{margin:0 6px 6px 0;padding:6px 12px;border:1px solid #d0d7de;background:#fff;border-radius:99px;cursor:pointer}
</style></head><body><div class="w"><h1>drsaketmundhada.com - fix pack check</h1>
'@)
[void]$sb.Append("<div style='color:#57606a;font-size:13px'>" + (& $enc $Base) + " &middot; " + (Get-Date -Format 'dd MMM yyyy, HH:mm') + "</div><div class='sum'>")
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
$outFile = Join-Path (Get-Location).Path 'saket_check_report.html'
try {
  [System.IO.File]::WriteAllText($outFile, $sb.ToString(), (New-Object System.Text.UTF8Encoding($false)))
  Write-Host "HTML report saved: $outFile" -ForegroundColor Cyan
} catch { Write-Host "(HTML report save nahi hua: $_)" -ForegroundColor DarkGray }