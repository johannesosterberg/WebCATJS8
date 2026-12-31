# Quellen und fremde Bestandteile

WebCATJS8 steht unter der [GNU General Public License 3](LICENSE) oder neuer. Programmiert hat es eine KI (Claude Code mit Claude Opus 5.6) nach Ideen und Tests von Johannes Osterberg, DN9ABC.

## Enthaltene fremde Daten und Tabellen

| Bestandteil | Herkunft | Lizenz | Wo |
|---|---|---|---|
| JS8: Protokoll, Kommandoliste, Fehlerkorrektur-Tabellen, Wörterbuch | [JS8Call](https://github.com/js8call/js8call), © 2018 Jordan Sherer KN4CRD und Mitwirkende, entstanden aus [WSJT-X](https://wsjt.sourceforge.io/wsjtx.html) | GPL 3 oder neuer | `src/js8-decoder.js`, `src/js8-nachrichten.js`, `src/js8-woerterbuch.gz` |
| JS8: Erkennungsfolgen von FT8 und FT4 | [The FT4 and FT8 Communication Protocols](https://wsjt.sourceforge.io/FT4_FT8_QEX.pdf), S. Franke K9AN, B. Somerville G4WJS, J. Taylor K1JT, und [WSJT-X](https://wsjt.sourceforge.io/wsjtx.html), © Joseph Taylor K1JT und die WSJT Development Group | GPL 3 oder neuer | `src/js8-decoder.js` |
| Befehle und Umrechnungen der Funkgeräte, SWR- und S-Meter-Stützwerte | [Hamlib](https://github.com/Hamlib/Hamlib), © Frank Singleton, Stephane Fillod, Nate Bargmann N0NB, Terry Embry, Michael Black W9MDB, Mikael Nousiainen OH3BHX, David Fannin KK6DF, Jeremy Miller KO4SSD, Juergen Rinas, Alessandro Zummo, J. Watson und weitere, für das FTX-1 © 2025 Terrell Deppe KJ5HST | LGPL 2.1 oder neuer, hier nach deren Abschnitt 3 unter der GPL weitergegeben | `src/gemeinsam/geraet-*.js` |

Der Programmcode für Encoder, Decoder, Übersetzer und Oberflächen ist für dieses Projekt neu geschrieben nach dem Vorbild von JS8Call.

Geändert gegenüber den Vorlagen: Im Dezember 2026 wurde alles in JavaScript neu geschrieben, der Decoder ist eine eigene Umsetzung. Tabellen und Wörterbuch sind inhaltlich unverändert.

## Hinweis der WSJT Development Group

JS8Call ist aus WSJT-X entstanden, und WebCATJS8 baut auf JS8Call auf. Die Autoren von WSJT-X verlangen dafür diesen Hinweis im Wortlaut:

> The algorithms, source code, look-and-feel of WSJT-X and related programs, and protocol specifications for the modes FSK441, FST4, FST4W, FT4, FT8, JT4, JT6M, JT9, JT44, JT65, JTMS, Q65, QRA64, ISCAT, and MSK144 are Copyright © 2001-2026 by one or more of the following authors: Joseph Taylor, K1JT; Bill Somerville, G4WJS; Steven Franke, K9AN; Nico Palermo, IV3NWV; Uwe Risse, DG2YCB; Brian Moran, N9ADG; John Nelson, G4KLA; Charles Suckling, DL3WDG; Roger Rehr, W3SZ; Greg Beam, KI7MT; Michael Black, W9MDB; Edson Pereira, PY2SDR; Philip Karn, KA9Q; and other members of the WSJT Development Group.

WebCATJS8 wird weder von der WSJT Development Group noch von JS8Call unterstützt oder empfohlen.

## Daten, die die App auf Wunsch live abruft

- **Betrieb auf den Bändern und „Wer hört mich?“:** [PSK Reporter](https://pskreporter.info/) von Philip Gladstone, live über [mqtt.pskreporter.info](https://mqtt.pskreporter.info/) von Tom Fanning M0LTE. Die Nutzungsregeln dort verlangen: nur Nötiges abonnieren, sich mit Programmnamen und möglichst Rufzeichen melden, langsam neu verbinden, Quelle nennen. Bei sehr vielen Nutzern soll ein eigener Server die Daten verteilen.

## Nachgeschlagen

- **CAT-Befehle des FTX-1:** Yaesu, „FTX-1 CAT Operation Reference Manual“ (2507-B), ergänzt um Antworten eines echten Geräts
- **Andere Geräte:** CAT- und CI-V-Handbücher von Yaesu und Icom, Gerätedateien von [wfview](https://wfview.org/) für IC-705, IC-7610 und IC-7760
- **QMX und QMX+:** QRP Labs, [„CAT programming manual“](https://qrp-labs.com/images/qmx/manuals/cat_1_05_000.pdf) und Bedienungsanleitung, Firmware 1_05_000
- **Länder:** eigene Tabelle, abgeglichen mit [cty.dat](https://www.country-files.com/) von Jim Reisert AD1C

Produktnamen gehören den jeweiligen Herstellern.
