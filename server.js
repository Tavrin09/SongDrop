// SONGDROP — party music timeline game. TV opens /, phones open /play. No dependencies.
if (Number(process.versions.node.split('.')[0]) < 18) {
  console.error(`
  SongDrop needs Node.js 18 or newer (you have ${process.version}). Get it from https://nodejs.org
`);
  process.exit(1);
}
const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { SONGS, PACKS } = require('./songs');

let PORT = Number(process.env.PORT) || 3000;
const FIRST_PORT = PORT;
const COLORS = ['#ff3d71', '#00d1ff', '#ffc400', '#7cff6b', '#b56bff', '#ff8a3d', '#ff6bd6', '#3dffc8', '#5b6cff', '#f4f4f4', '#d4ff3d', '#ff4040'];
const MAX_PLAYERS = COLORS.length;
const MIXES = {
  classic: ['classic'],
  allin: ['all'], // All In: Everybody Drops every round, Classic for everyone at once
  party: ['all', 'tune', 'mystery'], // Party Mix: picked at random each round, not in turn
  mystery: ['mystery'],
  speed: ['speed'], // Showdown: points instead of cards; target = number of songs
  duo: ['duo'], // every round in new pairs; Everybody Drops when there's only one player left
};
// Countries the music stores are asked for (ISO codes). Apple and Spotify catalogues differ per country.
const REGIONS = ['US', 'GB', 'IE', 'CA', 'AU', 'NZ', 'NL', 'BE', 'LU', 'DE', 'AT', 'CH', 'FR', 'ES', 'PT', 'IT', 'DK', 'NO', 'SE', 'FI', 'IS',
  'PL', 'CZ', 'SK', 'HU', 'RO', 'BG', 'GR', 'HR', 'SI', 'BA', 'EE', 'LV', 'LT', 'TR', 'IL', 'AE', 'SA', 'ZA', 'NG', 'EG', 'IN', 'JP', 'KR', 'SG',
  'MY', 'TH', 'ID', 'PH', 'VN', 'HK', 'TW', 'MX', 'BR', 'AR', 'CL', 'CO', 'PE'];
const ROUND_INFO = {
  classic: { name: 'Classic', desc: 'One player places the song in their timeline.' },
  all: { name: 'Everybody Drops', desc: 'Everyone places it in their own timeline at once.' },
  tune: { name: 'Name That Tune', desc: 'Fastest correct artist wins the card for free.' },
  mystery: { name: 'Mystery Mix', desc: 'The song is disguised. Fastest correct artist wins the card.' },
  speed: { name: 'Showdown', desc: 'Pick the artist. Points run from 500 down to 0 in 10 seconds.' },
  duo: { name: 'Duo', desc: 'In pairs: one places the year, the other names the artist. Each right answer is a card for you both.' },
};
// Quiz rounds: pick the artist from 4 choices. Mystery Mix also disguises the song on the TV.
const isQuiz = type => type === 'tune' || type === 'mystery';
const LANG_IDS = require('./lang.js').LANGS.map(l => l[0]);
const EFFECTS = { underwater: '🌊 Underwater', chipmunk: '🐿️ Chipmunk speed', slow: '🐢 Slow motion', reverse: '⏪ Backwards' };

// Showdown ("stop the clock"): a right answer earns the points left when the server got it, 500 down to 0 over 10 s.
const SPEED_MS = 10000;
const speedPoints = ms => ms >= SPEED_MS ? 0 : Math.round(500 * (SPEED_MS - Math.max(0, ms)) / SPEED_MS);
// Correct if the song's year fits between its new neighbours (equal years count as correct).
function isCorrect(timeline, pos, year) {
  return (pos === 0 || timeline[pos - 1].year <= year) && (pos === timeline.length || timeline[pos].year >= year);
}
const sortedPos = (timeline, year) => { const i = timeline.findIndex(s => s.year > year); return i < 0 ? timeline.length : i; };

// Searches can return a cover or a different song first; only accept a clip whose title matches.
const simple = t => t.toLowerCase().normalize('NFD').replace(/\(.*?\)|\[.*?\]| - .*/g, '').replace(/[^\p{L}\p{N}]/gu, '');
const sameTitle = (song, found = '') => simple(found).includes(simple(song.title).slice(0, 10));

// Everything minus the packs switched off on the pack screen. Local packs only play on their own, never in Everything.
// Pick 'n' Mix: every international hit minus the packs switched off, plus the local packs (this region's) switched on.
const mixSongs = (skip, add = S.settings.add || []) => {
  const base = PACKS[0].songs.filter(s => !skip.some(id => PACKS.find(p => p.id === id)?.test?.(s)));
  const local = !add.length ? [] : visiblePacks().filter(p => p.region && add.includes(p.id)).flatMap(p => p.songs.filter(kidsOk));
  return [...new Map(base.concat(local).map(s => [s.id, s])).values()]; // Lage Landen shares its songs with the country pack
};

if (process.argv.includes('--test')) {
  const assert = require('assert');
  const tl = [{ year: 1980 }, { year: 1990 }, { year: 2000 }];
  assert(isCorrect(tl, 0, 1975) && !isCorrect(tl, 0, 1985));
  assert.deepStrictEqual([0, 1000, 2400, 6000, 9999, 10000, 12000].map(speedPoints), [500, 450, 380, 200, 0, 0, 0]);
  assert(isCorrect(tl, 1, 1985) && !isCorrect(tl, 1, 1995));
  assert(isCorrect(tl, 3, 2010) && !isCorrect(tl, 3, 1999));
  assert(isCorrect(tl, 1, 1990) && isCorrect(tl, 2, 1990)); // ties fit either side
  assert(isCorrect([], 0, 1960));
  for (const year of [1957, 1990, new Date().getFullYear()]) { const ys = yearChoices({ year }); assert(ys.length === 4 && ys.includes(year) && new Set(ys).size === 4 && ys.every(y => Math.abs(y - year) <= 12 && y <= new Date().getFullYear()) && ys.slice(1).every((y, i) => y - ys[i] >= 2) && ys.join() === [...ys].sort().join(), String(ys)); }
  for (const y of [1970, 1980, 1985, 2000, 2020]) assert(isCorrect(tl, sortedPos(tl, y), y));
  for (const p of PACKS) assert(p.songs.length >= 20, `${p.name} too small: ${p.songs.length}`);
  assert(SONGS.filter(s => s.title.startsWith('Old Town Road')).length === 1, 'duplicate song');
  const localIds = new Set(PACKS.filter(p => p.region).flatMap(p => p.songs.map(s => s.id)));
  assert(PACKS[0].songs.every(s => !localIds.has(s.id)), 'local songs must stay out of Everything');
  assert(['local-BE', 'local-NL', 'local-lowlands'].every(id => PACKS.find(p => p.id === id).songs.some(s => s.tags === 'kids')) && PACKS.filter(p => p.songs.some(s => s.tags === 'kids')).length === 3, 'kids songs only in the BE/NL packs');
  const noGuilty = mixSongs(['guilty', '60s'], []);
  assert(noGuilty.length && noGuilty.every(s => !s.tags.includes('g') && (s.year < 1955 || s.year >= 1970)), 'skip packs');
  assert(PACKS[0].songs.every(s => PACKS.some(p => p.id !== 'mix' && !p.region && p.test(s))), 'every song is in a pack besides Everything');
  assert(sameTitle({ title: "(I Can't Get No) Satisfaction" }, "(I Can't Get No) Satisfaction - Mono Version"));
  assert(sameTitle({ title: 'Ça plane pour moi' }, 'Ça Plane Pour Moi') && !sameTitle({ title: 'Respect' }, 'Think'));
  assert(SONGS.every(s => s.year >= 1900 && s.year <= 2026 && s.artist && s.title), 'bad song row');
  const lang = require('./lang.js'), pages = ['host.html', 'phone.html'].map(f => fs.readFileSync(path.join(__dirname, f), 'utf8'));
  const keys = lang.langKeys(pages, [...Object.values(ROUND_INFO).flatMap(r => [r.name, r.desc]), ...Object.values(EFFECTS), ...PACKS.filter(p => !p.region).flatMap(p => [p.name, p.desc])]);
  for (const [l] of lang.LANGS.slice(1)) { const miss = keys.filter(k => !lang.T[l]?.[k]); assert(!miss.length, `${l} misses: ${miss.slice(0, 3).join(' | ')}`); }
  console.log('ok', SONGS.length, 'songs;', PACKS.map(p => `${p.id}=${p.songs.length}`).join(' '));
  // network address: the WSL adapter is listed first here, Wi-Fi must still win
  const ip = address => [{ family: 'IPv4', internal: false, address }];
  const l = lanAddresses({ 'vEthernet (WSL)': ip('172.20.16.1'), 'Wi-Fi': ip('192.168.1.27'), Tailscale: ip('100.64.0.2'), lo: [{ family: 'IPv4', internal: true, address: '127.0.0.1' }] });
  require('assert').deepStrictEqual([l[0].name, l.length, l.filter(x => x.virtual).length], ['Wi-Fi', 3, 2]);
  require('assert').strictEqual(lanAddress('vEthernet (WSL)', l), '172.20.16.1');
  // updates: version order and the release-zip reader
  assert(newerVersion('v4', 'v3') && newerVersion('v3.10', 'v3.9') && !newerVersion('v3', 'v3') && !newerVersion('v2', 'v10'), 'version compare');
  const zip = entries => { // tiny zip writer for the test: [name, content, deflate?]
    const loc = [], cen = []; let off = 0;
    for (const [name, text, deflate] of entries) {
      const raw = Buffer.from(text), data = deflate ? require('zlib').deflateRawSync(raw) : raw, n = Buffer.from(name);
      const h = Buffer.alloc(30); h.writeUInt32LE(0x04034b50, 0); h.writeUInt16LE(deflate ? 8 : 0, 8); h.writeUInt32LE(data.length, 18); h.writeUInt16LE(n.length, 26);
      const c = Buffer.alloc(46); c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(deflate ? 8 : 0, 10); c.writeUInt32LE(data.length, 20); c.writeUInt16LE(n.length, 28); c.writeUInt32LE(off, 42);
      loc.push(h, n, data); cen.push(c, n); off += 30 + n.length + data.length;
    }
    const cd = Buffer.concat(cen), e = Buffer.alloc(22); e.writeUInt32LE(0x06054b50, 0); e.writeUInt16LE(entries.length, 10); e.writeUInt32LE(cd.length, 12); e.writeUInt32LE(off, 16);
    return Buffer.concat([...loc, cd, e]);
  };
  const files = unzip(zip([['SongDrop/', ''], ['SongDrop/server.js', 'a'.repeat(500), true], ['SongDrop/mac/start.command', 'b'], ['Other/x.txt', 'c']]));
  require('assert').deepStrictEqual([...files.keys()], ['server.js', 'mac/start.command']);
  require('assert').strictEqual(files.get('server.js').toString(), 'a'.repeat(500));
  require('assert').throws(() => unzip(zip([['SongDrop/../evil.js', 'x']])), /Unsafe/);
  process.exit(0);
}

