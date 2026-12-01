# replace-h1.ps1
# Purane saare <h1> hata deta hai aur sirf aapke diye hue H1 add karta hai.
# Project ke root folder (jahan src hai) se chalao:
#   .\replace-h1.ps1 -DryRun     (pehle sirf check)
#   .\replace-h1.ps1             (asli run, .bak backup banta hai)
#
# Logic:
#  - Agar file mein purane H1 ki ginti = naye H1 ki ginti -> har purana H1 apni jagah naye se replace.
#  - Agar ginti alag hai -> saare purane H1 hata kar naye H1 file ke top par (order mein) laga deta hai.

param([switch]$DryRun)

$files = [ordered]@{
  "src\app\knee\knee.component.html" = @(
    "Advanced Knee Replacement Surgery for Better Mobility",
    "ACL and PCL Injuries: Treatment for Better Knee Stability",
    "Meniscus Tear Treatment for Better Knee Mobility",
    "Expert Treatment for Knee Cartilage Damage",
    "Knee Arthroscopy for Diagnosis and Treatment of Joint Problems",
    "High Tibial Osteotomy for Improved Knee Alignment",
    "Knee Arthritis Treatment for Better Movement"
  )
  "src\app\shoulder\shoulder.component.html" = @(
    "Shoulder Replacement for Improved Movement and Comfort",
    "Shoulder Dislocation Care for Better Joint Stability",
    "Shoulder Arthroscopy for Injuries and Joint Disorders",
    "Rotator Cuff Tear Treatment for Better Shoulder Mobility",
    "Frozen Shoulder Treatment for Better Joint Movement",
    "SLAP Tear Treatment for Improved Shoulder Function",
    "Shoulder Arthritis Treatment for Better Joint Function"
  )
  "src\app\hip\hip.component.html" = @(
    "Total Hip Replacement for Improved Joint Movement",
    "Hemi Hip Replacement for Improved Mobility",
    "AVN Hip Treatment to Improve Joint Function",
    "Pelvic and Acetabular Fracture Management for Better Recovery",
    "Core Decompression Treatment for Early-Stage Hip AVN"
  )
  "src\app\regenerative-medicine\regenerative-medicine.component.html" = @(
    "PRP Therapy for Joint Pain and Injury Management",
    "GFC Therapy for Orthopaedic Pain Management",
    "Growth Factor Concentrate Therapy for Healing Support",
    "GOLDIC Therapy for Orthopaedic Pain Management",
    "Adipose Stem Cell Therapy for Joint Function Support"
  )
  "src\app\other-services\other-services.component.html" = @(
    "Fracture Management for Better Healing and Recovery",
    "Foot and Ankle Care for Better Movement and Stability",
    "Specialized Orthopaedic Care for Growing Children",
    "Non-Surgical Treatment for Spine Conditions",
    "Hand Reconstruction and Microsurgery for Improved Function"
  )
}

$utf8 = New-Object System.Text.UTF8Encoding($false)
$re   = [regex]'(?is)<h1\b[^>]*>.*?</h1>'

foreach ($path in $files.Keys) {
  if (-not (Test-Path $path)) { Write-Host "NOT FOUND : $path" -ForegroundColor Red; continue }

  $titles = $files[$path] | ForEach-Object { [System.Net.WebUtility]::HtmlEncode($_) }
  $html   = [System.IO.File]::ReadAllText($path, $utf8)
  $old    = $re.Matches($html).Count

  if ($old -eq $titles.Count) {
    $state = @{ i = 0 }
    $eval  = [System.Text.RegularExpressions.MatchEvaluator]{
      param($m)
      $t = $titles[$state.i]; $state.i++
      "<h1>$t</h1>"
    }
    $new  = $re.Replace($html, $eval)
    $mode = "in place (old H1 = $old, new H1 = $($titles.Count))"
  } else {
    $stripped = $re.Replace($html, '')
    $block    = ($titles | ForEach-Object { "<h1>$_</h1>" }) -join "`r`n"
    $new      = $block + "`r`n" + $stripped
    $mode     = "TOP of file (old H1 = $old, new H1 = $($titles.Count)) - baad mein jagah manually adjust karni pad sakti hai"
  }

  if ($DryRun) {
    Write-Host "[DRY RUN] $path -> $mode"
  } else {
    Copy-Item $path "$path.bak" -Force
    [System.IO.File]::WriteAllText($path, $new, $utf8)
    Write-Host "DONE : $path -> $mode" -ForegroundColor Green
  }
}
