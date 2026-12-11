// [year, artist, title, tags] — years are original release years.
// Tags: g = guilty pleasure, s = movie / TV soundtrack
const G = 'g', SC = 's', ONE = 'o', XM = 'c';
const HAND = [
  [1957, 'Elvis Presley', 'Jailhouse Rock'],
  [1958, 'Chuck Berry', 'Johnny B. Goode'],
  [1963, 'The Beatles', 'She Loves You'],
  [1964, 'The Animals', 'The House of the Rising Sun'],
  [1965, 'The Rolling Stones', '(I Can\'t Get No) Satisfaction'],
  [1966, 'The Beach Boys', 'Good Vibrations'],
  [1967, 'Aretha Franklin', 'Respect'],
  [1968, 'Marvin Gaye', 'I Heard It Through the Grapevine'],
  [1968, 'Simon & Garfunkel', 'Mrs. Robinson', SC],
  [1969, 'The Beatles', 'Here Comes the Sun'],
  [1970, 'Simon & Garfunkel', 'Bridge over Troubled Water'],
  [1971, 'John Lennon', 'Imagine'],
  [1972, 'Bill Withers', 'Lean on Me'],
  [1973, 'Pink Floyd', 'Money'],
  [1974, 'ABBA', 'Waterloo', G],
  [1975, 'Queen', 'Bohemian Rhapsody'],
  [1976, 'ABBA', 'Dancing Queen'],
  [1976, 'Bill Conti', 'Gonna Fly Now', SC],
  [1977, 'Fleetwood Mac', 'Dreams'],
  [1977, 'Bee Gees', 'Stayin\' Alive', SC],
  [1978, 'Gloria Gaynor', 'I Will Survive'],
  [1978, 'Village People', 'Y.M.C.A.', G],
  [1978, 'John Travolta & Olivia Newton-John', 'You\'re the One That I Want', SC],
  [1979, 'Michael Jackson', 'Don\'t Stop \'Til You Get Enough'],
  [1980, 'AC/DC', 'Back in Black'],
  [1981, 'Journey', 'Don\'t Stop Believin\''],
  [1981, 'Olivia Newton-John', 'Physical', G],
  [1982, 'Michael Jackson', 'Billie Jean'],
  [1982, 'Toto', 'Africa'],
  [1982, 'Survivor', 'Eye of the Tiger', SC],
  [1983, 'Eurythmics', 'Sweet Dreams (Are Made of This)'],
  [1983, 'Cyndi Lauper', 'Girls Just Want to Have Fun', G],
  [1983, 'Irene Cara', 'Flashdance... What a Feeling', SC],
  [1984, 'Wham!', 'Wake Me Up Before You Go-Go', G],
  [1984, 'Prince', 'Purple Rain'],
  [1984, 'Dead or Alive', 'You Spin Me Round (Like a Record)', G],
  [1984, 'Ray Parker Jr.', 'Ghostbusters', SC],
  [1984, 'Kenny Loggins', 'Footloose', SC],
  [1984, 'Bonnie Tyler', 'Holding Out for a Hero', SC],
  [1985, 'a-ha', 'Take On Me'],
  [1985, 'Simple Minds', 'Don\'t You (Forget About Me)', SC],
  [1985, 'Huey Lewis and the News', 'The Power of Love', SC],
  [1985, 'Kate Bush', 'Running Up That Hill', SC],
  [1986, 'Bon Jovi', 'Livin\' on a Prayer'],
  [1986, 'Kenny Loggins', 'Danger Zone', SC],
  [1986, 'Berlin', 'Take My Breath Away', SC],
  [1987, 'Rick Astley', 'Never Gonna Give You Up', G],
  [1987, 'Guns N\' Roses', 'Sweet Child O\' Mine'],
  [1987, 'Kylie Minogue', 'I Should Be So Lucky', G],
  [1987, 'Bill Medley & Jennifer Warnes', '(I\'ve Had) The Time of My Life', SC],
  [1988, 'Bobby McFerrin', 'Don\'t Worry, Be Happy', G],
  [1989, 'Madonna', 'Like a Prayer'],
  [1990, 'MC Hammer', 'U Can\'t Touch This', G],
  [1990, 'Vanilla Ice', 'Ice Ice Baby', G],
  [1991, 'Nirvana', 'Smells Like Teen Spirit'],
  [1991, 'R.E.M.', 'Losing My Religion'],
  [1991, 'Right Said Fred', 'I\'m Too Sexy', G],
  [1992, 'Whitney Houston', 'I Will Always Love You', SC],
  [1992, 'Billy Ray Cyrus', 'Achy Breaky Heart', G],
  [1992, 'Peabo Bryson & Regina Belle', 'A Whole New World', SC],
  [1993, '4 Non Blondes', 'What\'s Up?'],
  [1994, 'Oasis', 'Live Forever'],
  [1994, 'Rednex', 'Cotton Eye Joe', G],
  [1994, 'Elton John', 'Can You Feel the Love Tonight', SC],
  [1994, 'Seal', 'Kiss from a Rose', SC],
  [1995, 'Coolio', 'Gangsta\'s Paradise', SC],
  [1995, 'The Rembrandts', 'I\'ll Be There for You', SC],
  [1996, 'Spice Girls', 'Wannabe', G],
  [1997, 'Aqua', 'Barbie Girl', G],
  [1997, 'Radiohead', 'Karma Police'],
  [1997, 'Hanson', 'MMMBop', G],
  [1997, 'Chumbawamba', 'Tubthumping', G],
  [1997, 'Celine Dion', 'My Heart Will Go On', SC],
  [1997, 'Will Smith', 'Men in Black', SC],
  [1998, 'Britney Spears', '...Baby One More Time', G],
  [1998, 'Eiffel 65', 'Blue (Da Ba Dee)', G],
  [1998, 'Aerosmith', 'I Don\'t Want to Miss a Thing', SC],
  [1999, 'Santana', 'Smooth'],
  [1999, 'Lou Bega', 'Mambo No. 5', G],
  [1999, 'Ricky Martin', 'Livin\' la Vida Loca', G],
  [2000, 'Eminem', 'The Real Slim Shady'],
  [2000, 'Baha Men', 'Who Let the Dogs Out', G],
  [2001, 'Daft Punk', 'One More Time'],
  [2001, 'Christina Aguilera, Lil\' Kim, Mya & P!nk', 'Lady Marmalade', SC],
  [2002, 'Avril Lavigne', 'Complicated'],
  [2002, 'Las Ketchup', 'The Ketchup Song (Aserejé)', G],
  [2002, 'Eminem', 'Lose Yourself', SC],
  [2003, 'Beyoncé', 'Crazy in Love'],
  [2003, 'O-Zone', 'Dragostea Din Tei', G],
  [2004, 'The Killers', 'Mr. Brightside'],
  [2005, 'Gorillaz', 'Feel Good Inc.'],
  [2005, 'Crazy Frog', 'Axel F', G],
  [2006, 'Gnarls Barkley', 'Crazy'],
  [2007, 'Rihanna', 'Umbrella'],
  [2008, 'Coldplay', 'Viva la Vida'],
  [2009, 'Lady Gaga', 'Bad Romance'],
  [2009, 'Ke$ha', 'TiK ToK', G],
  [2010, 'Bruno Mars', 'Just the Way You Are'],
  [2011, 'Adele', 'Rolling in the Deep'],
  [2011, 'Carly Rae Jepsen', 'Call Me Maybe', G],
  [2012, 'Gotye', 'Somebody That I Used to Know'],
  [2012, 'PSY', 'Gangnam Style', G],
  [2012, 'Adele', 'Skyfall', SC],
  [2013, 'Daft Punk', 'Get Lucky'],
  [2013, 'Avicii', 'Wake Me Up'],
  [2013, 'Pharrell Williams', 'Happy', SC],
  [2013, 'Idina Menzel', 'Let It Go', SC],
  [2014, 'Mark Ronson', 'Uptown Funk'],
  [2014, 'Meghan Trainor', 'All About That Bass', G],
  [2015, 'Adele', 'Hello'],
  [2016, 'Drake', 'One Dance'],
  [2016, 'Justin Timberlake', 'Can\'t Stop the Feeling!', SC],
  [2016, 'Pikotaro', 'PPAP (Pen-Pineapple-Apple-Pen)', G],
  [2017, 'Ed Sheeran', 'Shape of You'],
  [2017, 'Luis Fonsi', 'Despacito', G],
  [2017, 'Keala Settle', 'This Is Me', SC],
  [2018, 'Lady Gaga & Bradley Cooper', 'Shallow', SC],
  [2019, 'Billie Eilish', 'bad guy'],
  [2019, 'Lil Nas X', 'Old Town Road', G],
  [2020, 'The Weeknd', 'Blinding Lights'],
  [2020, 'Dua Lipa', 'Levitating'],
  [2021, 'Olivia Rodrigo', 'drivers license'],
  [2022, 'Harry Styles', 'As It Was'],
  [2023, 'Miley Cyrus', 'Flowers'],
  [2023, 'Billie Eilish', 'What Was I Made For?', SC],
  [2023, 'Ryan Gosling', 'I\'m Just Ken', SC],
  [2024, 'Sabrina Carpenter', 'Espresso'],
].map(([year, artist, title, tags = '']) => ({ year, artist, title, tags }));

