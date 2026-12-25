# Jeevan OS: the portfolio of Jeevan Bhandari

My portfolio, built as a tiny desktop operating system. I'm an **iOS Engineer** (Swift, SwiftUI) and Flutter developer from Kathmandu, Nepal.

![Jeevan OS preview](assets/og-image.png)

## What's inside

**Desktop (laptops and big screens)**

- **Boot and lock screen:** the Kathmandu time, my photo, and click or press any key to enter.
- **Windows:** open, drag, resize from any edge or corner, minimise to the dock, or zoom. They work like macOS.
- **Clean desktop and dock:** the main apps are pinned to the dock, and any other app joins it while open. The first dock icon (or <kbd>F4</kbd>) opens Applications, a full-screen grid of every app with search. The dock magnifies on hover and can hide itself.
- **Spotlight:** press <kbd>⌘K</kbd> / <kbd>Ctrl K</kbd> to search every app and action.
- **Terminal:** a working shell. Try `help`, `neofetch`, `music` or `play 2048`. <kbd>Tab</kbd> completes.
- **A happy welcome:** every visit starts with a greeting for the time of day, a kind line and a little confetti (snow in December, petals in spring). Type `smile` in the Terminal for more, or turn it off in Settings → Lock Screen.
- **Right-click menu and JB menu:** switch the wallpaper, open Settings, lock or restart.

**Apps**

| App | What it does |
| --- | --- |
| Welcome, About Me, Experience, Skills, Contact | Who I am and where I've worked |
| Projects | Case studies with screenshots and screen recordings: the problem, what each app does and how it's built. New public GitHub repos join the list on their own |
| Notes | Now, Uses and Reading list |
| Settings | Wallpaper time of day (Dawn, Dusk, Night), tint, accent colour, dock magnification, reduced motion |
| Music | My Spotify playlist in Spotify's own player. Starts on a random song. Previews, or full songs for visitors signed in to their own Spotify |
| Photos | The wallpaper pictures as a gallery, with albums, favourites, a slideshow and Set as Wallpaper |
| Weather | Live forecast for Kathmandu and other cities |
| Clock | World clock, stopwatch and timer |
| Calendar | Month view with your own events, saved in your browser |
| Calculator | Works with the keyboard too |
| Paint | Draw, undo and save a PNG |
| Games | Snake, Memory Match, 2048 and a Sliding Puzzle cut from the wallpaper. Best scores are saved |
| Resume.pdf | Preview and download my résumé |

**Phone:** the same apps on an iOS-style home screen, with full-screen sheets and a d-pad for Snake.

It also includes link-preview images, structured data, a photo favicon and home-screen icon, full keyboard support, `prefers-reduced-motion` support, and a plain-text fallback for visitors without JavaScript.

## Tech

Plain HTML, CSS and JavaScript, with no framework and no build step. The wallpaper is an inline SVG. The app icons are drawn in code, with a native set for macOS, Windows, iOS and Android that follows the style in use. Projects come from the public GitHub API, cached for 15 minutes; if that fails, the saved list shows instead. Weather data comes from [Open-Meteo](https://open-meteo.com/). The song list is read from my public Spotify playlist by a small Vercel function, kept for 5 minutes; if that fails, the saved list plays instead. The timer chime is made with the Web Audio API.

```
portfolio/
├── index.html      # desktop shell + one <template> per app
├── style.css       # theme, windows, dock, apps, games
├── apps.css        # Music, Photos, Weather and the other newer apps
├── icons.js        # app, folder and file icons for each platform
├── script.js       # window manager, apps, terminal, games
├── music.js        # the Music app, a remote for Spotify's player
├── api/songs.js    # reads the current playlist from Spotify's public page
├── songs.js        # saved copy of the playlist, used if that fails (made by tools/update-songs.py)
├── apps.js         # Photos, Weather, Clock, Calendar, Calculator, Paint, 2048
├── welcome.js      # the greeting and confetti
├── projects.js     # project case studies (their look is in projects.css)
├── robots.txt
└── assets/         # photo, résumé, link-preview image, icons, project media
```

## Editing

- **Notes:** edit the `NOTES` list near the top of the notes section in `script.js`.
- **Experience, About and Skills:** edit their `<template>` in `index.html`.
- **Songs:** change the playlist in Spotify and the site follows by itself. To refresh the saved copy too, run `python3 tools/update-songs.py` and commit `songs.js`. For another playlist, change `PLAYLIST` in both `api/songs.js` and that script, then run the script. It has to be public. No Spotify account or key is used.
- **Welcome lines:** edit `KIND_LINES` in `welcome.js`.
- **Projects:** the words are in `CASES` at the top of `projects.js`, and the pictures and clips are in `assets/projects`. Add `learned: ['…']` to a project to show a "What I learned" section. `lead: true` gives a project the banner above the folders, and `numbers`, `flows` and `layers` add the longer sections OnBook uses. The cards themselves are in `tpl-projects` in `index.html`. New public repos appear on their own.
- **Résumé:** replace `assets/Jeevan_Bhandari_Resume.pdf` and keep the same file name.

## Run locally

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Experience

- **iOS Engineer**, Present. Native iOS with Swift and SwiftUI.
- **Flutter Developer**, IOXET LABS, Kathmandu (Dec 2025)
- **Flutter Developer Intern**, ShopOnlineNewYork, Remote (Aug – Nov 2025)
- **Flutter Developer Intern**, WabuTech, Remote (Jul – Oct 2025)

**Education:** BCA, Aadim National College, Kathmandu (2022 – present)

## Contact

- **Email:** bhandarijeevan320@gmail.com
- **LinkedIn:** [linkedin.com/in/jeevan-bhandari](https://linkedin.com/in/jeevan-bhandari)
- **GitHub:** [github.com/jeevanbhandari999](https://github.com/jeevanbhandari999)

© 2026 Jeevan Bhandari. All rights reserved.
