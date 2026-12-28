#!/usr/bin/env python3
"""Copies the song list of a public Spotify playlist into js/apps/music/songs.js.

Run it after changing the playlist:  python3 tools/update-songs.py
Only public information is read: no login and no keys.
"""
import json
import pathlib
import re
import urllib.request

PLAYLIST = '4KKxWVnuxBz9jJHUi5hEhc'

url = f'https://open.spotify.com/embed/playlist/{PLAYLIST}'
page = urllib.request.urlopen(url, timeout=30).read().decode('utf-8')
data = re.search(r'__NEXT_DATA__"[^>]*>(.*?)</script>', page, re.S)
if not data:
    raise SystemExit('Spotify changed its page, so songs.js was left as it is.')
tracks = json.loads(data.group(1))['props']['pageProps']['state']['data']['entity']['trackList']
rows = []
for t in tracks:
    kind, track_id = t['uri'].split(':')[1:3]
    if kind != 'track' or not t.get('isPlayable') or not re.fullmatch(r'[A-Za-z0-9]+', track_id):
        continue
    artist = t['subtitle'].replace('\u00a0', ' ')
    song = {'id': track_id, 'title': t['title'], 'artist': artist, 'secs': round(t['duration'] / 1000)}
    rows.append('  ' + json.dumps(song, ensure_ascii=False) + ',')
if not rows:
    raise SystemExit('No songs found, so songs.js was left as it is.')
out = pathlib.Path(__file__).resolve().parent.parent / 'js' / 'apps' / 'music' / 'songs.js'
out.write_text(
    '// Made by tools/update-songs.py from the public playlist. Run it again after changing the playlist.\n'
    f"const PLAYLIST_URL = 'https://open.spotify.com/playlist/{PLAYLIST}';\n"
    'const SONGS = [\n' + '\n'.join(rows) + '\n];\n', encoding='utf-8')
print(f'{len(rows)} songs saved')