function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; } // hoisted: the --test block uses it
const pack = () => PACKS.find(p => p.id === S.settings.pack);
// Kids' sing-alongs (Dutch and Belgian packs) only play with the lobby's Kids switch on.
const kidsOk = s => S.settings.kids || !s.tags.includes('kids');
const poolSongs = () => S.settings.pack === 'mix' ? mixSongs(S.settings.skip) : pack().songs.filter(kidsOk);
const MIN_POOL = 50;
// A timeline never holds a year twice, so cards to win can't be more than the pack has years (The 80s: 10). Showdown counts songs instead.
const maxTarget = () => S.settings.mix === 'speed' ? 20 : new Set(poolSongs().map(s => s.year)).size;
const fitTarget = () => { if (S.settings.target > maxTarget()) S.settings.target = [5, 7, 10, 15, 20].filter(t => t <= maxTarget()).pop() || 5; };
// Local packs only show up when their country is the selected region.
const visiblePacks = () => PACKS.filter(p => !p.region || p.regions.includes(S.settings.region));

let S, deck = [], revealTimer, roundTimer;

// Fixes made in Settings → Song check: hidden songs and corrected years. Kept in fixes.json, so they survive song imports.
const FIXES_FILE = path.join(__dirname, 'fixes.json');
const fixes = (() => { try { return { hide: {}, year: {}, ...JSON.parse(fs.readFileSync(FIXES_FILE, 'utf8')) }; } catch { return { hide: {}, year: {} }; } })();
const songKey = s => `${s.artist} – ${s.title}`;
for (const p of PACKS) p.all = p.songs;
function applyFixes() {
  for (const p of PACKS) for (const s of p.all) { s.origYear ??= s.year; s.year = fixes.year[songKey(s)] ?? s.origYear; }
  const shown = s => !fixes.hide[songKey(s)];
  // a corrected year can move a song to another decade pack, so the year packs are worked out again
  for (const p of PACKS) p.songs = (p.region || p.custom || p.id === 'mix' ? p.all : PACKS[0].all.filter(p.test)).filter(shown);
  deck = deck.filter(shown);
}
applyFixes();
const saveFixes = () => fs.writeFileSync(FIXES_FILE, JSON.stringify(fixes, null, 1));

// ---------- Your playlist: a Deezer playlist imported as its own pack (Settings → Your playlist). Kept in custom.json.
// Playlists often point to remasters and best-ofs, so each song's year is worked out: the game's own year if the song is
// already in the game, else the earliest release MusicBrainz knows for that artist, else Deezer's album date (flagged).
const CUSTOM_FILE = path.join(__dirname, 'custom.json');
let importing = null; // { name, done, total, error, finished } while an import runs, shown in Settings
function setCustomPack(data) {
  const i = PACKS.findIndex(p => p.custom);
  if (i >= 0) PACKS.splice(i, 1);
  if (data) {
    const songs = data.songs.map((s, n) => ({ id: `c${n}`, year: s.year, artist: s.artist, title: s.title, tags: '' }));
    PACKS.push({ id: 'custom', custom: true, name: data.name, desc: `Your playlist · ${songs.length} songs`, songs, all: songs });
  }
  applyFixes();
}
try { setCustomPack(JSON.parse(fs.readFileSync(CUSTOM_FILE, 'utf8'))); } catch {}
// " - Remastered 2011", "(Live)", "(feat. X)", "- Radio Edit": not part of the song's name
const cleanTitle = t => t.replace(/\s*[-–]\s*(\d{4}\s*)?(remaster|single|radio|mono|stereo|live|edit|version|re-?recorded|from |mix).*$/i, '')
  .replace(/\s*[(\[][^)\]]*(remaster|version|edit|live|feat\.|ft\.|with |from |mono|stereo|re-?recorded|mix)[^)\]]*[)\]]/gi, '').trim();
