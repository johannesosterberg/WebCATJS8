# WebJS8

[English version](README.en.md)

JS8 im Browser: freie Textnachrichten über Kurzwelle, auch bei sehr schwachen Signalen. WebJS8 empfängt, sendet und steuert das Funkgerät über USB. Gebaut für das **Yaesu FTX-1**, weitere Geräte sind eingebaut, aber noch nicht an echten Geräten getestet.

Das Protokoll stammt von [JS8Call](https://github.com/js8call/js8call), WebJS8 ist also dafür gebaut, sich mit JS8Call-Stationen zu verstehen. Es ist ein privates Projekt und gehört nicht zu JS8Call.

![WebJS8 mit Wasserfall, Gespräch und Stationen, Beispieldaten](bilder/js8.png)

Das Bild zeigt Beispieldaten mit einem nachgebildeten Funkgerät.

## Was es kann

- **Drei Spalten:** alles auf dem Band, das Gespräch und die gehörten Stationen mit Land, Feld und Entfernung
- **Wasserfall mit Rufzeichen:** Sie stehen direkt über ihrer Spur, ein Klick öffnet das Gespräch. FT8 und FT4 werden erkannt und markiert, damit klar ist, warum dort nichts gelesen wird.
- **Vier Geschwindigkeiten**, alle gleichzeitig im Empfang
- **Antworten schwacher Stationen:** Kurze Antworten von Stationen, mit denen du schreibst, liest der Decoder rund 4 dB schwächer als andere Signale (gemessen mit künstlichen Signalen).
- **CQ, Heartbeat und automatische Antworten**, auf Wunsch wiederholt
- **Logbuch** mit ADIF-Ausgabe, **SWR-Messung** über ein Band, Ton pegelt sich selbst ein
- Oberfläche auf Deutsch und Englisch

Noch nicht dabei: Postfach (MSG TO, QUERY MSGS) und Weiterleiten über andere Stationen.

## Starten

Du brauchst **Google Chrome oder Microsoft Edge** auf einem Computer (Safari und Firefox können keine seriellen Geräte ansprechen) und **Python 3**.

1. Lade das Projekt herunter (grüner Knopf „Code“, dann „Download ZIP“) und entpacke es.
2. Starte es:
   - **Mac:** Doppelklick auf `WebJS8 starten.command`. Beim ersten Mal blockiert macOS die Datei, weil sie aus dem Internet stammt. Gib sie unter Systemeinstellungen → Datenschutz & Sicherheit frei.
   - **Windows:** Doppelklick auf `WebJS8 starten.bat` (nicht getestet).
   - **Linux oder von Hand:** `python3 server.py` (unter Linux nicht getestet).
3. Der Browser öffnet `http://localhost:8736/`. Klicke auf „Verbinden“ und dann auf „Empfang starten“. „FTX-1 einrichten“ erklärt den Rest.

Alles läuft auf deinem Computer. Logbuch und Einstellungen liegen nur in deinem Browser.

## Funkgeräte

Aufgenommen sind nur Geräte mit eingebauter USB-Soundkarte.

| Hersteller | Geräte | Stand |
|---|---|---|
| Yaesu | **FTX-1** | am echten Gerät benutzt |
| Yaesu | FT-710, FT-991, FT-991A, FTDX10, FTDX101D, FTDX101MP | **ungetestet** |
| Icom | IC-705, IC-7100, IC-7300, IC-7300MK2, IC-7410, IC-7600, IC-7610, IC-7760, IC-7850/7851, IC-905, IC-9100, IC-9700 | **ungetestet** |
| Kenwood | TS-590S, TS-590SG, TS-890S, TS-990S | **ungetestet** |
| Elecraft | K4 | **ungetestet** |

„Ungetestet“ heißt: Die Befehle stammen aus Handbüchern und aus [Hamlib](https://github.com/Hamlib/Hamlib) und wurden nur mit nachgebildeten Geräten geprüft. Beginne mit Empfang und probiere das Senden zuerst mit wenig Leistung an einer Kunstantenne.

**Du hast eines dieser Geräte?** Eine Rückmeldung hilft sehr, auch wenn alles klappt. Öffne dafür ein „Issue“ mit der Vorlage „Funkgerät getestet“.

## Sicherheit beim Senden

- Gesendet wird erst, wenn „Senden freigeben“ angehakt ist. Ein Bandwechsel nimmt den Haken wieder heraus.
- Jede Sendung hat ein Zeitlimit. Antwortet das Funkgerät nicht mehr oder ist das SWR zu hoch, bricht die App ab.
- Bleib beim Senden am Gerät. Ob du auf einer Frequenz senden darfst, hängt von deiner Genehmigung ab.

## Für Entwickler

Kein Framework, keine Pakete. `python3 build.py` setzt alles zu einer einzigen HTML-Datei zusammen.

```
src/js8core.js   Kodieren und Dekodieren, läuft auch im Worker
src/js8msg.js    Rahmen und Text, Kommandos, Wörterbuch
src/js8ui.js     Ablauf und Oberfläche, app.html ist die Seite dazu
src/gemeinsam/   Geräte, Verbindung, Wasserfall, SWR-Messung, Sprache
docs/            fertige Seite, von build.py erzeugt, nicht von Hand ändern
test/            Gerätetest mit nachgebildeten Funkgeräten
server.py        liefert docs/ auf diesem Computer aus
```

- **Testen:** `test/geraete.html` in Chrome öffnen. Die Seite prüft alle Geräte außer dem FTX-1 und sendet nichts.
- **Neues Gerät:** Tabelle in `src/gemeinsam/rigs.js` ergänzen, Nachbau in `test/nachbau.js` dazu. Innen spricht die App die CAT-Sprache des FTX-1, die Dateien `rig-yaesu.js`, `rig-icom.js` und `rig-kenwood.js` übersetzen.
- **Sprache:** Die Oberfläche ist deutsch geschrieben. Die englischen Texte stehen in den `en.txt`, je Zeile `deutsch => englisch`.
- **Online stellen:** Der Ordner `docs/` lässt sich mit GitHub Pages ausliefern (Settings → Pages → Branch `main`, Ordner `/docs`).

## Lizenz und Haftung

[GNU General Public License 3](LICENSE) oder neuer. Verwendete Quellen und fremde Bestandteile stehen in [QUELLEN.md](QUELLEN.md).

Nutzung auf eigene Gefahr. Ich hafte nicht für Schäden, die durch die Nutzung entstehen, zum Beispiel an Funkgerät, Endstufe, Antenne oder Computer. Das gilt nicht bei Vorsatz oder grober Fahrlässigkeit und nicht, soweit das Gesetz eine Haftung zwingend vorschreibt.

Idee und Test: Johannes Osterberg, DN9ABC. Programmiert mit Claude Code (Claude Opus 5.6). Privates Projekt ohne Verbindung zu den Herstellern, zu JS8Call oder WSJT-X.
