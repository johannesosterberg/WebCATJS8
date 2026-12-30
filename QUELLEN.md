# Quellen und fremde Bestandteile

WebJS8 steht unter der [GNU General Public License 3](LICENSE) oder neuer. Programmiert hat es eine KI (Claude Code mit Claude Opus 5.6) nach Ideen und Tests von Johannes Osterberg, DN9ABC.

## Enthaltene fremde Daten und Tabellen

| Bestandteil | Herkunft | Lizenz | Wo |
|---|---|---|---|
| JS8: Protokoll, Kommandoliste, Fehlerkorrektur-Tabellen, Wörterbuch | [JS8Call](https://github.com/js8call/js8call), © 2018 Jordan Sherer KN4CRD und Mitwirkende | GPL 3 | `src/js8core.js`, `src/js8msg.js`, `src/woerter.gz` |
| JS8: Erkennungsfolgen von FT8 und FT4 | [The FT4 and FT8 Communication Protocols](https://wsjt.sourceforge.io/FT4_FT8_QEX.pdf), S. Franke K9AN, B. Somerville G4WJS, J. Taylor K1JT, und [WSJT-X](https://wsjt.sourceforge.io/wsjtx.html) | GPL 3 | `src/js8core.js` |
| Befehle und Umrechnungen der Funkgeräte, SWR- und S-Meter-Stützwerte | [Hamlib](https://github.com/Hamlib/Hamlib) und Mitwirkende, für das FTX-1 Terrell Deppe KJ5HST | LGPL 2.1 oder neuer | `src/gemeinsam/rig*.js` |

Der Programmcode für Encoder, Decoder, Übersetzer und Oberflächen ist für dieses Projekt neu geschrieben nach dem Vorbild von JS8Call.

## Nachgeschlagen

- **CAT-Befehle des FTX-1:** Yaesu, „FTX-1 CAT Operation Reference Manual“ (2507-B), ergänzt um Antworten eines echten Geräts
- **Andere Geräte:** CAT- und CI-V-Handbücher von Yaesu und Icom, Gerätedateien von [wfview](https://wfview.org/) für IC-705, IC-7610 und IC-7760
- **Länder:** eigene Tabelle, abgeglichen mit [cty.dat](https://www.country-files.com/) von Jim Reisert AD1C

Produktnamen gehören den jeweiligen Herstellern.
