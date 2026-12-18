# SongDrop 🎤

A party music game for the TV. Hear a 30-second clip, guess the year, and build the longest timeline of hits.
Everyone plays on their own phone, with no app or account needed. Over 14,000 hits, from the 1950s to now.

**[⬇ Download SongDrop (zip)](https://github.com/Tavrin09/SongDrop/releases/latest/download/SongDrop.zip)** · Windows, Mac and Linux · [all versions](https://github.com/Tavrin09/SongDrop/releases) · **[FAQ](FAQ.md)** · **[Website](https://tavrin09.github.io/SongDrop/)**

Enjoying SongDrop? Give it a ⭐ at the top of this page; it helps other people find it.

![SongDrop lobby on the TV](docs/screenshots/tv-lobby.png)

<table>
<tr>
<td width="72%"><img src="docs/screenshots/tv-round.png" alt="A Classic round on the TV"></td>
<td width="28%"><img src="docs/screenshots/phone.png" alt="Placing the song on the phone"></td>
</tr>
<tr>
<td align="center">The TV during a round</td>
<td align="center">Your phone: tap where the song fits</td>
</tr>
</table>

![End screen with the winner's timeline](docs/screenshots/tv-end.png)

## How to play

1. **Start SongDrop** on a computer connected to the TV (see *Install* below). The TV screen opens by itself.
2. **Join:** everyone scans the QR code on the TV with their phone and types a name.
3. **Pick** a song pack, a game mode and how many cards win, then press **Start game**.
4. **Listen and drop:** place each song in your timeline, before or after the songs you already have. Right year = you keep the card.
5. **Win:** the first to reach the target number of cards wins.

Phones and computer must be on the **same Wi-Fi**. **Esc** or **☰ Menu** on the TV pauses, skips a song or ends the game. During a song, **⚑ No sound?** tries another clip. **⏻ Exit** in the main menu closes SongDrop.

## Install

▶ **[Watch how to install it on Windows](https://tavrin09.github.io/SongDrop/#install)** (37 s video: download, unzip, double-click `install.bat`, press **Y** twice, play) · [download the video](https://github.com/Tavrin09/SongDrop/raw/main/docs/videos/SongDrop-install.mp4)

▶ **[Watch how to play](https://tavrin09.github.io/SongDrop/#play)** (74 s video: start it on the TV, join with your phone, play a round) · [download the video](https://github.com/Tavrin09/SongDrop/raw/main/docs/videos/SongDrop-howto.mp4)

You need [Node.js](https://nodejs.org) (LTS) and internet for the music. [Download the zip](https://github.com/Tavrin09/SongDrop/releases/latest/download/SongDrop.zip), unzip it, then:

| System | Do this once | Then start with |
|---|---|---|
| **Windows** | Double-click `install.bat` (offers to install Node.js) | The **SongDrop** shortcut on the desktop or Start menu |
| **Windows (portable)** | Install Node.js; nothing else is installed | Double-click `start.bat` in the unzipped folder (also from a USB stick or network folder) |
| **Mac** | Install Node.js | Double-click `mac/start.command` (first time: right-click → **Open**) |
| **Linux** | Install Node.js | `sh linux/start.sh` |

The TV opens in its own full-screen window; closing it stops the game. Allow network access when asked, so phones can join.
On Linux, open the ports once: `sudo firewall-cmd --permanent --add-port=3000-3010/tcp && sudo firewall-cmd --reload` (Fedora) or `sudo ufw allow 3000:3010/tcp` (Ubuntu).
**Updates:** when a new version is out, the main menu says so; press **Update now** and SongDrop installs it and restarts by itself, with everyone still in the lobby. You can also update by hand: on Windows, run `install.bat` from the new zip: your song fixes and playlist are kept. SongDrop installs to `%LOCALAPPDATA%\Programs\SongDrop`; **Uninstall SongDrop** in the Start menu (or `uninstall.bat`) removes everything. See the [FAQ](FAQ.md#how-do-i-remove-songdrop-again).

## Song packs

| Pack | Songs |
|---|---|
| Pick 'n' Mix (all international hits; switch packs on or off, or all at once) | 10,034 |
| The 60s · 70s · 80s · 90s · 00s · 10s · 20s | 1,200 – 1,760 each |
| Guilty Pleasures | 724 |
| Movies & TV | 492 |
| One-Hit Wonders | 328 |
| Christmas | 175 |
| Local packs for 37 countries | 20 to 1,100 each |
| Your own Deezer playlist | up to 300 |

**Local packs:** we've also added local hits for many countries, by artists from that country. Pick your country in
**⚙ Settings → Region** and its local pack appears next to the others. Local songs are never mixed into Pick 'n' Mix
unless you switch them on. Some countries have extras, like a combined pack for neighbouring countries or a **Kids songs** switch.

**Your own playlist:** paste a public Deezer playlist link in **⚙ Settings → Your playlist** and it becomes its own song pack
(up to 300 songs). The game looks up each song's original year, which takes about 3 seconds a song. One playlist at a time;
Spotify and Apple Music playlists aren't supported.

**Language:** pick English, Nederlands, 简体中文, Español, Português (Brasil), Deutsch, Français or 日本語 in
**⚙ Settings → Language**. The TV and every phone switch together. Song titles and artists stay as they are.

## Game modes

- **Classic:** one player per turn places the song in their timeline.
- **All In:** like Classic, but everyone plays at the same time.
- **Party Mix:** a random mix of All In, Name That Tune and Mystery Mix rounds.
- **Name That Tune:** pick the artist from 4 buttons; the fastest right answer wins.
- **Mystery:** like Name That Tune, but the song is disguised (underwater, fast, slow or backwards).
- **Duo:** play in pairs; one places the year, the other picks the artist.
- **Showdown:** points instead of cards; faster right answers score more. Choose whether players guess the **artist** or the **year**.

Each round has 60 seconds. After the answer the next song starts by itself after 5 seconds.

## Music

- **Free clips (default):** 30-second previews from Apple, with Deezer as backup. Volume is levelled between songs.
- **Spotify Premium (optional):** full songs. Set up in **⚙ Settings → Music** and follow the steps on screen
  (redirect URIs `http://127.0.0.1:3000/` and `http://127.0.0.1:3001/`).

## Problems?

See the **[FAQ](FAQ.md)** for how to run SongDrop and what to do when you hear no sound.


- **Phones can't connect:** same Wi-Fi? (Guest/office Wi-Fi often blocks it; a phone hotspot works.) Allow Node.js through the firewall.
  Wrong address on the TV (a VPN or virtual network)? Pick the right one in **⚙ Settings → Network**.
- **No sound:** click the TV screen once and check the computer's audio output.
- **Wrong year or bad clip:** press **⚑ Something wrong?** on the answer screen. Fixes are in **⚙ Settings → Song check** and saved in `fixes.json`.

## For developers

No packages to install: `node server.js` starts the server (`--open` opens the TV window, `--test` runs the self-test).

| File | What |
|---|---|
| `server.js` | Game server |
| `host.html` / `phone.html` | TV screen / phone controller |
| `lang.js` | Interface translations (the English text is the key; `--test` checks every language is complete) |
| `songs.js` | Packs and how songs are combined |
| `charts.json` | Billboard Year-End hits 1959–2026 (rebuild with `python build-songs.py`) |
| `themes.js` | Guilty Pleasures, Movies & TV, Christmas, One-Hit Wonders, extra local and international hits |
| `extra.js` | Songs from the Ultratop year-end lists 1990–2025 and Songs.xlsx |
| `countries.js` / `kids.js` | Local packs for other countries / kids' songs (BE, NL) |
| `install.bat`, `start.bat`, `mac/`, `linux/` | Start and install scripts |

Song years are release years; songs from `charts.json` use their first year-end chart year.

## Disclaimer

SongDrop is a free fan-made party game, not for sale, and not affiliated with Apple, Deezer or Spotify.
It owns no music: clips are previews streamed from Apple or Deezer (or full songs through your own Spotify Premium),
and nothing is downloaded or stored. All songs belong to their artists and labels.

- **Credits:** `qrcode.js` is qrcode-generator by Kazuhiko Arase (MIT licence). Song lists are built from the Billboard
  Year-End charts, the Ultratop and Dutch Top 100 year-end lists (via Wikipedia) and MusicBrainz.
- **Trademarks:** Billboard, Ultratop, Apple Music, Deezer and Spotify are trademarks of their owners, who don't endorse SongDrop.
- **Privacy:** no accounts and no data collection. Player names stay on your own network; song fixes and playlists are saved
  only on the computer running the game. A Spotify login stays in the TV browser; SongDrop never sees your password.
- **As is:** provided without warranty. Clips depend on Apple, Deezer and Spotify and can stop working at any time.
