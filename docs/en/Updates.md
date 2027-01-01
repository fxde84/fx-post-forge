# Update packages and recovery

[Deutsch](../de/Updates.md) · [Development](Development.md)

## Current status

Default builds have no network source. The private source repository is separate from any future public download location. The update code handles stable versions. The executable has no Authenticode signature. A manifest signature verifies update metadata only.

Follow the [local test instructions](Development.md) to check both ZIPs, simulated responses, signed packages, a successful process handoff and recovery from an early failure. The simulation uses a temporary certificate and a test version of 1.7.0.0. Keep all simulation packages local.

## Preparing an approved build

1. Confirm rights to all included files. Test the approved download location and an upgrade on a second PC. Address the restart timing limitation below before a public release.
2. Maintain the RSA signing key of at least 3072 bits outside the checkout. Back it up separately. Supply only the public DER certificate to the build. Key rotation needs a tested transition signed with the previous key and a new embedded public key.
3. Set the four-part version in Version.cs and update the change log, guides, UI and tests. The commands below assume an approved owner/repository value, public certificate path, Windows certificate thumbprint and release notes. The scripts build and sign locally.

```powershell
$build = & ./scripts/bauen.ps1 -Repository $repo -Certificate $cer
$signer = Get-Item -LiteralPath "Cert:\CurrentUser\My\$thumbprint"
& ./scripts/signieren.ps1 -Build $build -Certificate $signer -Notes $notes
```

4. The first online installation must already include the fixed public download location and certificate. Plan a stable tag such as v1.8.0.0. The expected files are **fx-update.json** and **FXPostForge-Leer-Windows-x64.zip** from the same signed build. The sample package is only for first-time installation.
5. The client requests releases/latest/download/fx-update.json and, after confirmation, releases/download/vVERSION/FXPostForge-Leer-Windows-x64.zip. The download source must be readable without authentication. No publishing is automated here.

## Validation and rollback

The manifest contains Base64-encoded UTF-8 data and an RSA-SHA256 signature. Signed fields include product, repository, version, notes, byte count and SHA-256. Checks time out after about 12 seconds and downloads after 120 seconds. ZIP size is limited to 64 MiB compressed and 128 MiB extracted.

The helper waits for the previous process, checks the package again and replaces only the ten files listed in Installer.cs. Changing the file list requires a compatible intermediate version. It preserves Katalogdaten, Speicherort.txt, Updatepruefung.txt and Beispielpaket.zip.

Program backups remain in FX-Update-…/Vorher. A failed swap, failed launch or early nonzero exit triggers a recovery attempt. Since 1.8 the helper passes --nach-update to request an immediate exit on initialization failure. A failure detected just before 4.5 seconds can fall outside the window if the process exits later. Both reporting and rollback may be missed. For manual recovery close the application and copy the previous files back, including Lizenzen. Back up libraries separately.
