# Builds charts.json: every song from the Billboard Year-End Hot 100 lists, from Wikipedia,
# that has a playable Deezer clip. songs.js loads it.
# Run: python build-songs.py   (takes about 15 minutes, needs internet)
import json, re, sys, time, urllib.request, urllib.parse
from concurrent.futures import ThreadPoolExecutor
from html.parser import HTMLParser

FIRST, LAST = 1959, 2026


class Tables(HTMLParser):
    """Collects the rows of the first wikitable as lists of cell texts."""
    def __init__(self):
        super().__init__()
        self.depth = 0; self.done = False; self.rows = []; self.cell = None; self.skip = 0

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == 'table':
            if self.depth or ('wikitable' in (a.get('class') or '') and not self.done):
                self.depth += 1
        if not self.depth: return
        if tag in ('sup', 'style'): self.skip += 1
        if tag == 'tr' and self.depth == 1: self.rows.append([])
        if tag in ('td', 'th') and self.depth == 1: self.cell = ''

    def handle_endtag(self, tag):
        if not self.depth: return
        if tag in ('sup', 'style') and self.skip: self.skip -= 1
        if tag in ('td', 'th') and self.cell is not None and self.rows:
            self.rows[-1].append(' '.join(self.cell.split())); self.cell = None
        if tag == 'table':
            self.depth -= 1
            if not self.depth: self.done = True

    def handle_data(self, data):
        if self.depth == 1 and self.cell is not None and not self.skip: self.cell += data


def wiki(params):
    q = urllib.parse.urlencode({'format': 'json', 'formatversion': 2, **params})
    req = urllib.request.Request('https://en.wikipedia.org/w/api.php?' + q, headers={'User-Agent': 'SongDropBuilder/1.0'})
    for attempt in range(6):
        try:
            return json.load(urllib.request.urlopen(req, timeout=30))
        except urllib.error.HTTPError as e:
            if e.code != 429 or attempt == 5: raise
            time.sleep(10 * (attempt + 1))  # Wikipedia rate limit: back off and retry


def fetch(year, page=None):
    html = wiki({'action': 'parse', 'page': page or f'Billboard Year-End Hot 100 singles of {year}', 'prop': 'text', 'redirects': 1})['parse']['text']
    p = Tables(); p.feed(html)
    out = []
    for cells in p.rows:
        for i, c in enumerate(cells[:-1]):
            if c.startswith('"') and c.count('"') >= 2:  # the title cell is the quoted one; the artist follows it
                title = c.strip('"').split('" / "')[0].strip('"')
                out.append([len(out) + 1, title, cells[i + 1]])
                break
    return out


def norm(t):
    return re.sub(r'[^a-z0-9]', '', re.sub(r'\(.*?\)|\[.*?\]| - .*', '', t.lower()))


def main_artist(a):
    return re.split(r' featuring | feat\. | with | & | and | x |, ', a, flags=re.I)[0]


def has_clip(song):
    """Same loose Deezer search the server falls back to; the first clip must be the right song."""
    _, artist, title = song
    q = urllib.parse.urlencode({'q': f'{artist} {title}', 'limit': 5})
    for attempt in range(5):
        try:
            r = json.load(urllib.request.urlopen('https://api.deezer.com/search?' + q, timeout=20))
            if 'error' in r: raise ValueError(r['error'])  # Deezer reports its rate limit in the body
            break
        except Exception:
            time.sleep(3 * (attempt + 1))
    else:
        return False
    hit = next((x for x in r.get('data', []) if x.get('preview')), None)
    return bool(hit) and norm(title)[:10] in norm(hit['title']) and norm(main_artist(artist))[:6] in norm(hit['artist']['name'])


# Artists who scored a US country #1 (Billboard country charts). Their songs are mostly only known in the US,
# except for these artists who are famous abroad too.
COUNTRY_KEEP = {'dollyparton', 'kennyrogers', 'johnnycash', 'johndenver', 'shaniatwain', 'taylorswift', 'lilnasx', 'billyraycyrus',
                'glencampbell', 'tammywynette', 'ladyantebellum', 'shaboozey', 'beyonce', 'postmalone', 'patsycline', 'elvispresley',
                'justinbieber', 'beberexha', 'leannrimes', 'faithhill', 'crystalgayle', 'dixiechicks', 'carrieunderwood', 'kaceymusgraves',
                'raycharles', 'olivianewtonjohn', 'theeverlybrothers', 'royorbison', 'eagles', 'marshmello', 'lionelrichie',
                'beyonc', 'tomjones', 'lindaronstadt', 'bjthomas', 'chappellroan', 'loveandrockets', 'dave', 'bobbyhelms',
                'thebellamybrothers', 'elleking', 'rogermiller', 'jimreeves'}


def country_artists():
    pages = wiki({'action': 'query', 'list': 'categorymembers', 'cmlimit': 500,
                  'cmtitle': 'Category:Lists of number-one country songs in the United States'})['query']['categorymembers']
    artists = set()
    for pg in pages:
        if not pg['title'].startswith('List of') or int(pg['title'][-4:]) < 1955: continue
        rows = fetch(None, pg['title'])
        print(pg['title'], len(rows), file=sys.stderr)
        artists |= {norm(main_artist(a)) for _, _, a in rows}
        time.sleep(1)
    return artists - {''}


def drop_country(songs):
    country = country_artists() - COUNTRY_KEEP
    keep = [s for s in songs if norm(main_artist(s[1])) not in country]
    print(f'dropped {len(songs) - len(keep)} US country songs', file=sys.stderr)
    return keep


if __name__ == '__main__' and '--drop-country' in sys.argv:  # filter an existing charts.json without rebuilding it
    json.dump(drop_country(json.load(open('charts.json', encoding='utf-8'))), open('charts.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
elif __name__ == '__main__':
    charts = {}
    for y in range(FIRST, LAST + 1):
        rows = fetch(y)
        print(y, len(rows), rows[:1], file=sys.stderr)
        assert len(rows) >= 90, f'{y}: only {len(rows)} rows parsed'
        charts[y] = rows
        time.sleep(2)
    # A song on several year lists keeps its first year and best rank.
    songs = {}
    for y, rows in charts.items():
        for rank, title, artist in rows:
            k = norm(title) + '|' + norm(main_artist(artist))
            if k not in songs: songs[k] = [int(y), artist, title, rank]
            else: songs[k][3] = min(songs[k][3], rank)
    songs = list(songs.values())
    with ThreadPoolExecutor(6) as pool:  # Deezer allows about 50 requests per 5 seconds
        ok = list(pool.map(lambda s: has_clip(s[:3]), songs))
    keep = drop_country(sorted((s for s, o in zip(songs, ok) if o), key=lambda s: (s[0], s[3])))
    print(f'{len(keep)} of {len(songs)} songs have a clip', file=sys.stderr)
    json.dump(keep, open('charts.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
