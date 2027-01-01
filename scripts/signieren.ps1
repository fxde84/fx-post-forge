# Run in PowerShell 7 with an RSA certificate that has a private key.
param(
 [Parameter(Mandatory)][string]$Build,
 [Parameter(Mandatory)][Security.Cryptography.X509Certificates.X509Certificate2]$Certificate,
 [Parameter(Mandatory)][string]$Notes
)
$ErrorActionPreference='Stop'
$root=(Resolve-Path -LiteralPath $Build).Path
$zip=Join-Path $root 'FXPostForge-Leer-Windows-x64.zip'
$config=Get-Content -LiteralPath "$root/source.txt" -Encoding ASCII
if($config.Count -ne 2 -or !$config[0] -or $config[1] -cne [Convert]::ToBase64String($Certificate.RawData)){
 throw 'Build und Signaturzertifikat passen nicht zusammen.'
}
if(!$Certificate.HasPrivateKey -or !$Notes.Trim() -or $Notes.Length -gt 4000){throw 'Signaturschlüssel und Änderungstext mit 1 bis 4000 Zeichen angeben.'}
$exe=Join-Path $root 'FXPostForge/FXPostForge.exe'
$version=[Diagnostics.FileVersionInfo]::GetVersionInfo($exe).FileVersion
$size=(Get-Item -LiteralPath $zip).Length
if($size -gt 64MB){throw 'Update ist zu groß.'}
$archive=[IO.Compression.ZipFile]::OpenRead($zip)
try{
 $files=@($archive.Entries | ForEach-Object {$_.FullName.Replace('\','/')})
 if($files.Count -ne 10 -or $files -contains 'Beispielpaket.zip'){throw 'Inhalt der Update-ZIP prüfen.'}
 foreach($entry in $archive.Entries){
  $stream=$entry.Open()
  try{$hash=(Get-FileHash -InputStream $stream -Algorithm SHA256).Hash}finally{$stream.Dispose()}
  if($hash -ne (Get-FileHash -LiteralPath (Join-Path "$root/FXPostForge" $entry.FullName)).Hash){throw 'Build und ZIP weichen voneinander ab.'}
 }
}finally{$archive.Dispose()}
$metadata=[ordered]@{
 product='FXPostForge-Windows-x64'
 repository=$config[0]
 version=$version
 notes=$Notes.Trim()
 size=$size
 sha256=(Get-FileHash -LiteralPath $zip -Algorithm SHA256).Hash
}
$data=[Text.Encoding]::UTF8.GetBytes(($metadata | ConvertTo-Json -Compress))
$key=[Security.Cryptography.X509Certificates.RSACertificateExtensions]::GetRSAPrivateKey($Certificate)
try{
 $signature=$key.SignData($data,[Security.Cryptography.HashAlgorithmName]::SHA256,[Security.Cryptography.RSASignaturePadding]::Pkcs1)
}finally{$key.Dispose()}
$envelope=[ordered]@{data=[Convert]::ToBase64String($data);signature=[Convert]::ToBase64String($signature)}
$envelope | ConvertTo-Json -Compress | Set-Content -LiteralPath "$root/fx-update.json" -Encoding ASCII
Write-Host "Lokal signiert für v$version in $root"