// Plus every Billboard Year-End Hot 100 song with a clip (charts.json, made by build-songs.py).
// Their year is the first year-end chart they made, so a hit released late in a year can show the next year.
const norm = t => t.toLowerCase().normalize('NFD').replace(/\(.*?\)|\[.*?\]| - .*/g, '').replace(/[^\p{L}\p{N}]|\p{Lm}/gu, ''); // any script, so Hebrew or Thai titles don't collapse
// ' x ' only in lower case, so 'Lil Nas X featuring ...' keeps its X.
const key = s => norm(s.title) + '|' + norm(s.artist.split(/ featuring | feat\. | with | & | and |, /i)[0].split(' x ')[0]);
const byKey = new Map();
const add = s => { if (!byKey.has(key(s))) byKey.set(key(s), s); return byKey.get(key(s)); };
HAND.forEach(add);
for (const [year, artist, title] of require('./charts.json')) add({ year, artist, title, tags: '' });
for (const [year, artist, title] of require('./themes').EURO_CHARTS) add({ year, artist, title, tags: '' }); // Belgian and Dutch year-end hits
// Old songs that only made the year-end list when they came back (Christmas, TikTok, Stranger Things): use the release year.
const RELEASED = [[1957,'Bobby Helms','Jingle Bell Rock'], [1958,'Brenda Lee',"Rockin' Around the Christmas Tree"],
  [1961,'Nat King Cole','The Christmas Song'], [1963,'Andy Williams',"It's the Most Wonderful Time of the Year"],
  [1964,'Burl Ives','A Holly Jolly Christmas'], [1984,'Wham!','Last Christmas'], [1985,'Kate Bush','Running Up That Hill'],
  [1994,'Mariah Carey','All I Want for Christmas Is You'], [2011,'Lady Gaga','Bloody Mary'], [2013,'Kelly Clarkson','Underneath the Tree'],
  [2014,'Ariana Grande','Santa Tell Me'], [2015,'Zara Larsson','Lush Life'], [2016,'The Weeknd','Die for You'], [2016,'Lizzo','Good as Hell'],
  [2016,'Mac Miller','Cinderella'], [2017,'Måneskin',"Beggin'"], [2018,'Dominic Fike','Babydoll'], [2019,'CKay','Love Nwantiti'],
  [2019,'Taylor Swift','Cruel Summer'], [2019,'Chris Brown','Under the Influence'],
  // hits years after release (re-release, film or late single)
  [1969,'David Bowie','Space Oddity'], [1969,'Roberta Flack','The First Time Ever I Saw Your Face'], [1971,'John Denver','Sunshine on My Shoulders'],
  [1973,'Daryl Hall & John Oates',"She's Gone"], [1977,'Charlene',"I've Never Been to Me"], [1982,'Steve Winwood','Valerie']];
