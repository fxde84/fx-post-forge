param([Parameter(Mandatory)][string]$Folder,[Parameter(Mandatory)][string]$Build,[Parameter(Mandatory)][Security.Cryptography.X509Certificates.X509Certificate2]$Certificate)
$ErrorActionPreference='Stop'
$root=(New-Item -ItemType Directory -Path "$Folder/Prozesstest").FullName
$config="/resource:$Build/source.txt,source"
$compiler="$env:WINDIR/Microsoft.NET/Framework64/v4.0.30319/csc.exe"
$common=@('/nologo','/platform:x64','/codepage:65001','/target:winexe','/reference:System.IO.Compression.dll,System.IO.Compression.FileSystem.dll,System.Web.Extensions.dll,System.Drawing.dll,System.Windows.Forms.dll')
Copy-Item -LiteralPath "$Build/source.txt" -Destination $root
Copy-Item -LiteralPath "$Build/FXPostForge" -Destination $root -Recurse
# Only a dummy Windows executable is ever launched in place of the updated application.
(Get-Content -LiteralPath "$PSScriptRoot/../src/windows/Version.cs" -Raw).Replace('SocialMediaKatalogPortable_v1','ForgeProcessTestInstance') | Set-Content -LiteralPath "$root/Neu.cs"
(Get-Content -LiteralPath "$root/Neu.cs" -Raw) -replace 'AssemblyVersion\("[\d.]+"\)','AssemblyVersion("1.7.0.0")' | Set-Content -LiteralPath "$root/Alt.cs"
& $compiler @common '/define:NEW_VERSION' "/out:$root/FXPostForge/FXPostForge.exe" "$root\Neu.cs" "$PSScriptRoot\..\tests\UpdateProcessTest.cs"
if($LASTEXITCODE){throw 'Testziel'}
$zip=[IO.Compression.ZipFile]::Open((Join-Path $root 'FXPostForge-Leer-Windows-x64.zip'),'Create')
try{
 foreach($file in Get-ChildItem -LiteralPath "$root/FXPostForge" -Recurse -File){
  if($file.Name -ne 'Beispielpaket.zip'){
   $name=[IO.Path]::GetRelativePath("$root/FXPostForge",$file.FullName).Replace('\','/')
   [void][IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip,$file.FullName,$name)
  }
 }
}finally{$zip.Dispose()}
& "$PSScriptRoot/signieren.ps1" -Build $root -Certificate $Certificate -Notes 'Lokaler Prozesswechsel'
& $compiler @common $config '/define:PROCESS_TEST' "/out:$root/Helfer.exe" "$root\Alt.cs" "$PSScriptRoot\..\src\windows\UpdatePackage.cs" "$PSScriptRoot\..\src\windows\Installer.cs"
if($LASTEXITCODE){throw 'Testhelfer'}
& $compiler @common $config "/resource:$root/Helfer.exe,installer" "/out:$root/FXPostForge.exe" "$root\Alt.cs" "$PSScriptRoot\..\src\windows\UpdatePackage.cs" "$PSScriptRoot\..\src\windows\Updates.cs" "$PSScriptRoot\..\src\windows\Bibliothek.cs" "$PSScriptRoot\..\src\windows\Studio.cs" "$PSScriptRoot\..\tests\UpdateProcessTest.cs"
if($LASTEXITCODE){throw 'Testausgang'}
foreach($scenario in 'Fehlstart','Verzoegert'){
$failure=(New-Item -ItemType Directory -Path "$root/$scenario").FullName
if($scenario -eq 'Verzoegert'){Set-Content -LiteralPath "$failure/Verzoegert.test" -Value '5200'}
foreach($name in 'FXPostForge.exe','fx-update.json','FXPostForge-Leer-Windows-x64.zip'){
 Copy-Item -LiteralPath "$root/$name" -Destination $failure
}
Set-Content -LiteralPath "$failure/Startfehler.test" -Value 'Nur Testziel'
$oldHash=(Get-FileHash -LiteralPath "$failure/FXPostForge.exe").Hash
$child=Start-Process -FilePath "$failure/FXPostForge.exe" -WorkingDirectory $failure -WindowStyle Hidden -PassThru
if(!$child.WaitForExit(20000) -or $child.ExitCode){throw 'Start der Rücknahmeprobe'}
for($i=0;$i -lt 150;$i++){
 $log=Get-ChildItem -LiteralPath $failure -File -Recurse -Filter Fehler.txt | Select-Object -First 1
 if($log){break}
 Start-Sleep -Milliseconds 100
}
if(!$log -or !(Select-String -LiteralPath $log.FullName -SimpleMatch 'Neustart fehlgeschlagen') -or
   (Get-FileHash -LiteralPath "$failure/FXPostForge.exe").Hash -ne $oldHash -or (Test-Path -LiteralPath "$failure/Neustart.txt")){throw 'Rücknahme nach Startfehler'}
Write-Host "OK Rücknahme der Programmdateien ($scenario)"
}
$child=Start-Process -FilePath "$root/FXPostForge.exe" -WorkingDirectory $root -WindowStyle Hidden -PassThru
if(!$child.WaitForExit(20000) -or $child.ExitCode){throw 'Test-App'}
for($i=0;$i -lt 100 -and !(Test-Path -LiteralPath "$root/Neustart.txt");$i++){Start-Sleep -Milliseconds 100}
$actual=Get-Content -LiteralPath "$root/Neustart.txt" -Raw
if($actual -ne [Diagnostics.FileVersionInfo]::GetVersionInfo("$Build/FXPostForge/FXPostForge.exe").FileVersion){throw 'Neustart'}
for($i=0;$i -lt 100;$i++){
 $ok=Get-ChildItem -LiteralPath $root -File -Recurse -Filter StartOK.txt
 if($ok){break}
 Start-Sleep -Milliseconds 100
}
if(!$ok){throw 'Bestätigung des Neustarts fehlt'}
Write-Host "OK Update mit echtem Helferprozess, Sicherung und bestätigtem Programmstart $actual"
