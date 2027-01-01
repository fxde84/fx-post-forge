# Entwicklung auf Windows

[English](../en/Development.md) · [Startseite](../../README.de.md) · [Updates](Updates.md)

## Lokaler Build

Im Stamm des Repositories mit **PowerShell 7** arbeiten. Der lokale Teststand verwendet Windows x64, Node.js 24 mit npm, .NET Framework 4.8 mit dem 64-Bit-Compiler csc.exe und die WebView2 Runtime. Git und Visual Studio werden zum Kompilieren nicht benötigt.

```powershell
& ./scripts/setup.ps1
$build = & ./scripts/bauen.ps1
$build
```

Das Setup lädt das Paket Microsoft.Web.WebView2 1.0.3537.50 von NuGet und prüft SHA-256 vor dem Entpacken. Alternativ das unveränderte Paket als **work/sdk.zip** bereitstellen. Nach dem Setup funktioniert der Build offline.

Jeder Aufruf erzeugt ein eigenes Verzeichnis unter **work/AppBuild**. Den zurückgegebenen Pfad verwenden. Auch die Update-Simulation erzeugt einen Ordner mit dem Präfix Forge.

| Ergebnis | Verwendung |
| --- | --- |
| FXPostForge-Leer-Windows-x64.zip | App ohne Motive, Profil oder Onlinequelle beim Standardbuild |
| FXPostForge-Windows-x64.zip | Dieselbe App mit zwei generierten Landschaften |
| FXPostForge/ | Entpackte Fassung mit Beispielpaket |
| ui.html | Eingebettete Oberfläche für die Browserprüfung |

## Tests

Der [Windows-Workflow](../../.github/workflows/windows.yml) läuft bei jedem Push auf main oder auf manuellen Aufruf. Er verwendet generierte Testdaten und hat nur Lesezugriff auf das Repository. Programmdateien, Bibliotheken und Bildschirmfotos bleiben auf dem temporären Testrechner. Für die lokalen Tests dieselbe PowerShell-Sitzung mit $build offen lassen.

```powershell
& ./scripts/test-app.ps1
npm.cmd ci --ignore-scripts --no-audit --no-fund
node tests/ansicht.cjs "$build"
& ./scripts/update-test.ps1 -LocalBuild $build -Prozess
```

Die erste Zeile baut eine eigene Test-EXE und startet sie zweimal im neuen Verzeichnis. Prüfe run-1.txt und run-2.txt im dortigen Unterordner FXPostForge. Beide Dateien müssen mit OK enden. Bei einem Startfehler zusätzlich error.txt prüfen. Jede Wiederholung benötigt einen neuen Testbuild. Keine vorhandene Bibliothek einbinden.

Die Browserprüfung benötigt playwright-core und ein installiertes Chrome. Für Edge vorher `$env:FORGE_BROWSER='msedge'` setzen. Der Test simuliert die lokale Windows-Schnittstelle offline. Die Aufnahmen liegen im Unterordner screenshots des angegebenen Builds. Die Updateprüfung verwendet temporäre Zertifikate, simulierte Antworten und Testprozesse. Keine Testausgaben verteilen.

## Aufbau

- **src/windows** enthält die Windows-Oberfläche und die Schnittstelle zu WebView2 in App.cs. Bibliothek.cs verwaltet Bilder und Metadaten, Studio.cs speichert Entwürfe, Vorlagen und Exportverlauf.
- **src/ui** enthält die Navigation, Galerie, Dialoge und den Editor. werkzeuge.js definiert die Ausgabegrößen. position.js nutzt die Höhe als Schlüssel für Transformationen. Prüfe diesen Schlüssel vor dem Hinzufügen gleich hoher Formate.
- **scripts/build.cjs** kombiniert die lokalen Dateien und bettet die Schriften ein. **scripts/theme.cjs** erzeugt die Retro-Elemente. **assets/examples** enthält die beiden Illustrationen und ihre Texte. **tests/fixtures.ps1** erzeugt zusätzliche Bilder für Testbuilds.
- **assets** enthält die App-Kennzeichen, zwölf Paletten und drei Schriften mit Lizenztexten. **local** und **work** bleiben außerhalb von Git.

Der optionale Schalter `-LocalRetro` an bauen.ps1 oder test-app.ps1 ist für lokale Vergleiche gedacht. Er benötigt unter local/retro die Datei Retro.otf, pro Palettenname die Endungen -03.png und -04.png sowie Struktur-1350.webp, Struktur-1440.webp und Struktur-1920.webp. Diese Dateien sind privat und fehlen in einem frischen Klon bewusst. Der Schalter ist für Online-Builds gesperrt. Vor älteren Plakatexporten die Typografie vergleichen.

Bei einer Versionsänderung Version.cs, updates.html, beide Anleitungen, Tests und Versionsverlauf gemeinsam aktualisieren. Die bisherige Programmsperre bleibt für ältere Installationen erhalten.
