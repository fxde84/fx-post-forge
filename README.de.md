# FX Post Forge

[English](README.md) · [Anleitung](docs/de/Anleitung.txt) · [Bauen und testen](docs/de/Entwicklung.md) · [Versionsverlauf](CHANGELOG.md)

Mit FX Post Forge gestaltest du auf Windows x64 aus einem Motiv Beiträge für sieben Bildgrößen. Für jede Größe kannst du Ausschnitt und Gestaltung separat speichern. Pro Motiv stehen bis zu drei Textvarianten zur Verfügung. Die App arbeitet offline und speichert PNGs lokal. Du entscheidest selbst, wo du sie veröffentlichst.

![Editor mit Stilvorlagen, Landschaftsmotiv und Posting-Text](docs/images/Editor.jpg)

## Windows-App starten

**[Mit Beispielbildern herunterladen](https://github.com/fxde84/fx-post-forge/releases/download/v1.8.0.0/FXPostForge-Windows-x64.zip)** · [Ohne Beispielbilder herunterladen](https://github.com/fxde84/fx-post-forge/releases/download/v1.8.0.0/FXPostForge-Leer-Windows-x64.zip) · [Versionshinweise und Prüfsummen](https://github.com/fxde84/fx-post-forge/releases/tag/v1.8.0.0)

Die erste öffentliche Version **1.8.0.0** enthält auf Wunsch die Illustrationen *Morgen im Tal* und *Abend am See*. Für eine vorhandene Bibliothek verwende die leere ZIP und sichere vorher deine Daten. Frühere Offline-Ausgaben brauchen einmalig ein manuelles Upgrade, auch wenn sie bereits die Nummer 1.8.0.0 anzeigen.

Beide Downloads prüfen beim Start auf GitHub, ob eine neue Version vorliegt. Unter **Version und Updates** kannst du das abschalten. Die App prüft die signierten Updateinformationen und fragt vor der Installation nach. Die Windows-EXE selbst ist unsigniert. Die [Bauanleitung](docs/de/Entwicklung.md) beschreibt den lokalen Build ohne Onlinequelle.

## Dein erstes Plakat

1. Entpacke die ganze Programm-ZIP in einen beschreibbaren Ordner. Starte **FXPostForge.exe**. Du brauchst .NET Framework 4.8 und Microsoft Edge WebView2 Runtime. Die Oberfläche ist deutsch.
2. Wähle in der Galerie **Motive importieren**. Öffne ein Bild, einen Ordner oder ein ZIP. Prüfe das Zielthema in der Vorschau und bestätige den Import.
3. Öffne ein Motiv und wähle deine Formate. Unter **Stil** findest du Vorlagen und **Blanko** für das Originalbild. Werkzeugoptionen und Posting-Text lassen sich unabhängig einklappen.
4. Sichere das Plakat je Größe mit **Entwurf speichern**, die Texte separat mit **Texte am Motiv speichern**. Über **Exportieren** erhältst du die fertigen PNGs.

[Galerie mit generierten Beispielen ansehen](docs/images/Galerie.jpg)

## Entwicklungsstand

Die [Windows-Tests](https://github.com/fxde84/fx-post-forge/actions/workflows/windows.yml) prüfen den Build, Galerie und Editor, Start und Neustart, ZIPs und simulierte Updates. Der Standardbuild verwendet generierte Beispiele, eine neue Retro-Gestaltung und mitgelieferte freie Schriften. Prüfe bei älteren Entwürfen vor dem Export den Textsatz.

| Bereich | Inhalt |
| --- | --- |
| [Windows](src/windows/) und [Oberfläche](src/ui/) | WinForms, WebView2, Bibliothek, Editor und Export |
| [Gestaltung](assets/) | App-Logo, Farbpaletten und lizenzierte Schriften |
| [Skripte](scripts/) und [Tests](tests/) | SDK, Build, getrennte Tests und simulierte Updates |
| [Importformat](docs/de/Anleitung.txt) und [Updates](docs/de/Updates.md) | Datenaustausch, Sicherung, Signatur und Wiederherstellung |

Originalbilder und Bibliotheken gehören außerhalb des Repositories. Sichere vor einem Umzug den gesamten Ordner **Katalogdaten**. Das Motiv-ZIP lässt Entwürfe und Exporthistorie aus.

[Mitarbeit](CONTRIBUTING.md) · [Sicherheit](SECURITY.md) · [Rechte und Abhängigkeiten](NOTICE.md)