async function getJson(url, tries = 3) {
  for (let i = 0; i < tries; i++) {
    try { const r = await fetch(url, { headers: { 'User-Agent': 'SongDrop/1.0 ( party game )' }, signal: AbortSignal.timeout(10000) }); if (r.ok) { const j = await r.json(); if (!j.error) return j; } } catch {}
    await new Promise(r => setTimeout(r, 1500 * (i + 1)));
  }
  return null;
}
// The earliest of: the song's single (MusicBrainz), its first recording (MusicBrainz), and the oldest Deezer album with it.
// Big hits have hundreds of live and best-of versions, so no single source finds the original every time.
// Tested on 14 hits: 13 right (the miss was credited to another name back then). mb is false when MusicBrainz knew nothing.
const sameArtist = (a, b) => simple(b).includes(simple(a).slice(0, 8)) || simple(a).includes(simple(b));
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function originalYear(artist, title) {
  const q = (field) => encodeURIComponent(`${field}:"${title.replace(/"/g, '')}" AND artist:"${artist.replace(/"/g, '')}"`);
  const year = d => Number(String(d || '').slice(0, 4)) || null;
  const rg = await getJson('https://musicbrainz.org/ws/2/release-group?fmt=json&limit=40&query=' + q('releasegroup')); await sleep(1100); // MusicBrainz: 1 request a second
  const rec = await getJson('https://musicbrainz.org/ws/2/recording?fmt=json&limit=40&query=' + q('recording')); await sleep(1100);
  const mb = [...(rg?.['release-groups'] || []).filter(g => g.score >= 80 && simple(g.title).startsWith(simple(title)) && g['artist-credit']?.some(c => sameArtist(artist, c.name))).map(g => year(g['first-release-date'])),
    ...(rec?.recordings || []).filter(r => r.score >= 85 && simple(r.title) === simple(title) && r['artist-credit']?.some(c => sameArtist(artist, c.name))).map(r => year(r['first-release-date']))].filter(y => y > 1900);
  const found = await getJson('https://api.deezer.com/search?limit=15&q=' + encodeURIComponent(`artist:"${artist}" track:"${title}"`));
  const dz = [];
  for (const x of (found?.data || []).filter(x => sameArtist(artist, x.artist.name) && simple(x.title_short || x.title).startsWith(simple(title))).slice(0, 10)) {
    const y = year((await getJson(`https://api.deezer.com/album/${x.album.id}`))?.release_date); if (y > 1900) dz.push(y); await sleep(60);
  }
  const all = [...mb, ...dz];
  return { year: all.length ? Math.min(...all) : null, mb: mb.length > 0 };
}
async function importPlaylist(id) {
  const meta = await getJson(`https://api.deezer.com/playlist/${id}`);
  if (!meta) { importing = { error: "Couldn't open that playlist. Is it public?", finished: true }; return broadcast(); }
  let tracks = [], next = `https://api.deezer.com/playlist/${id}/tracks?limit=100`;
  while (next && tracks.length < 300) { const pg = await getJson(next); if (!pg) break; tracks.push(...pg.data); next = pg.next; }
  tracks = tracks.filter(t => t.readable !== false && t.preview).slice(0, 300); // no clip, no song
  importing = { name: meta.title, done: 0, total: tracks.length, finished: false };
  broadcast();
  const known = new Map(PACKS.flatMap(p => p.all).map(s => [simple(s.title) + '|' + simple(s.artist), s.year]));
  const songs = [], seen = new Set(), guessed = [];
  for (const t of tracks) {
    const artist = t.artist.name, title = cleanTitle(t.title_short || t.title), k = simple(title) + '|' + simple(artist);
    if (!seen.has(k)) {
      seen.add(k);
      let year = known.get(k);
      if (!year) {
        const o = await originalYear(artist, title);
        year = o.year;
        if (year && !o.mb) guessed.push({ year, artist, title }); // only Deezer's album dates to go on
      }
      if (year) songs.push({ year, artist, title });
    }
    importing.done++; if (importing.done % 5 === 0) broadcast();
  }
  if (songs.length < 10) { importing = { error: `Only ${songs.length} usable songs in that playlist (10 needed).`, finished: true }; return broadcast(); }
  const data = { name: meta.title.slice(0, 40), url: meta.link, songs };
  fs.writeFileSync(CUSTOM_FILE, JSON.stringify(data, null, 1));
  setCustomPack(data);
  for (const s of guessed) logProblem(s, 'checkyear'); // Song check: year from the album, may be a reissue
  Object.assign(importing, { finished: true, songs: songs.length, guessed: guessed.length });
  broadcast();
}
function reset() {
  clearTimeout(revealTimer); clearTimeout(roundTimer);
  S = {
    phase: 'lobby', picking: false, paused: false, turn: 0, current: null, result: null, winner: null, team: null,
    players: S ? S.players.map(p => ({ ...p, timeline: [], points: 0, missed: 0, away: false })) : [],
    settings: S ? S.settings : { pack: 'mix', target: 10, mix: 'classic', guess: 'artist', lang: 'en', region: 'US', skip: [], add: [], kids: false },
  };
}
reset();
if (process.env.SONGDROP_RESUME) { // restarted after an update: keep the players and settings
  try { const r = JSON.parse(process.env.SONGDROP_RESUME); S = { players: r.players, settings: { ...S.settings, ...r.settings } }; } catch {}
  reset();
}

// years: skip songs from these years if the deck has another one (Classic: no year twice in the player's timeline).
function draw(years) {
  if (!deck.length) {
    const used = new Set(S.players.flatMap(p => p.timeline.map(s => s.id)));
    deck = shuffle(poolSongs().filter(s => !used.has(s.id) && s.id !== S.current?.song?.id));
  }
  const i = years ? deck.findLastIndex(s => !years.has(s.year)) : -1;
  return i >= 0 ? deck.splice(i, 1)[0] : deck.pop();
}

// Song clip sources, tried in order. Apple first; Deezer is the backup.
const SOURCES = {
  apple: async song => {
    const q = encodeURIComponent(`${song.artist} ${song.title}`);
    const r = await fetch(`https://itunes.apple.com/search?term=${q}&entity=song&limit=5&country=${S.settings.region}`, { signal: AbortSignal.timeout(6000) });
    const hit = (await r.json()).results?.find(x => x.previewUrl && sameTitle(song, x.trackName));
    return hit && { audio: hit.previewUrl, art: hit.artworkUrl100?.replace('100x100', '600x600'), link: hit.trackViewUrl };
  },
  deezer: async song => {
    const q = encodeURIComponent(`artist:"${song.artist}" track:"${song.title}"`);
    let r = await (await fetch(`https://api.deezer.com/search?q=${q}&limit=5`, { signal: AbortSignal.timeout(6000) })).json();
    if (r.error) throw new Error(r.error.message); // rate limit: not the song's fault
    if (!r.data?.some(x => x.preview)) // strict search misses "feat." credits etc.: retry loosely
      r = await (await fetch(`https://api.deezer.com/search?q=${encodeURIComponent(`${song.artist} ${song.title}`)}&limit=5`, { signal: AbortSignal.timeout(6000) })).json();
    const hit = r.data?.find(x => x.preview && sameTitle(song, x.title));
    return hit && { audio: hit.preview, art: hit.album?.cover_xl, link: hit.link };
  },
};

// Songs that caused trouble in a game, kept between games in problems.json (see Settings → Song check).
const PROBLEMS_FILE = path.join(__dirname, 'problems.json');
const problems = (() => { try { return JSON.parse(fs.readFileSync(PROBLEMS_FILE, 'utf8')); } catch { return {}; } })();
function logProblem(song, reason) {
  const p = problems[`${song.artist} – ${song.title}`] ||= { artist: song.artist, title: song.title, year: song.year, reasons: {} };
  p.reasons[reason] = (p.reasons[reason] || 0) + 1;
  p.last = new Date().toISOString();
  p.region = S.settings.region;
  fs.writeFile(PROBLEMS_FILE, JSON.stringify(problems, null, 1), () => {});
}

// Deezer clip links expire, so cached lookups are only reused for 10 minutes.
const previews = new Map();
async function lookupPreview(song, skip = []) {
  const key = `${S.settings.region}:${song.id}`;
  const cached = previews.get(key);
  if (!skip.length && cached && Date.now() - cached.at < 10 * 60e3) return cached.value;
  let value = null, down = false;
  for (const [source, find] of Object.entries(SOURCES)) {
    if (skip.includes(source)) continue;
    try { const hit = await find(song); if (hit) { value = { ...hit, source }; break; } }
    catch { down = true; /* source down or rate-limited: try the next one */ }
  }
  if (!value && !down) logProblem(song, 'noclip'); // every source answered, none has it (an outage isn't the song's fault)
  previews.set(key, { value, at: Date.now() });
  return value;
}

// Quiz answer: the film or show for soundtrack songs that have one, otherwise the artist.
const askFor = song => song.film ? 'film' : 'artist';
function artistChoices(song) {
  const ask = askFor(song);
  // Wrong answers come from the same pack, so a Dutch hit gets Dutch artists to choose from.
  const own = poolSongs().filter(s => s[ask]);
  const pool = own.length >= 8 ? own : SONGS.filter(s => s[ask]);
  const others = shuffle([...new Set(pool.map(s => s[ask]))].filter(a => a !== song[ask])).slice(0, 3);
  return shuffle([song[ask], ...others]);
}

