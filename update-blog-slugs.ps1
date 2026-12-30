param([switch]$Apply)

$map = [ordered]@{
  'knee-replacement-guide'           = 'a-complete-guide-to-treatment-surgery-and-recovery'
  'prp-regenerative-treatment-guide' = 'can-your-own-blood-help-support-healing'
  'shoulder-replacement-guide'       = 'when-pain-starts-limiting-your-everyday-life'
  'meniscus-tear-guide'              = 'causes-symptoms-diagnosis-treatment-and-recovery'
  'hip-replacement-surgery-guide'    = 'early-signs-and-treatment-options-in-nagpur'
  'fracture-treatment-guide'         = 'types-treatment-options-and-recovery'
  'foot-and-ankle-pain-guide'        = 'when-to-stop-waiting-and-see-a-specialist'
  'bow-legs-in-children-guide'       = 'causes-symptoms-and-treatment-options'
  'core-decompression-hip-avn-guide' = 'can-early-treatment-save-your-natural-hip'
}

$root = (Get-Location).Path
$files = @()
foreach ($p in 'src', 'public', 'scripts', 'llms.txt', '.htaccess') {
  if (Test-Path $p) {
    $files += Get-ChildItem -Path $p -Recurse -File -Force |
      Where-Object { $_.Name -eq '.htaccess' -or $_.Extension -in '.ts', '.html', '.xml', '.txt', '.json', '.js', '.cjs', '.mjs' }
  }
}

if (-not ($files | Where-Object { $_.Name -eq 'blog.data.ts' })) {
  Write-Host 'blog.data.ts nahi mili. Script project root folder me chalayein.' -ForegroundColor Red
  exit 1
}

$utf8 = New-Object System.Text.UTF8Encoding($false)
$slugPattern = '(?<![\w-])(' + ($map.Keys -join '|') + ')(?![\w-])'
$rules = foreach ($old in $map.Keys) {
  "RewriteRule ^blog/$old/?`$ https://drsaketmundhada.com/blog/$($map[$old]) [R=301,L]"
}

function Show-Path($file) { $file.FullName.Substring($root.Length + 1) }

if ($Apply) {
  foreach ($file in $files) {
    $before = [IO.File]::ReadAllText($file.FullName)
    $text = $before

    if ($file.Name -eq '.htaccess') {
      $missing = @($rules | Where-Object { -not $text.Contains($_) })
      $m = [regex]::Match($text, '(?im)^[ \t]*RewriteEngine[ \t]+On[^\r\n]*')
      if ($missing.Count -and $m.Success) {
        $eol = if ($text.Contains("`r`n")) { "`r`n" } else { "`n" }
        $text = $text.Insert($m.Index + $m.Length, $eol + ($missing -join $eol))
      }
    }
    else {
      foreach ($old in $map.Keys) {
        $new = $map[$old]
        $text = $text -creplace "(\bslug:\s*['`"])$old(['`"])", ('${1}' + $new + '${2}')
        $text = $text -creplace "(blog/)$old(?![\w-])", ('${1}' + $new)
      }
    }

    if ($text -cne $before) {
      [IO.File]::WriteAllText($file.FullName, $text, $utf8)
      Write-Host "Updated: $(Show-Path $file)" -ForegroundColor Green
    }
  }
}

Write-Host "`n=== Purane slug abhi yahan hain ===" -ForegroundColor Yellow
foreach ($file in $files | Where-Object { $_.Name -ne '.htaccess' }) {
  Select-String -LiteralPath $file.FullName -Pattern $slugPattern |
    Where-Object { $_.Line -notmatch '^\s*id:' } |
    ForEach-Object { "$(Show-Path $file):$($_.LineNumber): $($_.Line.Trim())" }
}

Write-Host "`n=== Canonical / SEO / Schema / Sitemap wali files ===" -ForegroundColor Yellow
$files |
  Where-Object { $_.Name -match 'canonical|seo|schema|sitemap|prerender|htaccess' } |
  ForEach-Object { Show-Path $_ }

if (-not ($files | Where-Object { $_.Name -eq '.htaccess' })) {
  Write-Host "`n.htaccess project me nahi mili. Live file me 'RewriteEngine On' ke neeche ye add karein:" -ForegroundColor Yellow
  $rules
}