# SongDrop FAQ

- [How do I run this app?](#how-do-i-run-this-app)
- [It shows a song is playing but I don't hear anything, what do I do?](#it-shows-a-song-is-playing-but-i-dont-hear-anything-what-do-i-do)

## How do I run this app?

SongDrop runs on one computer that is connected to the TV (or on a laptop everyone can see). Players join with their phones.

1. **Download** [SongDrop.zip](https://github.com/Tavrin09/SongDrop/releases/latest/download/SongDrop.zip) and unzip it
   (Windows: right-click → **Extract All**). Don't start it from inside the zip.
2. **Install [Node.js](https://nodejs.org)** (the LTS version) if you don't have it yet. On Windows, `install.bat` offers to do this for you.
3. **Start SongDrop:**

   | System | First time | After that |
   |---|---|---|
   | Windows | Double-click `install.bat` | Open **SongDrop** from the desktop or Start menu |
   | Windows, without installing | Double-click `start.bat` in the unzipped folder | Same |
   | Mac | Right-click `mac/start.command` → **Open** | Double-click `mac/start.command` |
   | Linux | Run `sh linux/start.sh` in a terminal | Same |

   Windows may show **"Windows protected your PC"** because the file came from the internet: click **More info → Run anyway**.
4. **Allow network access** when Windows or your Mac asks. Without it, phones can't connect.
5. The TV screen opens in its own full-screen window. Click it once to start (this turns on the sound).
6. **Players scan the QR code** on the TV, or type the address shown under it. Their phone must be on the **same Wi-Fi** as the computer.
7. Pick a song pack and a game mode, then press **Start game**.

Closing the TV window stops SongDrop. Stuck? **❔ How to play** in the main menu explains the game, and phones that can't connect are covered in the [README](README.md#problems).

## It shows a song is playing but I don't hear anything, what do I do?

Go through these in order; most of the time it's one of the first three.

1. **Click the TV screen once.** Browsers only play sound after a click on the page. If you skipped the "Click to start the TV" screen, click anywhere on the TV page.
2. **Check the computer's volume and sound output.** Is the computer muted? Is the sound going to the right device (TV over HDMI, speaker, headphones)?
   On Windows: click the speaker icon in the taskbar and pick the output. Also check the volume of the browser window in **Volume mixer**.
3. **Check the internet connection.** The music streams live from Apple and Deezer, so SongDrop needs internet even though the phones only use your Wi-Fi.
4. **Press "⚑ No sound?"** on the TV during the song. SongDrop then tries another clip of the same song and notes the problem in **⚙ Settings → Song check**.
   If one song keeps failing, press **Skip song**.
5. **Using Spotify?** It needs **Spotify Premium** and the TV must run in **Chrome or Edge**. If it says the login expired, go to **⚙ Settings → Music** and connect again,
   or switch back to **Free clips (Apple / Deezer)**.
6. **No menu music either?** The 🔊 button in the main menu mutes only the menu music, not the songs in the game. If you hear neither, it's the volume or output (step 2).

Still nothing? Close the TV window, start SongDrop again and click the TV screen once before you start a game.