// Showdown · Year: the real year and 3 wrong ones close to it (within 5 years, never in the future), oldest first.
// The real year plus 3 others, 2 to 4 years apart (never whole decades off); the real year can be in any of the 4 spots.
function yearChoices(song) {
  const gap = () => 2 + Math.floor(Math.random() * 3), max = new Date().getFullYear();
  for (;;) {
    const k = Math.floor(Math.random() * 4), ys = [song.year];
    for (let i = 0; i < k; i++) ys.unshift(ys[0] - gap());
    for (let i = k; i < 3; i++) ys.push(ys[ys.length - 1] + gap());
    if (ys[0] >= Math.min(1950, song.year) && ys[3] <= max) return ys;
  }
}

function newRound() {
  const round = (S.current?.round || 0) + 1;
  if (S.settings.mix === 'speed' && round > S.settings.target) return endByScore(); // all songs played
  const seq = MIXES[S.settings.mix];
  let type = S.settings.mix === 'party' ? seq[Math.floor(Math.random() * seq.length)] : seq[(round - 1) % seq.length];
  if (type === 'duo' && present().length < 2) type = 'all'; // nobody left to pair with
  if (S.players.every(p => p.away)) { S.players.forEach(p => { p.away = false; p.missed = 0; }); S.paused = true; } // nobody's there: hold the game
  if (activePlayer()?.away) nextTurn();
  const song = draw(type === 'classic' ? new Set(activePlayer()?.timeline.map(s => s.year)) : null);
  if (!song) return endByScore(); // pack ran out
  S.phase = 'playing';
  S.result = null;
  const byYear = type === 'speed' && S.settings.guess === 'year'; // Showdown: guess the artist (default) or the year
  S.current = { song, type, round, preview: undefined, answers: {}, choices: byYear ? yearChoices(song) : isQuiz(type) || type === 'duo' || type === 'speed' ? artistChoices(song) : null, ask: byYear ? 'year' : askFor(song),
    teams: type === 'duo' ? makeTeams() : null, picks: {}, started: Date.now(),
    effect: type === 'mystery' ? Object.keys(EFFECTS)[Math.floor(Math.random() * Object.keys(EFFECTS).length)] : null };
  const c = S.current;
  // Showdown: the choices and the 10 s clock start together when the TV reports the music is playing.
  // Backups: 4 s after the clip was found (TV muted, autoplay blocked, no clip), or 12 s if the lookup hangs.
  const openSoon = ms => setTimeout(() => { if (!c.open) { openQuestion(c); broadcast(); } }, ms);
  if (type === 'speed') openSoon(12000);
  else if (S.paused) c.left = ROUND_MS; else startRoundTimer();
  lookupPreview(song).then(p => { if (S.current === c) { c.preview = p; if (type === 'speed') openSoon(4000); broadcast(); } });
  deck.length && lookupPreview(deck[deck.length - 1]); // warm the next one
  broadcast();
}

// Duo: new random pairs every Duo round. The first of each pair places the year, the other names the artist.
// Duo only starts with an even number of players. If it turns odd mid-game, the player left over plays solo (does both jobs),
// and if a partner goes away the other one takes over their job. Placements go in answers, artist picks in picks.
const TEAM_NAMES = ['Vinyl Vandals', 'Bass Buddies', 'Chorus Crew', 'Needle Drop', 'Encore', 'B-Sides', 'Mixtape', 'Golden Oldies',
  'Beat Squad', 'Hit Parade', 'Disco Duo', 'Air Guitars', 'Rewind', 'Loud & Proud', 'Fresh Pressing', 'Backstage Pass'];
function makeTeams() {
  const ps = shuffle(present().map(p => p.id)), names = shuffle(TEAM_NAMES.slice()), teams = [];
  for (let i = 0; i + 1 < ps.length; i += 2) teams.push({ placer: ps[i], guessers: [ps[i + 1]], name: names.pop() });
  if (ps.length % 2) teams.push({ placer: ps[ps.length - 1], guessers: [ps[ps.length - 1]], name: names.pop() });
  return teams;
}
const isHere = id => S.players.some(p => p.id === id && !p.away);
const teamOf = pid => S.current.teams?.find(t => t.placer === pid || t.guessers.includes(pid));
const canPlace = (t, pid) => t.placer === pid || !isHere(t.placer);
const canPick = (t, pid) => t.guessers.includes(pid) || !t.guessers.some(isHere);
const membersOf = t => [...new Set([t.placer, ...t.guessers])];
// A team is done when it has a placement and a pick, or nobody's there to give the missing one.
const teamDone = t => { const { answers, picks } = S.current, ms = membersOf(t), here = ms.filter(isHere);
  return !here.length || (ms.some(id => id in answers) || !here.some(id => canPlace(t, id))) && (ms.some(id => id in picks) || !here.some(id => canPick(t, id))); };
// Who the round waits for: the Duo players, or everyone who's not away.
const expected = () => S.current.type === 'duo'
  ? S.current.teams.flatMap(membersOf).map(id => S.players.find(p => p.id === id)).filter(p => p && !p.away)
  : present();
const addCard = (p, song) => p.timeline.splice(sortedPos(p.timeline, song.year), 0, song);

function openQuestion(c) {
  if (S.current !== c || c.type !== 'speed' || c.open || S.phase !== 'playing') return;
  c.open = true;
  if (S.paused) c.left = SPEED_MS; else startRoundTimer(SPEED_MS);
}

// The player with the most cards (Showdown: points), or null when the top is shared (a tie).
const scoreOf = p => S.settings.mix === 'speed' ? p.points || 0 : p.timeline.length;
function soleLeader(ps) {
  const top = Math.max(...ps.map(scoreOf));
  const leaders = ps.filter(p => scoreOf(p) === top);
  return leaders.length === 1 ? leaders[0].id : null;
}
function endByScore() { gameOver(S.players); }
// Duo: when the tied leaders are exactly one pair from the last round, they win together (S.team) instead of a tie.
function gameOver(ps) {
  S.phase = 'over';
  S.winner = soleLeader(ps);
  S.team = null;
  if (S.winner || S.current?.type !== 'duo') return;
  const top = Math.max(...ps.map(scoreOf)), leaders = ps.filter(p => scoreOf(p) === top).map(p => p.id);
  const t = S.current.teams?.find(t => leaders.every(id => membersOf(t).includes(id)));
  if (t) S.team = { name: t.name, ids: leaders };
}

// Round timer: when time runs out the round resolves without the players who didn't answer.
// A player who lets AWAY_AFTER rounds in a row run out is away: skipped and not waited for until they act again.
const ROUND_MS = (Number(process.env.ROUND_SECS) || 60) * 1e3, AWAY_AFTER = 2; // ROUND_SECS is for tests
const present = () => S.players.filter(p => !p.away);
function startRoundTimer(ms = ROUND_MS) {
  clearTimeout(roundTimer);
  S.current.deadline = Date.now() + ms;
  if (S.current.type === 'speed') S.current.started = S.current.deadline - SPEED_MS; // a pause doesn't count as answer time
  roundTimer = setTimeout(() => { timeUp(); broadcast(); }, ms);
}
function timeUp() {
  if (S.phase !== 'playing' || S.paused) return;
  const c = S.current;
  const late = c.type === 'classic' ? [activePlayer()] : expected().filter(p => !(p.id in c.answers) && !(p.id in (c.picks || {})));
  for (const p of late) { p.missed = (p.missed || 0) + 1; if (p.missed >= AWAY_AFTER) p.away = true; }
  if (c.type === 'classic') { S.result = { type: 'classic', pid: activePlayer().id, pos: null, ok: false, timeUp: true }; return finishRound(); }
  maybeResolve(true);
}
function here(pid) { const p = S.players.find(x => x.id === pid); if (p) { p.missed = 0; p.away = false; } }
function nextTurn() {
  for (let i = 0; i < S.players.length; i++) { S.turn = (S.turn + 1) % S.players.length; if (!S.players[S.turn].away) return; }
}

function activePlayer() { return S.players[S.turn % Math.max(S.players.length, 1)]; }

function finishRound() {
  const reached = S.players.filter(p => p.timeline.length >= S.settings.target);
  if (reached.length) return gameOver(reached);
  S.phase = 'reveal';
  startRevealTimer();
}
const REVEAL_MS = 5000; // answer on screen this long, then the next song (the host can press Next sooner)
function startRevealTimer() {
  clearTimeout(revealTimer);
  revealTimer = setTimeout(() => { actions.next(); broadcast(); }, REVEAL_MS);
}
const inGame = () => S.phase === 'playing' || S.phase === 'reveal';
function notPaused() { if (S.paused) throw 'Game is paused'; }

