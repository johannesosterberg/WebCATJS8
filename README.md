# WebCATJS8

[English version](README.en.md)

JS8 im Browser: freie Textnachrichten über Kurzwelle, auch bei sehr schwachen Signalen. WebCATJS8 empfängt, sendet und steuert das Funkgerät über USB. Es unterstützt 25 Geräte mit eingebauter USB-Soundkarte von **Yaesu, Icom, Kenwood, Elecraft und QRP Labs (QMX)**. An einem echten Gerät benutzt wurde bisher nur das Yaesu FTX-1, für alle anderen sind Rückmeldungen willkommen.

Das Protokoll stammt von [JS8Call](https://github.com/js8call/js8call), WebCATJS8 ist also dafür gebaut, sich mit JS8Call-Stationen zu verstehen. Es ist ein privates Projekt und gehört nicht zu JS8Call.

**[WebCATJS8 im Browser öffnen](https://johannesosterberg.github.io/WebCATJS8/)** (Google Chrome oder Microsoft Edge auf einem Computer)

![WebCATJS8 mit Wasserfall, Gespräch und Stationen, Beispieldaten](bilder/js8.png)

<sub>Das Bild zeigt Beispieldaten mit einem nachgebildeten Funkgerät.</sub>

## Was es kann

- **Drei Spalten:** links alles auf dem Band, in der Mitte oben alles zum Senden und darunter das Gespräch, rechts die gehörten Stationen mit Land, Feld und Entfernung. Ein Klick auf das Feld zeigt es auf der Karte.
- **Wasserfall mit Rufzeichen:** Sie stehen direkt über ihrer Spur und bleiben zehn Minuten lang blass stehen, ein Klick öffnet das Gespräch. FT8 und FT4 werden erkannt und markiert, damit klar ist, warum dort nichts gelesen wird.
- **Vier Geschwindigkeiten**, alle gleichzeitig im Empfang
- **Antworten schwacher Stationen:** Kurze Antworten von Stationen, mit denen du schreibst, liest der Decoder rund 4 dB schwächer als andere Signale (gemessen mit künstlichen Signalen).
- **CQ, Heartbeat und automatische Antworten**, auf Wunsch wiederholt
- **Wer hört mich?** Zeigt live, welche Stationen dein Signal empfangen (über PSK Reporter, nur auf Wunsch)
- **Übersicht über die Bänder:** was in deiner Gegend in der letzten Stunde los war (auf Wunsch live von PSK Reporter) und welches Rufzeichen du selbst auf welchem Band gehört hast
- **Logbuch** mit ADIF-Ausgabe, **SWR-Messung** über ein Band, Ton pegelt sich selbst ein
- Oberfläche auf Deutsch und Englisch

![Übersicht über die Bänder und wer dich hört, Beispieldaten](bilder/baender.png)

Noch nicht dabei: Postfach (MSG TO, QUERY MSGS) und Weiterleiten über andere Stationen.

## Starten

Es gibt nichts zu installieren:

1. Öffne **[https://johannesosterberg.github.io/WebCATJS8/](https://johannesosterberg.github.io/WebCATJS8/)** in **Google Chrome oder Microsoft Edge** auf einem Computer. Safari und Firefox können keine seriellen Geräte ansprechen.
2. Verbinde das Funkgerät per USB mit dem Computer, wähle es oben aus und klicke auf „Verbinden“.
3. Klicke auf „Empfang starten“ und erlaube das Mikrofon mit „Bei jedem Besuch zulassen“. Gemeint ist damit der Ton des Funkgeräts. „Funkgerät einrichten“ erklärt den Rest.

GitHub liefert nur die Seite aus, danach läuft alles auf deinem Computer. Logbuch, Einstellungen und Empfangenes bleiben in deinem Browser. Ins Internet geht die App nur in diesen Fällen:

- **Uhrzeit:** siehe nächster Abschnitt.
- **Feld per Standort ermitteln:** Dann fragt der Browser seinen Standortdienst.
- **Klick auf ein Feld wie JO62:** öffnet OpenStreetMap in einem neuen Tab. Übertragen wird die Lage dieses Feldes.
- **„Live von PSK Reporter“:** Beide Haken sind anfangs aus. „Was ist auf den Bändern los?“ überträgt dein Feld an `mqtt.pskreporter.info`, „Wer hört mich?“ dein Rufzeichen.

### Die Uhr muss stimmen

JS8 sendet und empfängt in einem festen Takt nach UTC. Geht die Uhr des Computers mehr als etwa eine Sekunde falsch, wird schlechter oder gar nicht dekodiert. Stellen kann ein Browser die Computeruhr nicht, WebCATJS8 rechnet den Fehler aber beim Empfangen und Senden heraus:

- **Automatisch:** Die App fragt beim Öffnen, beim Empfang danach stündlich und nach dem Ruhezustand nach der genauen Uhrzeit. Neben dem Band steht, um wie viel die Uhr deines Computers abweicht. Abschalten kannst du das unter „Weitere Einstellungen“.
- **Wo sie fragt:** Die Online-Fassung ruft dafür nur ihre eigene Seite bei GitHub ein paarmal ab. Vom eigenen Computer gestartet fragt sie `time.akamai.com`. Akamai sieht dabei wie jeder Webserver deine IP-Adresse.
- **Ohne Internet:** Weichen die empfangenen Stationen im Mittel mehr als 0,7 Sekunden ab, erscheint neben der Uhrzeit „Uhr ausgleichen“. Dann richtet sich die App nach ihnen.

Der Ausgleich gilt nur in der App und nur bis zum Neuladen der Seite. Die Uhr des Computers bleibt, wie sie ist.

### Ohne Internet: vom eigenen Computer starten

Praktisch zum Beispiel für den Betrieb unterwegs. Dafür brauchst du zusätzlich **Python 3**.

1. Lade das Projekt herunter (grüner Knopf „Code“, dann „Download ZIP“) und entpacke es.
2. Starte es:
   - **Mac:** Doppelklick auf `WebCATJS8 starten.command`. Beim ersten Mal blockiert macOS die Datei, weil sie aus dem Internet stammt. Gib sie unter Systemeinstellungen → Datenschutz & Sicherheit frei.
   - **Windows:** Doppelklick auf `WebCATJS8 starten.bat` (nicht getestet).
   - **Linux oder von Hand:** `python3 server.py` (unter Linux nicht getestet).
3. Der Browser öffnet `http://localhost:8736/`.

**Warum braucht es dafür einen Server?** Ein Doppelklick auf die HTML-Datei reicht nicht. Bei Dateien von der Festplatte (`file://`) merkt sich Chrome die Mikrofon-Erlaubnis nicht und gibt deshalb auch die Tonausgänge nicht frei. Ohne Tonausgang kann WebCATJS8 nicht senden. Eine Webseite bekommt dauerhaft Zugriff auf Ton und USB, aber nur unter einer sicheren Adresse: `https://` wie bei der Online-Fassung oder `http://localhost` auf dem eigenen Computer. Genau dafür ist `server.py` da. Es liefert nur diese Seite aus und ist von anderen Computern nicht erreichbar.

Der Browser speichert Logbuch und Einstellungen getrennt für jede Adresse. Die Online-Fassung und die Fassung auf deinem Computer haben also jeweils ein eigenes Logbuch.

## Funkgeräte

Aufgenommen sind nur Geräte mit eingebauter USB-Soundkarte.

| Hersteller | Geräte | Stand |
|---|---|---|
| Yaesu | FTX-1 | am echten Gerät benutzt |
| Yaesu | FT-710, FT-991, FT-991A, FTDX10, FTDX101D, FTDX101MP | **ungetestet** |
| Icom | IC-705, IC-7100, IC-7300, IC-7300MK2, IC-7410, IC-7600, IC-7610, IC-7760, IC-7850/7851, IC-905, IC-9100, IC-9700 | **ungetestet** |
| Kenwood | TS-590S, TS-590SG, TS-890S, TS-990S | **ungetestet** |
| Elecraft | K4 | **ungetestet** |
| QRP Labs | QMX, QMX+ | **ungetestet** |

**QMX:** Stelle am Computer die Lautstärke des QMX auf Maximum. Es misst die Tonhöhe des Sendetons und sendet erst, wenn er fast voll ausgesteuert ist. Die Sendeleistung lässt sich per USB nicht einstellen.

„Ungetestet“ heißt: Die Befehle stammen aus Handbüchern und aus [Hamlib](https://github.com/Hamlib/Hamlib) und wurden nur mit nachgebildeten Geräten geprüft. Beginne mit Empfang und probiere das Senden zuerst mit wenig Leistung an einer Kunstantenne.

**Du hast eines dieser Geräte?** Eine Rückmeldung hilft sehr, auch wenn alles klappt. Öffne dafür ein „Issue“ mit der Vorlage „Funkgerät getestet“.

## Sicherheit beim Senden

- Gesendet wird erst, wenn „Senden freigeben“ angehakt ist. Ein Bandwechsel nimmt den Haken wieder heraus.
- Jede Sendung hat ein Zeitlimit. Antwortet das Funkgerät nicht mehr oder ist das SWR zu hoch, bricht die App ab.
- Bleib beim Senden am Gerät. Ob du auf einer Frequenz senden darfst, hängt von deiner Genehmigung ab.

## Für Entwickler

Kein Framework, keine Pakete. `python3 build.py` setzt alles zu einer einzigen HTML-Datei zusammen.

```
src/app.html             die Seite selbst, bindet alles andere ein
src/js8-oberflaeche.js   Ablauf und Bedienung
src/js8-decoder.js       Kodieren und Dekodieren, läuft auch im Worker
src/js8-nachrichten.js   Rahmen und Text, Kommandos
src/js8-woerterbuch.gz   Wörterbuch von JS8Call für kürzere Texte
src/englisch.txt         englische Texte
src/gemeinsam/           Funkgeräte, Verbindung, Wasserfall, SWR-Messung, Zeitabgleich, Band-Übersichten, PSK Reporter, Sprache
docs/                    fertige Seite, von build.py erzeugt, nicht von Hand ändern
test/                    Gerätetest mit nachgebildeten Funkgeräten
server.py                liefert docs/ auf diesem Computer aus
```

- **Testen:** `test/geraetetest.html` in Chrome öffnen. Die Seite prüft alle Geräte außer dem FTX-1 und sendet nichts.
- **Neues Gerät:** Tabelle in `src/gemeinsam/geraete-tabelle.js` ergänzen, Nachbau in `test/nachgebildete-geraete.js` dazu. Innen spricht die App die CAT-Sprache des FTX-1, die Dateien `geraet-yaesu.js`, `geraet-icom.js` und `geraet-kenwood.js` übersetzen.
- **Sprache:** Die Oberfläche ist deutsch geschrieben. Die englischen Texte stehen in den Dateien `englisch.txt`, je Zeile `deutsch => englisch`.
- **Online-Fassung:** GitHub Pages liefert den Ordner `docs/` aus dem Branch `main` aus. In einer eigenen Kopie des Projekts schaltest du das unter Settings → Pages ein.

## Lizenz und Haftung

[GNU General Public License 3](LICENSE) oder neuer. © 2026 Johannes Osterberg, DN9ABC. Alle Quellen und fremden Bestandteile stehen in [QUELLEN.md](QUELLEN.md).

WebCATJS8 baut auf [JS8Call](https://github.com/js8call/js8call) auf, © 2018 Jordan Sherer KN4CRD und Mitwirkende. JS8Call ist aus [WSJT-X](https://wsjt.sourceforge.io/wsjtx.html) entstanden. Dafür gilt dieser Hinweis:

> The algorithms, source code, look-and-feel of WSJT-X and related programs, and protocol specifications for the modes FSK441, FST4, FST4W, FT4, FT8, JT4, JT6M, JT9, JT44, JT65, JTMS, Q65, QRA64, ISCAT, and MSK144 are Copyright © 2001-2026 by one or more of the following authors: Joseph Taylor, K1JT; Bill Somerville, G4WJS; Steven Franke, K9AN; Nico Palermo, IV3NWV; Uwe Risse, DG2YCB; Brian Moran, N9ADG; John Nelson, G4KLA; Charles Suckling, DL3WDG; Roger Rehr, W3SZ; Greg Beam, KI7MT; Michael Black, W9MDB; Edson Pereira, PY2SDR; Philip Karn, KA9Q; and other members of the WSJT Development Group.

Nutzung auf eigene Gefahr. Ich hafte nicht für Schäden, die durch die Nutzung entstehen, zum Beispiel an Funkgerät, Endstufe, Antenne oder Computer. Das gilt nicht bei Vorsatz oder grober Fahrlässigkeit und nicht, soweit das Gesetz eine Haftung zwingend vorschreibt.

Idee und Test: Johannes Osterberg, DN9ABC. Programmiert mit Claude Code (Claude Opus 5.6). Privates Projekt ohne Verbindung zu den Herstellern, zu JS8Call oder zur WSJT Development Group.
