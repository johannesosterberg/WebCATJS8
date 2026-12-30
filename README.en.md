# WebJS8

[Deutsche Fassung](README.md)

JS8 in your browser: free text messages over shortwave, even with very weak signals. WebJS8 receives, transmits and controls the radio over USB. Built for the **Yaesu FTX-1**. Other radios are included but have not been tested on real hardware yet. The user interface is available in German and English.

The protocol comes from [JS8Call](https://github.com/js8call/js8call), so WebJS8 is built to work with stations running JS8Call. It is a private project and not part of JS8Call.

![WebJS8 with waterfall, conversation and stations, sample data](bilder/js8.png)

The picture shows sample data with a simulated radio.

## What it does

- **Three columns:** everything on the band, the conversation, and the stations heard with country, grid and distance
- **Waterfall with callsigns:** they appear right above their trace, a click opens the conversation. FT8 and FT4 are recognised and marked, so you can see why nothing is read there.
- **Four speeds**, all received at the same time
- **Replies from weak stations:** short replies from stations you are talking to are read about 4 dB weaker than other signals (measured with synthetic signals).
- **CQ, heartbeat and automatic replies**, repeated if you like
- **Logbook** with ADIF export, **SWR sweep** across a band, automatic audio level
- German and English user interface

Not included yet: message inbox (MSG TO, QUERY MSGS) and relaying through other stations.

## Getting started

You need **Google Chrome or Microsoft Edge** on a computer (Safari and Firefox cannot talk to serial devices) and **Python 3**.

1. Download the project (green “Code” button, then “Download ZIP”) and unpack it.
2. Start it:
   - **Mac:** double-click `WebJS8 starten.command`. The first time, macOS blocks the file because it comes from the internet. Allow it in System Settings → Privacy & Security.
   - **Windows:** double-click `WebJS8 starten.bat` (not tested).
   - **Linux or by hand:** `python3 server.py` (not tested on Linux).
3. The browser opens `http://localhost:8736/`. Click “Connect”, then “Start receiving”.

Everything runs on your computer. Logbook and settings stay in your browser.

## Radios

Only radios with a built-in USB sound card are included.

| Manufacturer | Radios | Status |
|---|---|---|
| Yaesu | **FTX-1** | used with a real radio |
| Yaesu | FT-710, FT-991, FT-991A, FTDX10, FTDX101D, FTDX101MP | **untested** |
| Icom | IC-705, IC-7100, IC-7300, IC-7300MK2, IC-7410, IC-7600, IC-7610, IC-7760, IC-7850/7851, IC-905, IC-9100, IC-9700 | **untested** |
| Kenwood | TS-590S, TS-590SG, TS-890S, TS-990S | **untested** |
| Elecraft | K4 | **untested** |

“Untested” means: the commands come from manuals and from [Hamlib](https://github.com/Hamlib/Hamlib) and were only checked against simulated radios. Start with receiving, and first try transmitting at low power into a dummy load.

**Do you own one of these radios?** Feedback helps a lot, even if everything works. Please open an issue with the template “Funkgerät getestet / Radio tested”.

## Transmit safety

- Nothing is transmitted until “Enable transmit” is ticked. Changing the band clears it again.
- Every transmission has a time limit. If the radio stops responding or the SWR is too high, the app stops.
- Stay at the radio while transmitting. Whether you may transmit on a frequency depends on your license.

## For developers

No framework, no packages. `python3 build.py` builds a single HTML file in `docs/`. Sources are in `src/`; radios, connection and waterfall are in `src/gemeinsam/`. Open `test/geraete.html` in Chrome to check the command translation for all radios except the FTX-1 against simulated radios. Code comments are in German.

## License and liability

[GNU General Public License 3](LICENSE) or later. Sources and third-party parts are listed in [QUELLEN.md](QUELLEN.md) (German).

Use at your own risk. I am not liable for damage caused by using this software, for example to the radio, amplifier, antenna or computer. This does not apply in cases of intent or gross negligence, or where the law requires liability.

Idea and testing: Johannes Osterberg, DN9ABC. Programmed with Claude Code (Claude Opus 5.6). Private project, not connected with the manufacturers, JS8Call or WSJT-X.