// Resolve "everyone" rounds once every player has answered.
function maybeResolve(timeUp) {
  const { type, answers, song } = S.current;
  const everyone = timeUp || (type === 'duo' ? S.current.teams.every(teamDone) : expected().every(p => p.id in answers));
  if (type === 'all' && everyone) {
    const per = {};
    for (const p of S.players) {
      const ok = p.id in answers && isCorrect(p.timeline, answers[p.id], song.year);
      if (ok) p.timeline.splice(answers[p.id], 0, song);
      per[p.id] = { pos: answers[p.id], ok };
    }
    S.result = { type, per };
    finishRound();
  }
  // Showdown: each player's points depend only on their own answer time, not on who answered first.
  if (type === 'speed' && S.current.open && everyone) {
    const c = S.current, correct = c.choices.indexOf(song[c.ask]), per = {};
    for (const p of S.players) {
      if (!(p.id in answers)) { per[p.id] = { choice: null, ok: false, ms: null, pts: 0 }; continue; }
      const ms = c.at[p.id] - c.started, ok = answers[p.id] === correct, late = c.at[p.id] >= c.deadline;
      const pts = ok && !late ? speedPoints(ms) : 0;
      p.points = (p.points || 0) + pts;
      per[p.id] = { choice: answers[p.id], ok, ms, pts, late };
    }
    S.result = { type, correct, per, answers };
    finishRound();
  }
  // Duo: placer right = the song card for both; artist right = a bonus card (the next song) for both.
  if (type === 'duo' && everyone) {
    const correct = S.current.choices.indexOf(song[S.current.ask]);
    const teams = S.current.teams.map(t => {
      const members = membersOf(t).map(id => S.players.find(p => p.id === id)).filter(Boolean);
      const placed = members.some(p => p.id in answers && isCorrect(p.timeline, answers[p.id], song.year));
      const named = members.some(p => S.current.picks[p.id] === correct);
      if (placed) members.forEach(p => addCard(p, song));
      const bonus = named ? draw() || null : null;
      if (bonus) members.forEach(p => addCard(p, bonus));
      return { ...t, placed, named, bonus };
    });
    S.result = { type, teams, correct, answers, picks: S.current.picks };
    finishRound();
  }
  if (isQuiz(type) && (everyone || S.result)) {
    S.result ||= { type, pid: null };
    S.result.correct = S.current.choices.indexOf(song[S.current.ask]);
    S.result.answers = answers;
    finishRound();
  }
}

