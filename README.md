# SongDrop

A party music game: hear a 30-second clip, guess when the song came out, and build the longest timeline of hits.
The TV shows the game; everyone plays on their own phone.

## Requirements

| What | Needed |
|---|---|
| Computer | Windows, Mac or Linux, connected to the TV (HDMI or casting) |
| Node.js | Version 18 or newer — free from https://nodejs.org (pick "LTS") |
| Browser on the TV computer | Recent Chrome, Edge, Firefox or Safari |
| Phones | Any recent smartphone browser (iPhone or Android) — no app needed |
| Network | Phones and computer on the **same Wi-Fi** (guest/office Wi-Fi often blocks this — use home Wi-Fi or a phone hotspot) |
| Internet | Needed for the music (see below) |
| Spotify Premium | Optional: only for playing full songs through Spotify |
| Sound | TV or speaker connected to the computer |
| Players | 1 to 12 |

## Start a game

1. **Windows:** unzip `SongDrop-Windows.zip` and double-click **`install.bat`** once. It offers to install Node.js if it's missing,
   copies the game to `%LOCALAPPDATA%\Programs\SongDrop` and adds a **SongDrop** shortcut to the desktop and the Start menu.
   Start the game from that shortcut: the TV page opens in its own full-screen Edge (or Chrome) window, and closing that
   window stops SongDrop. Running `install.bat` from a newer zip updates the game and keeps your song fixes and playlist.
   `uninstall.bat` in the install folder removes everything again.
   **Linux (also Bazzite and Steam Deck desktop mode):** install Node.js once (Bazzite: `brew install node`), then run
   `sh linux/start.sh` from this folder. The TV opens in its own full-screen Chrome, Chromium or Edge window (a Flatpak
   browser works too); closing it stops SongDrop. Without one of those browsers it opens in your normal browser.
   So phones can join, open the ports once: `sudo firewall-cmd --permanent --add-port=3000-3010/tcp && sudo firewall-cmd --reload`
   (Bazzite/Fedora) or `sudo ufw allow 3000:3010/tcp` (Ubuntu).
   **Mac:** install Node.js once (the LTS version from nodejs.org, or `brew install node`), then double-click
   **`mac/start.command`**. The first time, macOS may block it because it isn't from the App Store: right-click it and
   choose **Open**. The TV opens in its own full-screen Chrome or Edge window, and closing it stops SongDrop; without
   those browsers it opens in Safari. When macOS asks whether "node" may accept incoming connections, click **Allow**
   so phones can join.
   If port 3000 is taken, SongDrop uses the next free one (3001, 3002, ...).
