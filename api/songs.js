// The current songs in my public Spotify playlist, so changes there show up on the site by themselves.
// Reads the same public page Spotify gives everyone for embedding: no login and no keys.
// Vercel runs this and keeps each answer for 5 minutes. If it fails, the site uses js/apps/music/songs.js.
const PLAYLIST = '4KKxWVnuxBz9jJHUi5hEhc';

module.exports = async (req, res) => {
  try {
    const r = await fetch(`https://open.spotify.com/embed/playlist/${PLAYLIST}`, { signal: AbortSignal.timeout(8000) });
    if (!r.ok) throw new Error(`Spotify answered ${r.status}`);
    const data = (await r.text()).match(/__NEXT_DATA__"[^>]*>(.*?)<\/script>/s);
    if (!data) throw new Error('Spotify changed its page');
    const songs = JSON.parse(data[1]).props.pageProps.state.data.entity.trackList
      .filter((t) => t.isPlayable && /^spotify:track:[A-Za-z0-9]+$/.test(t.uri))
      .map((t) => ({
        id: t.uri.split(':')[2],
        title: t.title,
        artist: t.subtitle.replace(/\u00a0/g, ' '),
        secs: Math.round(t.duration / 1000),
      }));
    if (!songs.length) throw new Error('No songs found');
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=300');
    res.status(200).json(songs);
  } catch (e) {
    console.error(e);
    res.setHeader('Cache-Control', 'no-store');
    res.status(502).json({ error: 'The playlist could not be read' });
  }
};