const actions = {
  join({ name, pid }) {
    const existing = S.players.find(p => p.id === pid);
    if (existing) { here(pid); return { pid: existing.id }; }
    name = String(name || '').trim().slice(0, 16);
    if (!name) throw 'Enter a name';
    if (S.players.length >= MAX_PLAYERS) throw `Game is full (${MAX_PLAYERS} players)`;
    const used = new Set(S.players.map(p => p.color));
    const p = { id: crypto.randomUUID(), name, color: COLORS.find(c => !used.has(c)), timeline: [], missed: 0, away: false };
    if (S.phase !== 'lobby') p.timeline = [draw()].filter(Boolean);
    S.players.push(p);
    return { pid: p.id };
  },
  leave({ pid }) {
    const i = S.players.findIndex(p => p.id === pid);
    if (i < 0) return;
    const wasActive = activePlayer()?.id === pid;
    S.players.splice(i, 1);
    if (!S.players.length) return reset();
    if (i < S.turn) S.turn--;
    S.turn %= S.players.length;
    if (S.phase !== 'playing') return;
    if (S.current.type === 'classic') { if (wasActive) newRound(); } else maybeResolve();
  },
  settings({ pack: p, target, mix, skip, kids, local, all, guess }) {
    if (S.phase !== 'lobby') throw 'Change settings in the lobby';
    if (kids !== undefined) S.settings.kids = !!kids;
    if (p !== undefined) { if (!visiblePacks().some(x => x.id === p)) throw 'Unknown pack'; S.settings.pack = p; if (p !== 'mix') S.picking = false; }
    if (mix !== undefined) { if (!MIXES[mix]) throw 'Unknown mix'; S.settings.mix = mix; }
    if (guess !== undefined) { if (!['artist', 'year'].includes(guess)) throw 'Unknown guess'; S.settings.guess = guess; }
    if (target !== undefined) { if (![5, 7, 10, 15, 20].includes(target)) throw 'Bad target'; if (target > maxTarget()) throw `This pack only has ${maxTarget()} different years`; S.settings.target = target; }
    if (skip !== undefined) { // toggle one pack in or out of Everything
      if (!PACKS.some(x => x.id === skip && x.test && x.id !== 'mix' && !x.region)) throw 'Unknown pack';
      S.settings.skip = S.settings.skip.includes(skip) ? S.settings.skip.filter(id => id !== skip) : [...S.settings.skip, skip];
    }
    // Pick 'n' Mix "All packs" switch: every international pack in or out at once (local packs keep their own switch).
    // All out is allowed so you can then switch on just the ones you want; Start waits until there are enough songs.
    if (all !== undefined) S.settings.skip = all ? [] : PACKS.filter(x => x.test && x.id !== 'mix' && !x.region && !x.custom).map(x => x.id);
    if (local !== undefined) { // this region's local packs: off by default, switched on per game
      if (!visiblePacks().some(x => x.id === local && x.region)) throw 'Unknown pack';
      const add = S.settings.add || [];
      S.settings.add = add.includes(local) ? add.filter(id => id !== local) : [...add, local];
    }
    if (poolSongs().length >= MIN_POOL) fitTarget(); // an almost empty pick (all packs off) mustn't shrink the target
  },
  // Allowed any time: the next song is looked up in the new country's store.
  region({ region }) {
    if (!REGIONS.includes(region)) throw 'Unknown region';
    S.settings.region = region;
    S.settings.add = (S.settings.add || []).filter(id => visiblePacks().some(p => p.id === id)); // another country's local packs drop out
    if (S.phase === 'lobby' && !visiblePacks().some(p => p.id === S.settings.pack)) { S.settings.pack = 'mix'; fitTarget(); }
  },
  // Interface language (lang.js). Allowed any time; every phone follows the TV.
  lang({ lang }) { if (!LANG_IDS.includes(lang)) throw 'Unknown language'; S.settings.lang = lang; },
  unpick() { S.picking = false; },
  start() {
    if (S.phase !== 'lobby') return;
    if (!S.players.length) throw 'Need at least one player';
    if (S.settings.mix === 'duo' && (S.players.length < 2 || S.players.length % 2)) throw 'Duo needs an even number of players';
    if (S.settings.pack === 'mix' && !S.picking) { S.picking = true; return; } // Everything: choose the packs first, then Start again
    if (poolSongs().length < MIN_POOL) throw `Switch on more packs: at least ${MIN_POOL} songs`;
    S.picking = false;
    S.current = null;
    deck = shuffle(poolSongs());
    S.players.forEach(p => { p.timeline = [draw()]; p.points = 0; });
    S.turn = Math.floor(Math.random() * S.players.length);
    newRound();
  },
  place({ pid, pos }) {
    notPaused();
    if (S.phase !== 'playing' || isQuiz(S.current.type) || S.current.type === 'speed') throw 'Not a placing round';
    if (S.current.type === 'duo') { const t = teamOf(pid); if (!t || !canPlace(t, pid)) throw 'Your partner places this one'; if (membersOf(t).some(id => id in S.current.answers)) throw 'Already placed'; }
    const p = S.players.find(x => x.id === pid);
    if (!p) throw 'Not in game';
    pos = Number(pos);
    if (!Number.isInteger(pos) || pos < 0 || pos > p.timeline.length) throw 'Invalid position';
    const song = S.current.song;
    if (S.current.type === 'all' || S.current.type === 'duo') {
      if (pid in S.current.answers) throw 'Already locked in';
      here(pid);
      S.current.answers[pid] = pos;
      return maybeResolve();
    }
    if (activePlayer()?.id !== pid) throw 'Not your turn';
    here(pid);
    const ok = isCorrect(p.timeline, pos, song.year);
    if (ok) p.timeline.splice(pos, 0, song);
    S.result = { type: 'classic', pid, pos, ok };
    finishRound();
  },
  answer({ pid, choice }) {
    const now = Date.now(); // receipt time, before any other work
    notPaused();
    if (S.phase === 'reveal' && S.current?.type === 'speed') throw "Time's up!";
    if (S.phase === 'playing' && S.current.type === 'speed') {
      const c = S.current;
      if (!c.open) throw 'Get ready…';
      if (!S.players.some(x => x.id === pid)) throw 'Not in game';
      if (pid in c.answers) throw 'Already answered'; // one answer each; a reconnect can't change or repeat it
      choice = Number(choice);
      if (!Number.isInteger(choice) || choice < 0 || choice > 3) throw 'Invalid choice';
      here(pid);
      c.answers[pid] = choice;
      (c.at ||= {})[pid] = now;
      return maybeResolve();
    }
    const duo = S.current?.type === 'duo';
    if (S.phase !== 'playing' || !(isQuiz(S.current.type) || duo)) throw 'Not a quiz round';
    if (duo) { const t = teamOf(pid); if (!t || !canPick(t, pid)) throw 'Your partner names the artist'; if (membersOf(t).some(id => id in S.current.picks)) throw 'Already answered'; }
    const p = S.players.find(x => x.id === pid);
    if (!p) throw 'Not in game';
    if (!duo && pid in S.current.answers) throw 'Already answered';
    choice = Number(choice);
    if (!Number.isInteger(choice) || choice < 0 || choice > 3) throw 'Invalid choice';
    here(pid);
    (duo ? S.current.picks : S.current.answers)[pid] = choice;
    const song = S.current.song;
    if (!duo && S.current.choices[choice] === song[S.current.ask]) {
      p.timeline.splice(sortedPos(p.timeline, song.year), 0, song);
      S.result = { type: S.current.type, pid };
    }
    maybeResolve();
  },
  next() {
    if (S.phase !== 'reveal' || S.paused) return;
    clearTimeout(revealTimer);
    nextTurn();
    newRound();
  },
  skip() {
    if (!inGame()) return;
    S.paused = false; clearTimeout(revealTimer);
    // a skipped turn passes to the next player, so an absent player can't hold up the game
    if (S.phase === 'reveal' || S.current?.type === 'classic') nextTurn();
    if (S.phase === 'playing' && S.current?.type === 'speed') S.current.round--; // a skipped question isn't one of the songs played
    newRound();
  },
  pause({ paused }) {
    if (!inGame()) return;
    if (S.paused === !!paused) return;
    S.paused = !!paused;
    const c = S.current;
    const speed = c.type === 'speed';
    if (S.paused) { clearTimeout(revealTimer); clearTimeout(roundTimer); if (S.phase === 'playing' && c.deadline && !(speed && !c.open)) c.left = speed ? Math.max(0, c.deadline - Date.now()) : Math.max(5e3, c.deadline - Date.now()); }
    else if (S.phase === 'reveal') startRevealTimer();
    else if (speed && !c.open) return; // the clock starts when the question opens
    else startRoundTimer(c.left ?? (speed ? SPEED_MS : ROUND_MS));
  },
  // The TV couldn't play the clip: try the next source for the same song.
  badPreview({ round }) {
    const c = S.current;
    if (!c || c.round !== round || !c.preview) return;
    c.tried = [...(c.tried || []), c.preview.source];
    c.preview = undefined;
    lookupPreview(c.song, c.tried).then(p => { if (S.current === c) { c.preview = p; broadcast(); } });
  },
  // shortcut: any client could ask this to cheat; fine for a party game, add a host token if that matters.
  songQuery({ round }) {
    if (!inGame() || S.current.round !== round) throw 'Wrong round';
    return { artist: S.current.song.artist, title: S.current.song.title };
  },
  // Settings → Your playlist. shortcut: any phone could call these too; fine for a party game, add a host token if that matters.
  playlist({ url }) {
    if (S.phase !== 'lobby') throw 'Import a playlist in the lobby';
    if (importing && !importing.finished) throw 'An import is already running';
    const u = String(url || '').trim(), share = /^https:\/\/(link\.deezer\.com|deezer\.page\.link)\//.test(u);
    if (!share && !/deezer\.com\/(?:[a-z]{2}\/)?playlist\/\d+/.test(u)) throw 'Paste a Deezer playlist link, like https://www.deezer.com/playlist/1234567';
    importing = { name: 'Opening playlist…', done: 0, total: 0, finished: false };
    (async () => {
      const full = share ? (await fetch(u, { signal: AbortSignal.timeout(8000) }).catch(() => null))?.url || '' : u; // share links redirect to the playlist
      const id = (full.match(/deezer\.com\/(?:[a-z]{2}\/)?playlist\/(\d+)/) || [])[1];
      if (!id) throw new Error("that link isn't a Deezer playlist");
      await importPlaylist(id);
    })().catch(e => { importing = { error: 'Import failed: ' + e.message, finished: true }; broadcast(); });
  },
  removePlaylist() {
    if (S.phase !== 'lobby') throw 'Remove it in the lobby';
    fs.rmSync(CUSTOM_FILE, { force: true });
    setCustomPack(null);
    if (S.settings.pack === 'custom') S.settings.pack = 'mix';
    importing = null;
  },
  // The TV started the music: open the Showdown question now.
  playing({ round }) { if (S.current?.round === round) openQuestion(S.current); },
  // An away player's phone says they're back, so they get turns again.
  back({ pid }) { here(pid); },
  end() { if (!inGame()) return; clearTimeout(revealTimer); clearTimeout(roundTimer); S.paused = false; endByScore(); },
  restart() { reset(); },
  // TV main menu ⏻ Exit. shortcut: any phone could call this too; fine for a party game, add a host token if that matters.
  quit() { setTimeout(() => process.exit(0), 300); },
  update() {
    if (S.phase !== 'lobby') throw 'Change settings in the lobby';
    if (!release || release.busy) throw 'No update available';
    Object.assign(release, { busy: true, error: null });
    installUpdate().catch(e => { Object.assign(release, { busy: false, error: e.message || String(e) }); broadcast(); });
  },
  hold() { if (S.phase === 'reveal') clearTimeout(revealTimer); }, // TV's "Something wrong?" is open: wait for Next
  // Song check (TV Settings). shortcut: any phone could call these too; fine for a party game, add a host token if that matters.
  checkStart({ pack: id }) {
    const p = PACKS.find(x => x.id === id);
    if (!p) throw 'Unknown pack';
    if (check && !check.finished) throw 'A check is already running';
    runCheck(p);
  },
  checkStop() { check = null; },
  // "Something wrong?" on the reveal screen. 'remove' hides the song for good (undo in Song check).
  report({ round, reason }) {
    const c = S.current;
    if (!c || c.round !== round) throw 'Wrong round';
    if (!['wrongyear', 'wrongsong', 'nosound', 'remove'].includes(reason)) throw 'Unknown reason';
    // While the song plays only "no sound" (the others would give the answer away): note it and try the next clip source.
    if (S.phase === 'playing' && reason === 'nosound') { logProblem(c.song, reason); return actions.badPreview({ round }); }
    if (S.phase !== 'reveal') throw 'Only while the song is revealed';
    if (reason !== 'remove') return logProblem(c.song, reason);
    fixes.hide[songKey(c.song)] = { artist: c.song.artist, title: c.song.title, at: new Date().toISOString(), why: 'Removed during a game' };
    saveFixes(); applyFixes();
  },
  problemsList() {
    const inGame = new Set(PACKS.flatMap(p => p.all.map(songKey)));
    return { problems: Object.entries(problems).filter(([k]) => inGame.has(k) && !fixes.hide[k]).map(([key, p]) => ({ key, ...p, year: fixes.year[key] ?? p.year }))
      .sort((a, b) => b.last.localeCompare(a.last)), hidden: Object.entries(fixes.hide).map(([key, h]) => ({ key, ...h })) };
  },
  fixSong({ key, act, year }) {
    const song = PACKS.flatMap(p => p.all).find(s => songKey(s) === key);
    if (!song) throw 'Unknown song';
    if (act === 'hide') fixes.hide[key] = { artist: song.artist, title: song.title, at: new Date().toISOString() };
    else if (act === 'unhide') delete fixes.hide[key];
    else if (act === 'year') { year = Number(year); if (!Number.isInteger(year) || year < 1900 || year > 2026) throw 'Enter a year from 1900 to 2026'; fixes.year[key] = year; }
    else if (act !== 'ignore') throw 'Unknown fix';
    delete problems[key]; fs.writeFile(PROBLEMS_FILE, JSON.stringify(problems, null, 1), () => {});
    if (act !== 'ignore') { saveFixes(); applyFixes(); }
  },
};