for (const [year, artist, title] of RELEASED) { const s = byKey.get(key({ artist, title })); if (!s) throw new Error('RELEASED: not found ' + title); s.year = year; }
// International Hits 2020-2026: adds new songs and sets the release year on ones already in.
for (const [year, artist, title] of require('./themes').INTL) add({ year, artist, title, tags: '' }).year = year;
// Ultratop year-end lists and Songs.xlsx (extra.js): new songs only, songs already in keep their year.
const EXTRA = require('./extra');
for (const [year, artist, title] of EXTRA.INTL) add({ year, artist, title, tags: '' });
// Themed songs (themes.js): tag the song if it's already in, otherwise add it. Their year is the release year.
const { GUILTY, SCREEN, LOCAL_MORE, ONE_HIT, CHRISTMAS } = require('./themes');
for (const [rows, tag] of [[GUILTY, G], [SCREEN, SC], [CHRISTMAS, XM]])
  for (const [year, artist, title, film] of rows) {
    const s = add({ year, artist, title, tags: '' });
    s.year = year;
    if (film) s.film = film; // Movies & TV quiz rounds ask for the film or show
    if (!s.tags.includes(tag)) s.tags += tag;
  }
for (const [, artist, title] of ONE_HIT) add({ artist, title, tags: '' }).tags += ONE; // all already in the charts list
for (const [rows, tag] of [[EXTRA.GUILTY, G], [EXTRA.ONE_HIT, ONE]])
  for (const [year, artist, title] of rows) { const s = add({ year, artist, title, tags: '' }); if (!s.tags.includes(tag)) s.tags += tag; }
