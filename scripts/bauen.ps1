param([switch]$Test,[switch]$LocalRetro,[string]$Repository,[string]$Certificate)
$ErrorActionPreference='Stop'
Set-Location -LiteralPath (Split-Path $PSScriptRoot)
$sdk='work/WebView2SDK'
if(!(Test-Path "$sdk/lib/net462/Microsoft.Web.WebView2.Core.dll")){throw 'WebView2 SDK 1.0.3537.50 in work/WebView2SDK entpacken.'}
if($LocalRetro -and ($Repository -or $Certificate)){throw "LocalRetro is offline only."}
if($Test -and ($Repository -or $Certificate)){throw 'Testbuild bleibt offline.'}
$config=''
if($Repository -or $Certificate){
 if($Repository -notmatch '^[A-Za-z0-9][A-Za-z0-9-]*/[A-Za-z0-9_-][A-Za-z0-9_.-]*$' -or !$Certificate){throw 'Repository als Konto/Projekt und öffentliches Zertifikat angeben.'}
 $bytes=[IO.File]::ReadAllBytes((Resolve-Path -LiteralPath $Certificate).Path)
 if([Security.Cryptography.X509Certificates.X509Certificate2]::GetCertContentType($bytes) -ne 'Cert'){throw 'Nur öffentliches CER erlaubt.'}
 $cert=[Security.Cryptography.X509Certificates.X509Certificate2]::new($bytes)
 $rsa=[Security.Cryptography.X509Certificates.RSACertificateExtensions]::GetRSAPublicKey($cert)
 if(!$rsa -or $rsa.KeySize -lt 3072){throw 'RSA-Zertifikat mit mindestens 3072 Bit benötigt.'}
 $config=$Repository+[Environment]::NewLine+[Convert]::ToBase64String($cert.RawData)
}
$prefix=if($Test){'Probe-'}else{'Forge-'}
if($LocalRetro){$prefix="LocalRetro-$prefix"}
$build='work/AppBuild/'+$prefix+(Get-Date -Format 'yyyyMMdd-HHmmss-fff')
$target="$build/FXPostForge"
New-Item -ItemType Directory -Path $build,"$target/Lizenzen","$build/Beispiele" | Out-Null
Set-Content -LiteralPath "$build/source.txt" -Value $config -Encoding ASCII
$flags=@()
if($Test){$flags+='--test'}
if($LocalRetro){$flags+='--local-retro'}
node scripts/build.cjs $build @flags
if($LASTEXITCODE){throw 'HTML konnte nicht gebaut werden'}
Copy-Item -LiteralPath "$sdk/lib/net462/Microsoft.Web.WebView2.Core.dll","$sdk/lib/net462/Microsoft.Web.WebView2.WinForms.dll","$sdk/runtimes/win-x64/native/WebView2Loader.dll" -Destination $target
Copy-Item -LiteralPath "$sdk/LICENSE.txt","$sdk/NOTICE.txt" -Destination "$target/Lizenzen"
Copy-Item -Path 'assets/fonts/*-OFL.txt' -Destination "$target/Lizenzen"
Add-Type -AssemblyName System.IO.Compression.FileSystem
$defines=if($Test){'/define:TEST'}else{'/define:RELEASE'}
$compiler="$env:WINDIR/Microsoft.NET/Framework64/v4.0.30319/csc.exe"
$common=@('/nologo','/target:winexe','/platform:x64','/optimize+','/codepage:65001',$defines,'/win32icon:assets/branding/FX-Post-Forge.ico',"/resource:$build/source.txt,source",'/reference:System.IO.Compression.dll,System.IO.Compression.FileSystem.dll,System.Web.Extensions.dll,System.Drawing.dll,System.Windows.Forms.dll')
& $compiler @common "/out:$build/Aktualisieren.exe" '.\src\windows\Version.cs' '.\src\windows\UpdatePackage.cs' '.\src\windows\Installer.cs'
if($LASTEXITCODE){throw 'Compilerfehler im Updater'}
& $compiler @common "/out:$target/FXPostForge.exe" "/resource:$build/ui.html,ui" "/resource:$build/Aktualisieren.exe,installer" '/resource:assets/branding/FX-Post-Forge.png,icon.png' '/resource:assets/branding/03-Plakatstapel.png,logo.png' "/reference:$target/Microsoft.Web.WebView2.Core.dll" "/reference:$target/Microsoft.Web.WebView2.WinForms.dll" '.\src\windows\Version.cs' '.\src\windows\UpdatePackage.cs' '.\src\windows\App.cs' '.\src\windows\Updates.cs' '.\src\windows\Bibliothek.cs' '.\src\windows\Studio.cs'
if($LASTEXITCODE){throw 'Compilerfehler'}
function Write-ForgePackage($folder,$destination){
 $src=Join-Path $PWD $folder
 $dest=Join-Path $PWD $destination
 $tmp=$dest+'.'+[guid]::NewGuid().ToString('N')
 [IO.Compression.ZipFile]::CreateFromDirectory($src,$tmp,[IO.Compression.CompressionLevel]::Optimal,$false,[Text.Encoding]::UTF8)
 Move-Item -LiteralPath $tmp -Destination $dest -Force
}
if(!$Test){
 $manual=@('Deutsch / English (below)',(Get-Content 'docs/de/Anleitung.txt' -Raw),(Get-Content 'docs/en/Guide.txt' -Raw))
 Set-Content -LiteralPath "$target/Anleitung.txt" -Value ($manual -join "`r`n`r`n") -Encoding utf8
 Write-ForgePackage $target "$build/FXPostForge-Leer-Windows-x64.zip"
}
foreach($file in 'morgen-im-tal.png','abend-am-see.png','Texte.json'){
 Copy-Item -LiteralPath "assets/examples/$file" -Destination "$build/Beispiele"
}
Write-ForgePackage "$build/Beispiele" "$target/Beispielpaket.zip"
if($Test){
 New-Item -ItemType Directory -Path "$target/Fehler","$build/Testordner" | Out-Null
 & "$PSScriptRoot/../tests/fixtures.ps1" -Build (Resolve-Path -LiteralPath $build).Path
 '{"fehlt.png":{"posts":[["P","K","S"]]}}' | Set-Content -Encoding utf8 -LiteralPath "$target/Fehler/Texte.json"
 Copy-Item -LiteralPath "$build/Testordner" -Destination $target -Recurse
 Write-ForgePackage "$build/Fixtures" "$target/Test.zip"
}else{
 Write-ForgePackage $target "$build/FXPostForge-Windows-x64.zip"
}
Write-Host $build
(Resolve-Path -LiteralPath $build).Path