2. The first time, Windows may ask to allow network access — click **Allow** (private networks).
3. On the computer, the TV page (**http://127.0.0.1:3000**, or the address in the window) is open: press **F11** for full screen and click **Click to start the TV**.
4. Players scan the QR code on the TV, or open the address shown next to it (like `192.168.1.27:3000/play`), and enter a name. Latecomers can scan the QR code in the pause menu.
5. Pick a song pack, round mix and cards to win (5, 7, 10, 15 or 20), then **Start game**.
   Packs: Pick 'n' Mix (everything), Guilty Pleasures, Movies & TV, Christmas, One-Hit Wonders, the 60s, 70s, 80s, 90s, 00s, 10s
   and 20s (2020 to now). One-Hit Wonders is the `ONE_HIT` list in `themes.js`.
   With **Pick 'n' Mix** selected, Start first opens a pack screen: switch a pack off to leave its songs out (for example
   no Guilty Pleasures, or no 60s), then press Start game again. Local packs (Dutch or Belgian Hits) are never part of
   Pick 'n' Mix; their songs only play when you pick the local pack itself.

**Esc** or **☰ Menu** on the TV pauses the game, skips a song, ends the game or goes back to the main menu.
A skipped Classic song passes the turn to the next player. If someone leaves for good, remove them in the same menu
(press their name twice) so the game stops waiting for them. In the main menu, the ✕ next to a name removes that player.
After each song the answer shows for 3 seconds, then the next song starts; **Next song** on the TV skips the wait. A player who drops out can rejoin on the same phone by
opening the join page again; they keep their cards.

Every round has **60 seconds** (the countdown is on the TV and on the phone that has to answer; pausing stops it).
When time runs out the round ends without the players who didn't answer: in Classic the card is lost.
A player who runs out of time **twice in a row is away**: they're dimmed on the TV, skipped in turn order and the game
no longer waits for them. Answering, reopening the join page or tapping **I'm back!** on their phone brings them back.
If everyone is away, the game pauses.

The end screen shows the winner's timeline and the final standings (🥇🥈🥉, equal cards share a place with no gaps after: 1, 2, 2, 3); each phone
shows its own place. If the top score is shared (for example when you end the game early), it's a tie: no winner, they share 1st.

**Song problems.** On the reveal screen, **⚑ Something wrong?** reports a wrong year, a wrong song or cover, or a clip
that didn't play, or removes a song nobody knows from the game for good. **Settings → Song check** lists those reports
plus songs the game couldn't find a clip for, can check a whole pack's clips, and lets you hide a song, fix its year or
ignore the report. Fixes are saved in `fixes.json` (keep it: it survives song imports); reports go to `problems.json`.
Close the window from step 1 to stop the game.

**Settings → Check songs → ⬇ Download the full song list** gives a spreadsheet (`songdrop-songs.csv`, opens in Excel)
with every song: year, artist, title, the packs it's in, its country for local packs, and whether it's hidden.
It's built fresh on each download, so it includes year fixes and hidden songs.

## Your playlist

**⚙ Settings → Your playlist**: paste a public Deezer playlist link (up to 300 songs) and it becomes its own song pack,
with a 30-second clip of each song. Playlists often hold remasters and best-ofs, so each song's original year is looked up
(the game's own year if the song is already in the game, else the earliest single or recording on MusicBrainz, or the oldest
Deezer album with it). That takes about 3 seconds a song. Years that only come from an album date are listed in Song check.
One playlist at a time, saved in `custom.json` (not in git). Spotify and Apple Music playlists aren't supported.

## Local hits

When **⚙ Settings → Region** is set to a country that has its own list, an extra song pack appears in the lobby.
Right now that's the **Netherlands** (*Dutch Hits*, 460 songs), **Belgium** (*Belgian Hits*, 384 songs),
**Bosnia and Herzegovina** (*Bosnian Hits*, 587 songs from sevdah to today, each with a Deezer clip) and 34 more countries
from `countries.js` (20 to 96 songs each: local chart hits by artists from that country, each with a Deezer clip).
Countries in the region list without a pack: US, GB, IE, CA, AU, NZ, LU, AT, CH, PT, NO, FI, RO, EE, LV, AE, SG, MY, HK, TW, PE
(too few hits by their own artists).
With Belgium or the Netherlands picked, a **Kids songs** switch appears under the packs (off by default): it adds 385 kids' sing-alongs
(Samson & Gert, K3, Kinderen voor Kinderen, Junior Eurovision...) from `kids.js` to Dutch Hits, Belgian Hits and Lage Landen.
With Belgium or the Netherlands picked there's also **Lage Landen** (*Van Antwerpen tot Amsterdam*): Dutch and Belgian Hits together. Add songs in `themes.js` under `LOCAL_MORE`, or a new country in `songs.js` under `LOCAL`,
keyed by country code, for example `BE: { name: 'Belgian Hits', desc: '...', songs: [[1977, 'Plastic Bertrand', 'Ça plane pour moi'], ...] }`.
A pack needs at least 20 songs.

## Music

- **Free clips (default):** 30-second clips from Apple's iTunes previews. If Apple has no clip for a song,
  or a clip won't play, SongDrop automatically uses Deezer's free previews instead. No account needed.
- **Spotify Premium (optional):** plays full songs from your Spotify account, starting at a random point.
  One-time setup: in the lobby open **⚙ Settings → Music → Spotify Premium** and follow the steps on screen:
  1. Go to https://developer.spotify.com/dashboard, log in and **Create app**.
  2. Add the Redirect URIs `http://127.0.0.1:3000/` and `http://127.0.0.1:3001/` (SongDrop moves to 3001 when 3000 is busy)
     and tick **Web API** and **Web Playback SDK**.
  3. Using someone else's Spotify account? Add their email under **User Management** (max 5).
  4. Paste the app's **Client ID** into SongDrop and click **Connect with Spotify**.

  You log in on Spotify's own page; SongDrop never sees your password, and the login stays in the TV browser.
  Spotify only allows this from `http://127.0.0.1`, not `localhost`. Use Chrome or Edge. The browser keeps the Spotify login
  (and region and clip length) per port, so after SongDrop moves to 3001 you log in to Spotify once more there.
  If Spotify can't find or play a song, that round falls back to the free clip.
- **Region:** in **⚙ Settings**, pick the country you're playing from. Songs are looked up in that country's
  Apple and Spotify catalogue, which finds more clips. It's picked from the browser language the first time.
- **Clip length:** in **⚙ Settings**, choose how long the music plays before it loops back: 15 s, 30 s, 60 s or the full song.
  Free clips are 30 seconds at most, so 60 s and Full only make a difference with Spotify.

## Round types

- **Classic** — one player per turn places the song in their own timeline.
- **Everybody Drops** — everyone places the same song at once; everyone who's right gets the card.
- **Showdown** — scored in points instead of cards. Everyone picks the artist (or film) from 4 buttons at once.
  The answers and a shared 10-second clock start when the TV reports the music is playing (or 4 s after the clip was
  found, if the TV can't play it). A right answer earns the points left when the
  server receives it: 500 dropping to 0 over 10 s (`Math.round(500 * (10000 - ms) / 10000)`; 1.0 s = 450, 2.4 s = 380,
  6.0 s = 200). Wrong, no answer or too late = 0. One answer each, locked at once; reconnecting can't change it. The
  question closes when everyone has answered or the clock runs out; then the TV shows the answer, each player's points
  and the standings. Pausing stops the clock. "Cards to win" becomes the number of songs; most points wins. A skipped
  question doesn't count as a song.
- **Duo** — the game pairs everyone up (new pairs each round). Needs an even number of players.
  One places the song in their timeline, the other picks the artist (or film) from 4 buttons. Year right: the song card
  for both. Artist right: a bonus card (the next song) for both. If someone leaves mid-game and the number turns odd,
  the player left over plays solo and does both jobs. If a partner leaves or goes away mid-round, the other one takes
  over their job. Each pair gets a random team name. When the players who finish on top are one pair from the last
  round, the TV shows "Team Vinyl Vandals / Sanne & Bram win!" instead of a tie.
- **Name That Tune** — pick the artist from 4 coloured buttons; the fastest correct answer wins the card.
  For a film or TV song you pick the movie or show instead.
- **Mystery Mix** — like Name That Tune, but the song is disguised: underwater, sped up, slowed down or backwards. The real song plays when the answer is shown.
  These rounds always use the free clips, because Spotify doesn't allow effects on its music.

Pick the mode in the lobby: *Classic* (only Classic rounds), *All In* (only Everybody Drops: Classic for everyone at once),
*Party Mix* (Everybody Drops, Name That Tune or Mystery Mix, picked at random each round), *Mystery* (only Mystery
Mix rounds), *Duo* (only Duo rounds, even number of players) or
*Showdown* (only Showdown rounds, scored in points). Classic is the default.

## Problems?

- **Phones can't connect:** check they're on the same Wi-Fi, allow Node.js through the Windows firewall, and use the exact address shown on the TV.
- **No sound:** click the TV page once (browsers block sound until you do) and check the computer's audio output.
- **"No preview — hum it!":** neither Apple nor Deezer has the clip, or there's no internet — press **Skip song**.
- **Spotify says Premium is required:** the Spotify account (and the app owner's account) needs Premium. Switch **⚙ Settings → Music** back to **Free clips**.
- **"Port 3000 is already in use":** SongDrop is already running in another window — close it first.

## Files

- `server.js` — game server (no extra packages needed)
- `host.html` — TV screen
- `phone.html` — phone controller
- `qrcode.js` — QR code library for the join code (qrcode-generator by Kazuhiko Arase, MIT)
- `menu.wav` — menu music, loops on the TV in the lobby and stops when the game starts; mute and volume sit below the players, next to Settings and How to play. Replace the file to change it.
- `songs.js` — hand-picked songs and packs; add your own songs here as `[year, 'Artist', 'Title']`
- `themes.js` — extra Guilty Pleasures, Movies & TV and local songs, plus `EURO_CHARTS`: Ultratop and Dutch Single Top 100
  year-end hits 2020–2025 that weren't big in the US, and `INTL`: international hits 2020–2026 with their release years.
  Local packs only hold songs by artists from that country.
- `countries.js` — local packs for 34 more countries, built from a chart list of 55 markets.
- `charts.json` — the big song list: every Billboard Year-End Hot 100 hit from 1959 to 2026 that has a clip,
  without US-only country (artists with a US country #1, except internationally known ones like Dolly Parton)
- `build-songs.py` — rebuilds `charts.json` from Wikipedia and Deezer (`python build-songs.py`, about 15 minutes);
  run it again next year to add that year's hits

## Song years

Hand-picked songs use their release year. Songs from `charts.json` use the first year they made Billboard's year-end chart,
so a song released in November can show the next year.
Old songs that only charted when they came back (Christmas classics, *Running Up That Hill*) are fixed to their release year
in `RELEASED` in `songs.js`.

## Disclaimer

SongDrop is a free fan-made party game, not for sale, and not affiliated with Apple, Deezer or Spotify.
It owns no music: clips are 30-second previews streamed from Apple Music or Deezer (or full songs through your own
Spotify Premium), and nothing is downloaded, stored or sold. The reveal screen credits where each clip came from, with a link
to the song. All songs belong to their artists and labels.
