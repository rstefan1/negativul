# Development

Negativul is a static site: plain JavaScript modules, HTML and CSS. There is no build step, backend or API key. To play, serve the repository root with any static server, such as `python3 -m http.server 8000`.

## Structure

| Path | Content |
| --- | --- |
| `js/game.js` | Screens, input and rendering |
| `js/state.mjs` | Rules: time, trust, the Eye, film, evidence |
| `js/epilogue.mjs` | The article's marks and endings |
| `js/audio.js` | Layered soundscapes |
| `js/map.js`, `js/glossary.mjs`, `js/credits.mjs`, `js/type.js` | Map, period words, sound credits, typewriter text |
| `content/chapters/` | One JSON file per day: places, hotspots, dialogues, choices |
| `content/history/` | Facts with sources, places, glossary |
| `content/epilogue.json`, `content/background.json`, `content/audio.json` | Epilogue, opening page, sound scenes |
| `content/images.manifest.json` | Image paths, alternative text and prompts |
| `content/schemas/` | Schemas used by the validator |
| `i18n/` | Interface texts in Romanian and English |
| `assets/` | Images, sounds, map, fonts |
| `tools/`, `tests/` | Validator, media tools, browser tests |

Every text exists in Romanian and English. Progress is kept in `localStorage`, so do not rename ids that saves refer to.

## Tests

You need `make` and `python3` with `venv`. Everything is installed into `bin/`, which git ignores.

```sh
make tools          # once: pinned Node, Playwright and Chromium
make test-content   # validate the content, in seconds
make test-chapters  # play every chapter in six combinations, about 20 minutes
make test-walk      # check the 3D prototype
make test           # all of the above
```

`make test-content` checks schemas, both languages, sources, credits and the order of events. It also explores every reachable state, so no choice leads to a dead end, even when the film has run out.

## Testing shortcuts

| Address | What it does |
| --- | --- |
| `?dev=true&chapter=3` | Opens a chapter directly, on a separate save. `chapter=0` is the prologue. |
| `&article=write&faces=face` | Added to the above, sets choices carried over from earlier days |
| `?dev=1&places=1` | Shows the map with all places marked |
| `?explore=3d` | Opens the 3D prototype of Chapter 1 |

Menu → Delete all progress clears both the normal and the test save.

## Hotspots

A hotspot's `polygon` is a list of points in percent of the 16:9 image. When an image changes, check that:

- the polygon follows the person or object it names;
- hotspots visible at the same time do not overlap;
- labels stay clear of the top bar, the bottom bar and the turn buttons, at 1366×768, 1024×768 and 844×390.

## Images

Images are 2560×1440 WebP files of at most 350 KB, shared by both languages. They follow photographs of the real buildings and vehicles. People are seen from behind, without recognisable faces.

List every reference photograph used directly for an image in [`assets/images/CREDITS.md`](assets/images/CREDITS.md), with its author and licence. The game's Credits page is built from it.

The tools need Node.js 22+ and ImageMagick with WebP support. They use `convert`, or the command set in `MAGICK`.

```sh
node tools/generate-images.mjs --dry-run --only <id>   # print the prompt only
node tools/import-image.mjs <id> /path/frame.png       # convert and register an image
node tools/placeholders.mjs                            # refresh placeholders
```

Without `--dry-run`, `generate-images.mjs` calls a paid API and needs `OPENAI_API_KEY` in the environment. With `--only`, it overwrites the existing image. Never put the key in the project files.

## Sounds

Scenes are described in `content/audio.json`. A moment or a place selects one through its `audio` field, and an action can have its own `sound`.

Use only original, CC0 or CC BY recordings. Do not use recordings of real events or intelligible voices. List every file in [`assets/audio/CREDITS.md`](assets/audio/CREDITS.md): the game's Credits page is built from it, and the validator rejects uncredited or unused files.

## Map

Edit the original drawing in [`assets/map/timisoara.svg`](assets/map/timisoara.svg) and set each marker's `point` in [`content/history/places.json`](content/history/places.json). See [the map notes](assets/map/README.md) for the coordinate system and references.

## 3D prototype

The street in Chapter 1 at 8:30 is an experiment kept for reference. It uses the local copy of Three.js r180 and WebGL 2, and falls back to the 2D scenes. The game itself is 2D.

## Publishing

GitHub Pages serves the root of the `master` branch. Keep the empty `.nojekyll` file.