const SONGS = [...byKey.values()].map((s, id) => ({ id, ...s }));

// Local hits per country (ISO code). A country with a list gets its own pack when it's picked as the region.
const LOCAL = {
  NL: { name: 'Dutch Hits', desc: 'Nederlandse hits, from Venus to Europapa', songs: [
    [1966, 'Boudewijn de Groot', 'Welterusten meneer de president'],
    [1969, 'Shocking Blue', 'Venus'],
    [1969, 'George Baker Selection', 'Little Green Bag'],
    [1969, 'Ramses Shaffy & Liesbeth List', 'Pastorale'],
    [1969, 'Lenny Kuhr', 'De troubadour'],
    [1971, 'Mouth & MacNeal', 'How Do You Do'],
    [1971, 'The Cats', 'One Way Wind'],
    [1973, 'Golden Earring', 'Radar Love'],
    [1974, 'Rob de Nijs', 'Het werd zomer'],
    [1974, 'Wim Sonneveld', 'Het dorp'],
    [1975, 'Teach-In', 'Ding-a-dong'],
    [1975, 'George Baker Selection', 'Paloma Blanca'],
    [1975, 'Pussycat', 'Mississippi'],
    [1977, 'Normaal', 'Oerend hard'],
    [1978, 'Herman Brood & His Wild Romance', 'Saturday Night'],
    [1978, "Luv'", 'Trojan Horse'],
    [1979, 'Earth & Fire', 'Weekend'],
    [1981, 'André Hazes', 'Zij gelooft in mij'],
    [1982, 'Golden Earring', 'Twilight Zone'],
    [1982, 'Time Bandits', "I'm Specialized in You"],
    [1982, 'Het Goede Doel', 'België (Is er leven op Pluto?)'],
    [1983, 'Doe Maar', 'De bom'],
    [1993, '2 Unlimited', 'No Limit'],
    [1994, 'Marco Borsato', 'Dromen zijn bedrog'],
    [1995, 'Guus Meeuwis & Vagant', 'Het is een nacht... (Levensecht)'],
    [1996, 'Fluitsma & Van Tijn', '15 miljoen mensen'],
    [1997, 'Anouk', "Nobody's Wife"],
    [1998, 'Vengaboys', 'Boom, Boom, Boom, Boom!!'],
    [1998, 'Volumia!', 'Afscheid'],
    [2000, 'Krezip', 'I Would Stay'],
    [2001, 'Within Temptation', 'Ice Queen'],
    [2006, 'Marco Borsato', 'Rood'],
    [2009, 'Caro Emerald', 'A Night Like This'],
    [2011, 'Gers Pardoel', 'Ik neem je mee'],
    [2013, 'Martin Garrix', 'Animals'],
    [2013, 'Mr. Probz', 'Waves'],
    [2014, 'The Common Linnets', 'Calm After the Storm'],
    [2014, 'Dotan', 'Home'],
    [2015, 'Lil Kleine & Ronnie Flex', 'Drank & Drugs'],
    [2017, 'BLØF', 'Zoutelande'],
    [2018, 'Suzan & Freek', 'Als het avond is'],
    [2019, 'Duncan Laurence', 'Arcade'],
    [2019, 'Snelle', 'Smoorverliefd'],
    [2020, 'Tiësto', 'The Business'],
    [2022, 'S10', 'De diepte'],
    [2024, 'Joost', 'Europapa'],
  ] },
  BE: { name: 'Belgian Hits', desc: 'From Brel to Stromae', songs: [
    [1959, 'Jacques Brel', 'Ne me quitte pas'],
    [1963, 'Salvatore Adamo', 'Tombe la neige'],
    [1964, 'Jacques Brel', 'Amsterdam'],
    [1977, 'Plastic Bertrand', 'Ça plane pour moi'],
    [1986, 'Sandra Kim', "J'aime la vie"],
    [1988, "The Confetti's", 'The Sound of C'],
    [1989, 'Technotronic', 'Pump Up the Jam'],
    [1990, 'Clouseau', 'Daar gaat ze'],
    [1993, '2 Unlimited', 'No Limit'],
    [1993, 'Axelle Red', 'Sensualité'],
    [1994, 'dEUS', 'Suds & Soda'],
    [1995, 'Arno', 'Les yeux de ma mère'],
    [2000, 'Hooverphonic', 'Mad About You'],
    [2000, 'Sylver', 'Turn the Tide'],
    [2001, 'Lasgo', 'Something'],
    [2002, 'Kate Ryan', 'Désenchantée'],
    [2009, 'Stromae', 'Alors on danse'],
    [2013, 'Stromae', 'Papaoutai'],
    [2013, 'Stromae', 'Formidable'],
    [2014, 'Lost Frequencies', 'Are You with Me'],
    [2014, 'Dimitri Vegas & Like Mike vs. Martin Garrix', 'Tremor'],
    [2015, 'Loïc Nottet', 'Rhythm Inside'],
    [2017, 'Blanche', 'City Lights'],
    [2018, 'Angèle', 'La Thune'],
    [2019, 'Angèle', 'Balance ton quoi'],
    [2021, 'Hooverphonic', 'The Wrong Place'],
    [2022, 'Stromae', "L'enfer"],
  ] },
};
for (const [cc, { name, songs }] of Object.entries(require('./countries'))) {
  LOCAL[cc] ||= { name, desc: `Local chart hits by ${name.replace(' Hits', '')} artists`, songs: [] };
  LOCAL[cc].songs = LOCAL[cc].songs.concat(songs);
}
let nextId = SONGS.length;
const LOCAL_PACKS = Object.entries(LOCAL).map(([region, { name, desc, songs }]) => ({
  id: `local-${region}`, region, regions: [region], name, desc,
  songs: [...new Map(songs.concat(LOCAL_MORE[region] || [], EXTRA.LOCAL[region] || []).map(([year, artist, title]) => [key({ artist, title }), { year, artist, title }])).values()]
    .map(s => ({ id: nextId++, ...s, tags: '' })),
}));
// Kids' sing-alongs, tagged so the lobby's Kids switch can leave them out. A song already in the pack keeps its place.
const KIDS = require('./kids');
for (const p of LOCAL_PACKS) {
  const have = new Set(p.songs.map(key));
  for (const [year, artist, title] of (KIDS[p.region] || []).concat(EXTRA.KIDS[p.region] || [])) if (!have.has(key({ artist, title }))) p.songs.push({ id: nextId++, year, artist, title, tags: 'kids' });
}
// Lage Landen: Dutch and Belgian hits together, shown next to the country's own pack when either country is picked.
const lowlands = LOCAL_PACKS.filter(p => p.region === 'NL' || p.region === 'BE').flatMap(p => p.songs);
LOCAL_PACKS.push({ id: 'local-lowlands', region: 'BE+NL', regions: ['BE', 'NL'], name: 'Lage Landen', desc: 'Van Antwerpen tot Amsterdam',
  songs: [...new Map(lowlands.map(s => [key(s), s])).values()] });