// What clients may see: hide the mystery song while it's being guessed.
// Song check: tests every clip of one pack in the background (Deezer first: Apple allows only ~20 searches a minute).
let check = null;
async function runCheck(p) {
  const list = p.songs.slice(), me = check = { pack: p.id, name: p.name, done: 0, total: list.length, bad: 0, finished: false };
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const one = async s => { for (const src of ['deezer', 'apple']) { try { if (await SOURCES[src](s)) return 'ok'; } catch { return 'down'; } } return 'none'; };
  let i = 0;
  await Promise.all([0, 1].map(async () => { while (i < list.length && check === me) {
    const s = list[i++];
    if (await one(s) === 'none') { me.bad++; logProblem(s, 'noclip'); }
    me.done++; if (me.done % 10 === 0) broadcast();
    await sleep(300);
  } }));
  if (check === me) { me.finished = true; broadcast(); }
}

// Semicolons and a BOM so Excel (Dutch/Belgian settings) opens it in columns with accents intact.
function songsCsv() {
  const cell = v => /[;"\n]/.test(v = String(v)) ? `"${v.replace(/"/g, '""')}"` : v;
  const themed = PACKS.filter(p => p.id !== 'mix' && !p.region && !p.custom);
  const rows = PACKS[0].all.map(s => [s.year, s.artist, s.title, themed.filter(p => p.test(s)).map(p => p.name).join(', '), '', fixes.hide[songKey(s)] ? 'yes' : ''])
    // one row per local song (Lage Landen shares its songs with Dutch and Belgian Hits, so it's named in their rows)
    .concat(PACKS.filter(p => p.region && p.regions.length === 1).flatMap(p => p.all.map(s => [s.year, s.artist, s.title,
      PACKS.filter(q => q.region && q.all.includes(s)).map(q => q.name).join(', '), p.region, fixes.hide[songKey(s)] ? 'yes' : ''])))
    .sort((a, b) => a[0] - b[0] || a[1].localeCompare(b[1]));
  return '﻿' + [['Year', 'Artist', 'Title', 'Packs', 'Local (country)', 'Hidden'], ...rows].map(r => r.map(cell).join(';')).join('\r\n');
}

function view() {
  const v = { ...S, active: activePlayer()?.id || null, packs: visiblePacks().map(({ id, name, desc, songs, region, regions, custom }) => ({ id, name, desc, region, regions, custom, count: id === 'mix' ? mixSongs(S.settings.skip).length : songs.filter(kidsOk).length, kids: songs.filter(s => s.tags.includes('kids')).length })), rounds: ROUND_INFO, effects: EFFECTS, regions: REGIONS };
  if (S.current) {
    const { song, ...rest } = S.current;
    // While playing: no song, no answers, no answer times. Showdown choices only once the question is open.
    v.current = S.phase === 'playing' ? { ...rest, answered: Object.keys(rest.answers), picked: Object.keys(rest.picks || {}), answers: undefined, picks: undefined, at: undefined,
      choices: rest.type === 'speed' && !rest.open ? null : rest.choices, left: S.paused ? rest.left ?? null : rest.deadline ? rest.deadline - Date.now() : null } : S.current;
  }
  v.check = check;
  v.importing = importing;
  v.maxTarget = maxTarget();
  v.version = VERSION;
  v.release = release;
  return v;
}

// ---------- Updates. The TV shows when GitHub has a newer release; Update downloads its SongDrop.zip over these files
// (fixes.json, custom.json and problems.json aren't in the zip, so they stay) and restarts SongDrop with the same players.
const VERSION = 'v4', REPO = 'Tavrin09/SongDrop'; // VERSION must match the GitHub release tag: bump both for each release
let release = null; // { tag, url, page, busy, error } once a newer release is found
function newerVersion(a, b) { // 'v3.10' > 'v3.9'
  const n = v => String(v).replace(/^v/i, '').split('.').map(x => parseInt(x) || 0), x = n(a), y = n(b);
  for (let i = 0; i < Math.max(x.length, y.length); i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0);
  return false;
}
async function checkRelease() {
  try {
    const r = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`, { headers: { 'user-agent': 'SongDrop', accept: 'application/vnd.github+json' } });
    if (!r.ok) return;
    const j = await r.json(), zip = (j.assets || []).find(a => a.name === 'SongDrop.zip');
    if (zip && newerVersion(j.tag_name, VERSION) && !release?.busy) { release = { tag: j.tag_name, url: zip.browser_download_url, page: j.html_url }; broadcast(); }
  } catch {} // offline: the next check tries again
}
// Reads the release zip (stored or deflated files under SongDrop/) into a Map of relative path -> Buffer.
function unzip(buf) {
  const out = new Map(), e = buf.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
  if (e < 0) throw new Error('Not a zip file');
  for (let n = buf.readUInt16LE(e + 10), p = buf.readUInt32LE(e + 16); n--;) {
    if (buf.readUInt32LE(p) !== 0x02014b50) throw new Error('Damaged zip file');
    const method = buf.readUInt16LE(p + 10), size = buf.readUInt32LE(p + 20), len = buf.readUInt16LE(p + 28), local = buf.readUInt32LE(p + 42);
    const name = buf.toString('utf8', p + 46, p + 46 + len);
    p += 46 + len + buf.readUInt16LE(p + 30) + buf.readUInt16LE(p + 32);
    if (name.endsWith('/') || !name.startsWith('SongDrop/')) continue; // folders, and anything outside the SongDrop folder
    const rel = name.slice(9);
    if (rel.split('/').some(s => s === '' || s === '.' || s === '..') || /[\\:]/.test(rel)) throw new Error('Unsafe path in zip: ' + name);
    const start = local + 30 + buf.readUInt16LE(local + 26) + buf.readUInt16LE(local + 28), raw = buf.subarray(start, start + size);
    if (method !== 0 && method !== 8) throw new Error('Unsupported zip file');
    out.set(rel, method === 8 ? require('zlib').inflateRawSync(raw) : raw);
  }
  return out;
}
async function installUpdate() {
  const r = await fetch(release.url, { headers: { 'user-agent': 'SongDrop' } }); // GitHub redirects to its download server
  if (!r.ok) throw new Error(`Download failed (${r.status})`);
  const files = unzip(Buffer.from(await r.arrayBuffer()));
  if (!files.has('server.js') || !files.has('host.html')) throw new Error('That download is not a SongDrop zip');
  for (const [rel, data] of files) { // the whole zip is read and checked before the first file is written
    const f = path.join(__dirname, rel);
    fs.mkdirSync(path.dirname(f), { recursive: true });
    fs.writeFileSync(f, data);
    if (/\.(sh|command)$/.test(rel)) fs.chmodSync(f, 0o755);
  }
  console.log(`  Updated to ${release.tag}. Restarting...`);
  // This process keeps watching the TV window; the new version runs as its child on the same port.
  const env = { ...process.env, PORT: String(PORT), SONGDROP_RESUME: JSON.stringify({ players: S.players, settings: S.settings }) };
  httpServer.close(() => require('child_process').spawn(process.execPath, [path.join(__dirname, 'server.js')], { stdio: 'inherit', env }).on('exit', code => process.exit(code ?? 0)));
  httpServer.closeAllConnections();
}

const clients = new Set();
function broadcast() {
  const msg = `data: ${JSON.stringify(view())}\n\n`;
  for (const res of clients) res.write(msg);
}

// Phones join on this PC's network address. Real Wi-Fi/Ethernet first: VPN, Hyper-V/WSL, VirtualBox, VMware and Docker
// adapters come last, because phones can't reach those. The TV can pick another one in Settings → Network.
function lanAddresses(ifaces = os.networkInterfaces()) {
  const VIRTUAL = /virtual|vethernet|hyper-v|wsl|vmware|vmnet|vbox|docker|virbr|veth|br-|bridge|loopback|tailscale|zerotier|hamachi|vpn|tap-|tun|wireguard|npcap|bluetooth/i;
  const out = [];
  for (const [name, list] of Object.entries(ifaces))
    for (const a of list) if (a.family === 'IPv4' && !a.internal && !a.address.startsWith('169.254.')) out.push({ name, address: a.address, virtual: VIRTUAL.test(name) });
  const rank = x => (x.virtual ? 10 : 0) + (/^192\.168\./.test(x.address) ? 0 : /^10\./.test(x.address) ? 1 : /^172\.(1[6-9]|2\d|3[01])\./.test(x.address) ? 2 : 3);
  return out.sort((a, b) => rank(a) - rank(b));
}
function lanAddress(choice, list = lanAddresses()) { return (list.find(x => x.name === choice) || list[0])?.address || 'localhost'; }

const pages = { '/': 'host.html', '/play': 'phone.html', '/qrcode.js': 'qrcode.js', '/lang.js': 'lang.js', '/menu.mp3': 'menu.mp3' }; // qrcode.js: MIT QR library (Kazuhiko Arase)
const httpServer = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname === '/songs.csv') { // every song and its packs, for Excel (Song check → Download)
    res.writeHead(200, { 'content-type': 'text/csv; charset=utf-8', 'content-disposition': 'attachment; filename="songdrop-songs.csv"' });
    return res.end(songsCsv());
  }
  if (pages[url.pathname]) {
    const file = pages[url.pathname];
    if (file.endsWith('.mp3')) { // menu music: cacheable, and the length lets the browser loop it
      res.writeHead(200, { 'content-type': 'audio/mpeg', 'content-length': fs.statSync(path.join(__dirname, file)).size, 'cache-control': 'max-age=3600' });
      return fs.createReadStream(path.join(__dirname, file)).pipe(res);
    }
    const type = file.endsWith('.js') ? 'text/javascript' : 'text/html';
    res.writeHead(200, { 'content-type': `${type}; charset=utf-8`, 'cache-control': 'no-store' });
    return fs.createReadStream(path.join(__dirname, pages[url.pathname])).pipe(res);
  }
  if (url.pathname === '/info') {
    res.writeHead(200, { 'content-type': 'application/json' });
    const lans = lanAddresses(), address = lanAddress(url.searchParams.get('lan'), lans);
    return res.end(JSON.stringify({ joinUrl: `http://${address}:${PORT}/play`, lans, lan: lans.find(x => x.address === address)?.name || '' }));
  }
  if (url.pathname === '/events') {
    res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-store', connection: 'keep-alive' });
    res.write(`data: ${JSON.stringify(view())}\n\n`);
    clients.add(res);
    const ping = setInterval(() => res.write(': ping\n\n'), 15000);
    req.on('close', () => { clients.delete(res); clearInterval(ping); });
    return;
  }
  if (url.pathname === '/api' && req.method === 'POST') {
    let body = '';
    req.on('data', c => { body += c; if (body.length > 4096) req.destroy(); });
    req.on('end', () => {
      let out, status = 200;
      try {
        const msg = JSON.parse(body);
        const fn = Object.hasOwn(actions, msg.action) ? actions[msg.action] : null;
        if (!fn) throw 'Unknown action';
        out = fn(msg) || {};
      } catch (e) { status = 400; out = { error: typeof e === 'string' ? e : 'Bad request' }; }
      res.writeHead(status, { 'content-type': 'application/json' });
      res.end(JSON.stringify(out));
      broadcast();
    });
    return;
  }
  res.writeHead(404); res.end();
}).on('error', function (e) {
  // Port taken (another app, or SongDrop already open): try the next one, up to 10 ports on.
  if (e.code === 'EADDRINUSE' && PORT < FIRST_PORT + 10) { console.log(`  Port ${PORT} is in use, trying ${PORT + 1}...`); return this.listen(++PORT); }
  console.error(e.code === 'EADDRINUSE' ? `\n  Ports ${FIRST_PORT} to ${PORT} are all in use. Close another SongDrop window and try again.\n` : e);
  process.exit(1);
}).listen(PORT, () => {
  const tv = `http://127.0.0.1:${PORT}`;
  console.log(`\n  SONGDROP is live\n  TV:     ${tv}\n  Phones: http://${lanAddress()}:${PORT}/play\n`);
  if (process.argv.includes('--open')) openTv(tv);
  // update check once the TV has loaded (its first fetch() costs startup time), then every 6 hours; GitHub allows 60 an hour
  setTimeout(checkRelease, 20000).unref(); setInterval(checkRelease, 6 * 3600e3).unref();
});

