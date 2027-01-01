# Generated PNG inputs for import, duplicates, editing and round-trip tests.
param([Parameter(Mandatory)][string]$Build)
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Drawing
$demo="$Build/Beispiele"
$all="$Build/Fixtures"
New-Item -ItemType Directory -Path $all | Out-Null
$names='Morgen im Tal','Abend am See','Küstenpfad','Nordlicht','Hochebene','Horizont','Waldsee','Gipfel','Talblick'
$rows=[ordered]@{}
$examples=[ordered]@{}
for($i=0;$i -lt $names.Count;$i++){
 $file="sample-$i.png"
 $bitmap=[Drawing.Bitmap]::new(1920,1080)
 $g=[Drawing.Graphics]::FromImage($bitmap)
 $g.SmoothingMode='AntiAlias'
 $bounds=[Drawing.Rectangle]::new(0,0,1920,1080)
 $brush=[Drawing.Drawing2D.LinearGradientBrush]::new($bounds,[Drawing.Color]::FromArgb(34+10*$i,42,110+10*$i),[Drawing.Color]::FromArgb(242,160+8*$i,117),90.0)
 try{
  $g.FillRectangle($brush,$bounds)
  $g.FillEllipse([Drawing.Brushes]::LemonChiffon,420+100*$i,205,340,340)
  $g.FillEllipse([Drawing.Brushes]::DarkSlateBlue,-600,510+25*$i,2020,1340)
  $g.FillEllipse([Drawing.Brushes]::MidnightBlue,370,650-16*$i,2650,1500)
  $bitmap.Save("$all/$file",[Drawing.Imaging.ImageFormat]::Png)
 }finally{$brush.Dispose();$g.Dispose();$bitmap.Dispose()}
 if($i -eq 8){Move-Item -LiteralPath "$all/$file" -Destination "$Build/Testordner";break}
 $title=$names[$i]
 $rows[$file]=@{title=$title;cat='Freie Landschaften';caption='Sonne über zwei Hügeln.';palette='Lagune';tags='Horizont';posts=@(
    @("Auf dem Panoramaweg · $title","Rundblick · $title",'Mitkommen'),
    @("Heute unterwegs · $title","Ein Ausblick · $title",'Ansehen'),
    @("Unter freiem Himmel · $title","Im Freien · $title",'Entdecken')
 )}
 if($i -lt 2){
  Copy-Item -LiteralPath "$all/$file" -Destination $demo
  $examples[$file]=$rows[$file]
 }
}
$rows | ConvertTo-Json -Depth 6 | Set-Content -LiteralPath "$all/Texte.json" -Encoding utf8
$examples | ConvertTo-Json -Depth 6 | Set-Content -LiteralPath "$demo/Texte.json" -Encoding utf8
