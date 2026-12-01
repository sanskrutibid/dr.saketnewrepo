# add-h1.ps1
# Har file mein uska H1 tag add/replace karta hai.
# Use: PowerShell mein apne website folder mein jao, phir:  .\add-h1.ps1
#      Pehle test ke liye:  .\add-h1.ps1 -DryRun

param(
    [string]$Folder = ".",
    [switch]$DryRun
)

# ====== YAHAN APNE ASLI FILE NAMES LIKHO (left side = file name, right side = H1 text) ======
$map = [ordered]@{
    "knee-replacement.html"        = "Advanced Knee Replacement Surgery for Better Mobility"
    "acl-pcl-injuries.html"        = "ACL and PCL Injuries: Treatment for Better Knee Stability"
    "meniscus-tear.html"           = "Meniscus Tear Treatment for Better Knee Mobility"
    "knee-cartilage-damage.html"   = "Expert Treatment for Knee Cartilage Damage"
    "knee-arthroscopy.html"        = "Knee Arthroscopy for Diagnosis and Treatment of Joint Problems"
    "high-tibial-osteotomy.html"   = "High Tibial Osteotomy for Improved Knee Alignment"
    "knee-arthritis.html"          = "Knee Arthritis Treatment for Better Movement"
    "shoulder-replacement.html"    = "Shoulder Replacement for Improved Movement and Comfort"
    "shoulder-dislocation.html"    = "Shoulder Dislocation Care for Better Joint Stability"
    "shoulder-arthroscopy.html"    = "Shoulder Arthroscopy for Injuries and Joint Disorders"
    "rotator-cuff-tear.html"       = "Rotator Cuff Tear Treatment for Better Shoulder Mobility"
    "frozen-shoulder.html"         = "Frozen Shoulder Treatment for Better Joint Movement"
    "slap-tear.html"               = "SLAP Tear Treatment for Improved Shoulder Function"
    "shoulder-arthritis.html"      = "Shoulder Arthritis Treatment for Better Joint Function"
    "total-hip-replacement.html"   = "Total Hip Replacement for Improved Joint Movement"
    "hemi-hip-replacement.html"    = "Hemi Hip Replacement for Improved Mobility"
    "avn-hip.html"                 = "AVN Hip Treatment to Improve Joint Function"
    "pelvic-acetabular-fracture.html" = "Pelvic and Acetabular Fracture Management for Better Recovery"
    "core-decompression.html"      = "Core Decompression Treatment for Early-Stage Hip AVN"
    "prp-therapy.html"             = "PRP Therapy for Joint Pain and Injury Management"
    "gfc-therapy.html"             = "GFC Therapy for Orthopaedic Pain Management"
    "growth-factor-concentrate.html" = "Growth Factor Concentrate Therapy for Healing Support"
    "goldic-therapy.html"          = "GOLDIC Therapy for Orthopaedic Pain Management"
    "adipose-stem-cell.html"       = "Adipose Stem Cell Therapy for Joint Function Support"
    "fracture-management.html"     = "Fracture Management for Better Healing and Recovery"
    "foot-ankle-care.html"         = "Foot and Ankle Care for Better Movement and Stability"
    "pediatric-orthopaedics.html"  = "Specialized Orthopaedic Care for Growing Children"
    "spine-non-surgical.html"      = "Non-Surgical Treatment for Spine Conditions"
    "hand-reconstruction.html"     = "Hand Reconstruction and Microsurgery for Improved Function"
}
# ===========================================================================================

$utf8 = New-Object System.Text.UTF8Encoding($false)

foreach ($name in $map.Keys) {
    $path = Join-Path $Folder $name
    if (-not (Test-Path $path)) {
        Write-Host "NOT FOUND : $name" -ForegroundColor Red
        continue
    }

    $html  = [System.IO.File]::ReadAllText($path, $utf8)
    $title = [System.Net.WebUtility]::HtmlEncode($map[$name])
    $h1    = "<h1>$title</h1>"

    if ($html -match '(?is)<h1[^>]*>.*?</h1>') {
        # Pehle se H1 hai -> replace
        $re  = New-Object System.Text.RegularExpressions.Regex('(?is)<h1[^>]*>.*?</h1>')
        $new = $re.Replace($html, $h1.Replace('$','$$'), 1)
        $action = "REPLACED"
    }
    elseif ($html -match '(?i)<body[^>]*>') {
        # <body> ke turant baad insert
        $re  = New-Object System.Text.RegularExpressions.Regex('(?i)(<body[^>]*>)')
        $new = $re.Replace($html, '$1' + "`r`n" + $h1.Replace('$','$$'), 1)
        $action = "ADDED"
    }
    else {
        # <body> nahi mila -> file ke top par
        $new = $h1 + "`r`n" + $html
        $action = "ADDED (top)"
    }

    if ($DryRun) {
        Write-Host "[DRY RUN] $action : $name"
    } else {
        Copy-Item $path "$path.bak" -Force          # backup
        [System.IO.File]::WriteAllText($path, $new, $utf8)
        Write-Host "$action : $name" -ForegroundColor Green
    }
}