const PACKS = [
  { id: 'mix', name: "Pick 'n' Mix", desc: 'All hits, 1957 to 2026. Pick your packs after Start', test: () => true },
  { id: 'guilty', name: 'Guilty Pleasures', desc: 'You know every word. Admit it.', test: s => s.tags.includes(G) },
  { id: 'screen', name: 'Movies & TV', desc: 'Soundtracks from the big and small screen', test: s => s.tags.includes(SC) },
  { id: 'onehit', name: 'One-Hit Wonders', desc: 'One big hit, then gone', test: s => s.tags.includes(ONE) },
  { id: '60s', name: 'The 60s', desc: "Rock 'n' roll to Motown, 1957 to 1969", test: s => s.year >= 1955 && s.year < 1970 }, // the few late-50s hits live here too
  { id: '70s', name: 'The 70s', desc: 'Disco, glam and rock, 1970 to 1979', test: s => s.year >= 1970 && s.year < 1980 },
  { id: '80s', name: 'The 80s', desc: 'Synths, big hair and MTV, 1980 to 1989', test: s => s.year >= 1980 && s.year < 1990 },
  { id: '90s', name: 'The 90s', desc: 'Britpop, grunge and eurodance, 1990 to 1999', test: s => s.year >= 1990 && s.year < 2000 },
  { id: '00s', name: 'The 00s', desc: 'Pop, R&B and emo, 2000 to 2009', test: s => s.year >= 2000 && s.year < 2010 },
  { id: '10s', name: 'The 10s', desc: 'Streaming-era hits, 2010 to 2019', test: s => s.year >= 2010 && s.year < 2020 },
  { id: '20s', name: 'The 20s', desc: 'TikTok-era hits, 2020 to now', test: s => s.year >= 2020 },
  { id: 'xmas', name: 'Christmas', desc: 'Every December classic', test: s => s.tags.includes(XM) },
].map(p => ({ ...p, songs: SONGS.filter(p.test) })).concat(LOCAL_PACKS);

module.exports = { SONGS, PACKS };
