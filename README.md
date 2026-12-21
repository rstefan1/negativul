# Negativul — Timișoara, decembrie 1989

## Română

Probă statică, doar Capitolul 1. Din rădăcină rulează `python3 -m http.server 8000` sau `npx serve .`. Deschide în browser adresa locală indicată de server. Nu deschide direct fișierul HTML. Nu există build, backend sau cheie necesară pentru joc. Progresul rămâne în browserul folosit, separat pe fiecare origine.

Alege limba înainte de avertisment. În meniu poți schimba limba și nivelul fără resetare. A/D, săgețile sau glisarea schimbă direcția privirii. Apasă pe destinație pentru a înainta. Tab și Enter selectează acțiunile, Esc închide panourile, 1–4 aleg replica. Pentru tablete folosește orientarea orizontală. Punctele de interes se activează de la ◎. La casa parohială revino la prima vedere pentru conversații și avansarea zilei. Fotografiile sunt opționale. În carnet compară sursele și orele.

Explorarea 3D din Capitolul 1 poate folosi WebGL. Proba folosește Three.js local cu WebGL 2. Traseul A/D rămâne disponibil fără accelerare 3D.

### Imagini și sunet

Cele cinci vederi de dimineață din Piața Maria și de la casa parohială sunt reconstituiri generate. Celelalte 15 scene și schița au substitute temporare separate pe limbi. Ambianțele sunt silențioase. Creditele sunt în `assets/audio/CREDITS.md`. Pentru uneltele media folosește Node.js 22+ și ImageMagick cu WebP (comanda `convert` sau variabila `MAGICK=magick`). Comenzile se rulează din rădăcină.

- `node tools/placeholders.mjs` reface doar substitutele.
- `node tools/generate-images.mjs --dry-run --only parish_house_0_evening` arată promptul complet fără apel API. Pentru schiță folosește `parish_house_0_sketch`.
- Fără cheie API, poți genera după prompt în ChatGPT în limitele planului. Salvează rezultatul local și rulează `node tools/import-image.mjs parish_house_0_evening /cale/cadru.png`. Folosește doar imagini originale generate conform manifestului. Repetă pentru fiecare id. Importul convertește în WebP și actualizează manifestul.
- Opțional, pentru generare API facturată separat, setează `OPENAI_API_KEY` în mediul terminalului, niciodată în fișierele jocului. Testează cu `node tools/generate-images.mjs --only parish_house_0_evening`. Pentru toate imaginile rămase, inclusiv schița, rulează `node tools/generate-images.mjs`. Un id explicit poate suprascrie un rezultat existent.
- Verifică fiecare decupaj 16:9, anonimatul, concordanța între vederi și poziția poligoanelor din `content/chapters/ch1.json`. Nu modifica id-urile din salvări.

### Hartă și publicare

Planul folosește SVG-ul inclus, cu filtru sepia, contrast și suprapunere pe hârtie în CSS. Geometria și proiecția din `map-meta.json` sunt păstrate. `node tools/geocode-places.mjs` caută din nou toate locurile în Nominatim, rescrie coordonatele și resetează verificarea. Deschide `?dev=1&places=1` pe pagina jocului. Verifică punctele, corectează dacă este cazul și marchează manual `status` ca `verified` în `content/history/places.json`. Folosește tragere sau săgeți, + / − și butonul de centrare.

Pentru GitHub Pages publică pe ramura main și alege Settings → Pages → Deploy from a branch → main → / (root) → Save. Păstrează fișierul gol `.nojekyll`.

## English · Negative — Timișoara, December 1989

Static Chapter 1 trial. From the repository root run `python3 -m http.server 8000` or `npx serve .` and open the server address. No build, backend or API key is needed to play. Saves are local to the browser and origin. Choose a language first. Settings let you change language and school level mid-game. Turn with A/D, the arrow keys or a swipe. Select a destination to move. Use Tab and Enter, Esc to close panels, 1–4 during conversations and ◎ to reveal hotspots. Use landscape orientation on tablets. Return to the first parish view to conduct interviews and advance time. Photos are optional.

Chapter 1 allows WebGL for 3D exploration. The prototype uses a local copy of Three.js with WebGL 2. The A/D route remains available without 3D acceleration.

### Media

The five morning views of Maria Square and the parish house are generated reconstructions. The other 15 scenes and the sketch use localized placeholders. Ambient tracks are silent. See `assets/audio/CREDITS.md`. Media tools require Node.js 22+ and ImageMagick with WebP (`convert` or set `MAGICK=magick`).

- `node tools/placeholders.mjs` refreshes placeholders only.
- Print a prompt without spending API credits with `node tools/generate-images.mjs --dry-run --only parish_house_0_evening`. Use `parish_house_0_sketch` for the sketch. Generate original images from the manifest prompts in ChatGPT within plan limits, then run `node tools/import-image.mjs parish_house_0_evening /path/frame.png` for each corresponding id.
- For separately billed API generation, set `OPENAI_API_KEY` in your terminal environment only. Use `node tools/generate-images.mjs --only parish_house_0_evening` for one image (overwrites that id) or `node tools/generate-images.mjs` for all remaining scenes and the sketch. Check the WebP crops, anonymity, continuity and hotspot alignment before release.

### Map and deployment

The supplied SVG is styled with sepia, contrast and paper blending in CSS. The projection uses `map-meta.json`. Run `node tools/geocode-places.mjs` to replace coordinates via Nominatim and reset verification. Inspect `?dev=1&places=1`, adjust as necessary and set each reviewed entry to `verified` in `content/history/places.json`. Drag or use arrows, plus/minus and Centre. For GitHub Pages publish the root with the empty `.nojekyll` file and select Settings → Pages → Deploy from a branch → main → / (root) → Save.

## Teste / Tests

```sh
node tools/validate-content.mjs
python3 -m pip install playwright
python3 -m playwright install chromium
python3 tools/tests/chapter.py
```

Playwright pornește singur serverul la `/negativul/`. Playwright starts its own server at that subpath. Set `CHROMIUM` to use an existing browser executable.
