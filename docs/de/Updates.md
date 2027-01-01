# FX Post Forge für Windows x64

## Vor der ersten öffentlichen Version

Die lokalen ZIPs unter work/AppBuild sind für Tests ohne Netz bestimmt. Ein späterer Online-Build muss bereits bei der ersten Verteilung das festgelegte öffentliche Download-Repository und ein öffentliches RSA-Zertifikat enthalten. Der lokale Teststand kann die Quelle nicht nachträglich aus dem Netz laden. Wer die erste Online-Ausgabe erhält, kann alle kompatiblen Folgeversionen direkt in der App installieren.

Die aktuelle Ausgabe prüft stabile Versionen. Ein Beta-Kanal ist noch offen. Das Zertifikat verifiziert die Update-Metadaten. Die Windows-EXE hat weiterhin keine Authenticode-Signatur. Keine Veröffentlichungen aus diesem Projekt ohne Auftrag. Nur den Standardbuild mit geklärten Rechten weitergeben. Vorher den echten Abruf, den Wechsel auf einem zweiten PC und den Grenzfall beim Neustart prüfen.

## Lokale Tests

In PowerShell 7 im Projektstamm arbeiten. Jeder Build erhält einen eigenen Ordner unter work/AppBuild. Der Test mit -Prozess nutzt ein flüchtiges RSA-Zertifikat, eine simulierte Downloadquelle und zwei kleine Testprogramme. Er prüft die Rücknahme nach einem tatsächlichen Fehlstart und den erfolgreichen Wechsel von 1.7.0.0 auf 1.8.0.0. Testziel und Windows-App prüfen den Besitz derselben Art von Programmsperre in Version.cs. Der Test legt keine dauerhaften Schlüssel oder GitHub-Repositories an. Testpakete mit der Quelle simulation/forge-test ausschließlich lokal verwenden.

```powershell
& ./scripts/setup.ps1
$local = & ./scripts/bauen.ps1
& ./scripts/update-test.ps1 -LocalBuild $local -Prozess
```

## Freigabepaket lokal vorbereiten

1. Einen dauerhaften Signaturschlüssel mit RSA ab 3072 Bit außerhalb von Projekt und Repository verwalten und sichern. Privaten Schlüssel nie mitliefern. Für den Build nur das öffentliche DER-Zertifikat als CER verwenden. Die App prüft die Signatur direkt mit diesem fest eingebauten öffentlichen Schlüssel. Bei einem regulären Schlüsselwechsel eine Übergangsversion mit dem bisherigen Schlüssel signieren und den neuen Schlüssel in die Anwendung einbauen. Dafür ist eine gesondert geprüfte Migration der Signaturroutine nötig.
2. Version in Version.cs erhöhen, Anleitung, Versionsverlauf in updates.html, Erwartungen in test.js und Vorschau in ansicht.cjs aktualisieren. Die vierteilige Dateiversion dient dem numerischen Vergleich.
3. Das folgende Beispiel setzt die genehmigten Werte für Repository, Zertifikat, den Fingerabdruck des Signaturzertifikats im Windows-Zertifikatspeicher und den Änderungstext voraus. Als Buildpfad den beim Bauen ausgegebenen neuen Ordner verwenden. Die Skripte laden nichts hoch.

```powershell
$build = & ./scripts/bauen.ps1 -Repository $repo -Certificate $cer
$signer = Get-Item -LiteralPath "Cert:\CurrentUser\My\$thumbprint"
& ./scripts/signieren.ps1 -Build $build -Certificate $signer -Notes $notes
```

4. Für den späteren stabilen GitHub-Release muss das Tag exakt v plus vierteilige Version lauten, etwa v1.8.0.0. Die beiden benötigten Assets sind fx-update.json und FXPostForge-Leer-Windows-x64.zip aus demselben signierten Build. Nur diese leere ZIP ist ein Updatepaket. Die Ausgabe mit Beispielen ist ein optionaler separater Erstdownload. Die erste Online-Version braucht bereits die eigene signierte JSON-Datei, damit sie erfolgreich den aktuellen Stand erkennt. Die Quelle muss öffentlich ohne Anmeldung lesbar sein.
5. Die Startprüfung liest über den [von GitHub dokumentierten Link zum neuesten Release](https://docs.github.com/en/repositories/releasing-projects-on-github/linking-to-releases) die Datei releases/latest/download/fx-update.json. Das Paket wird erst nach Bestätigung aus releases/download/vVERSION/FXPostForge-Leer-Windows-x64.zip geholt. Vor dem öffentlichen Start den Abruf, Echtbetrieb und Versionswechsel mit dem genehmigten Ziel testen.

## Paket und Wiederherstellung

Die JSON-Datei enthält die signierten UTF-8-Daten und die RSA-SHA256-Signatur, beide Base64-kodiert. Produkt, Repository, Version, Änderungen, Bytezahl und SHA-256 der ZIP sind Teil der Signatur. Bei fehlender Verbindung bleibt die App bedienbar. Die Prüfung wartet höchstens etwa 12 Sekunden, der Download etwa 120 Sekunden. Die obere Grenze liegt bei 64 MiB für die ZIP und 128 MiB entpackt.

Der Helfer wartet auf den alten Prozess und prüft Signatur und Paket erneut. Nur die zehn in Installer.cs erlaubten Dateien werden übernommen. Eine veränderte Dateiliste oder größere Pakete erfordern vorab eine kompatible Zwischenversion. Kein Austausch von Speicherort.txt, Updatepruefung.txt, Beispielpaket.zip oder Katalogdaten. Der Bibliotheksordner wird nie über das Updatepaket gewählt.

Die vorherigen Programmdateien bleiben unter FX-Update-…/Vorher neben der EXE. Bei Fehlern während des Tauschs, fehlgeschlagenem Prozessstart oder einem Fehlercode in den ersten 4,5 Sekunden versucht der Helfer die Rückkehr. Ab 1.8 übergibt der Helfer beim Start den Parameter `--nach-update`. In diesem Modus beendet sich die App bei einem Initialisierungsfehler direkt mit Fehlercode, damit der Helfer reagieren kann. Bei Stromausfall, einem späteren Fehler oder gesperrten Dateien kann manuelles Wiederherstellen erforderlich sein. Die Sicherung ersetzt keine Bibliothekssicherung. Zur Rückkehr die App schließen und die vorherigen Programmdateien samt Unterordner Lizenzen zurückkopieren. Die App löscht alte Sicherungen nicht automatisch. Wenn der Startfehler kurz vor Ablauf der 4,5 Sekunden erkannt wird und der Prozess erst danach endet, können Meldung und Rücknahme ausbleiben. Diesen Fall vor einer Online-Freigabe absichern.