// start.bat / linux/start.sh / mac/start.command: open the TV page in its own full-screen Edge, Chrome or Chromium window (app mode, own profile,
// music allowed to start without a click); closing that window stops SongDrop. Without one of those: the default browser.
function tvBrowser() { // -> { cmd, pre: args before the browser's own, profile } or null
  if (process.platform === 'win32') {
    const pf = [process.env['ProgramFiles(x86)'], process.env.ProgramFiles, process.env.LOCALAPPDATA].filter(Boolean);
    const cmd = pf.flatMap(d => [path.join(d, 'Microsoft/Edge/Application/msedge.exe'), path.join(d, 'Google/Chrome/Application/chrome.exe')]).find(f => fs.existsSync(f));
    return cmd && { cmd, pre: [], profile: path.join(process.env.LOCALAPPDATA || os.tmpdir(), 'SongDrop', 'browser') };
  }
  if (process.platform === 'darwin') {
    const cmd = ['Google Chrome', 'Microsoft Edge', 'Chromium', 'Brave Browser'].flatMap(n => ['/Applications', path.join(os.homedir(), 'Applications')]
      .map(d => path.join(d, `${n}.app/Contents/MacOS/${n}`))).find(f => fs.existsSync(f));
    return cmd && { cmd, pre: [], profile: path.join(os.homedir(), 'Library/Application Support/SongDrop/browser') };
  }
  if (process.platform !== 'linux') return null;
  const home = os.homedir(), data = process.env.XDG_DATA_HOME || path.join(home, '.local/share');
  const bin = ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'microsoft-edge', 'microsoft-edge-stable', 'brave-browser']
    .flatMap(b => (process.env.PATH || '').split(':').map(d => path.join(d, b))).find(f => fs.existsSync(f));
  if (bin) return { cmd: bin, pre: [], profile: path.join(data, 'SongDrop', 'browser') };
  // Flatpak browsers (Bazzite, Steam Deck): the profile must sit in the app's own folder, the sandbox can't reach ours
  const id = ['com.google.Chrome', 'org.chromium.Chromium', 'com.microsoft.Edge', 'com.brave.Browser']
    .find(a => ['/var/lib/flatpak/app', path.join(data, 'flatpak/app')].some(d => fs.existsSync(path.join(d, a))));
  return id && { cmd: 'flatpak', pre: ['run', id], profile: path.join(home, '.var/app', id, 'data', 'songdrop-tv') };
}
function openTv(tv) {
  const cp = require('child_process');
  const b = tvBrowser();
  if (!b) {
    const cmd = { win32: `start "" "${tv}"`, darwin: `open "${tv}"` }[process.platform] || `xdg-open "${tv}"`;
    return cp.exec(cmd, e => e && console.log(`  Open ${tv} in your browser.`));
  }
  const started = Date.now();
  cp.spawn(b.cmd, [...b.pre, `--app=${tv}`, `--user-data-dir=${b.profile}`, '--start-fullscreen', '--autoplay-policy=no-user-gesture-required', '--no-first-run', '--no-default-browser-check'], { stdio: 'ignore' })
    .on('error', () => console.log(`  Open ${tv} in your browser.`))
    .on('exit', () => { // a quick exit means it handed the window to a SongDrop window that was already open: keep running
      if (Date.now() - started > 5000) { console.log('  TV window closed. SongDrop stopped.'); process.exit(0); }
    });
}
