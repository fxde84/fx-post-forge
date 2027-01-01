param([switch]$Prozess,[Parameter(Mandatory)][string]$LocalBuild)
$ErrorActionPreference='Stop'
Set-Location -LiteralPath (Split-Path $PSScriptRoot)
$local=(Resolve-Path -LiteralPath $LocalBuild).Path
$dir=(New-Item -ItemType Directory -Path ('work/AppBuild/UpdateTest-'+(Get-Date -Format 'yyyyMMdd-HHmmss-fff'))).FullName
# Use an ephemeral test key only. No private key written to disk.
$key=[Security.Cryptography.RSA]::Create(3072)
$request=[Security.Cryptography.X509Certificates.CertificateRequest]::new('CN=Local update test',$key,[Security.Cryptography.HashAlgorithmName]::SHA256,[Security.Cryptography.RSASignaturePadding]::Pkcs1)
$cert=$request.CreateSelfSigned([DateTimeOffset]::Now.AddHours(-1),[DateTimeOffset]::Now.AddDays(1))
try{
 [IO.File]::WriteAllBytes("$dir/public.cer",$cert.RawData)
 $build=& "$PSScriptRoot/bauen.ps1" -Repository 'simulation/forge-test' -Certificate "$dir/public.cer"
 & "$PSScriptRoot/signieren.ps1" -Build $build -Certificate $cert -Notes 'Lokale Prüfung mit Testdaten.'
 if($Prozess){& "$PSScriptRoot/prozesstest.ps1" -Folder $dir -Build $build -Certificate $cert}
}finally{$cert.Dispose();$key.Dispose()}
(Get-Content -LiteralPath "$PSScriptRoot/../src/windows/Version.cs" -Raw).Replace('SocialMediaKatalogPortable_v1','ForgeUpdateTestInstance') -replace 'AssemblyVersion\("[\d.]+"\)','AssemblyVersion("1.7.0.0")' | Set-Content -LiteralPath "$dir/Version.cs"
$compiler="$env:WINDIR/Microsoft.NET/Framework64/v4.0.30319/csc.exe"
& $compiler /nologo /target:exe /platform:x64 /define:CHECK /codepage:65001 "/out:$dir/Check.exe" "/resource:$build/source.txt,source" /reference:System.IO.Compression.dll,System.IO.Compression.FileSystem.dll,System.Web.Extensions.dll,System.Drawing.dll,System.Windows.Forms.dll "$dir\Version.cs" '.\src\windows\UpdatePackage.cs' '.\src\windows\Updates.cs' '.\src\windows\Installer.cs' '.\src\windows\Bibliothek.cs' '.\src\windows\Studio.cs' '.\tests\UpdateTests.cs'
if($LASTEXITCODE){throw 'Compilerfehler'}
& "$dir/Check.exe" $dir $build $local | Tee-Object -FilePath "$dir/test.log"
if($LASTEXITCODE){throw 'Prüfung fehlgeschlagen'}
Write-Host $dir
