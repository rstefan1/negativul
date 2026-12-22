# Negativul — Timișoara, decembrie 1989

## Română

Probă statică: prologul, Capitolele 1–7 și epilogul. Din rădăcină rulează `python3 -m http.server 8000` sau `npx serve .`. Deschide în browser adresa locală indicată de server. Nu deschide direct fișierul HTML. Nu există build, backend sau cheie necesară pentru joc. Progresul rămâne în browserul folosit, separat pe fiecare origine.

Progresul se salvează în browser (`localStorage`) după fiecare pas și rămâne și după închiderea browserului. Se pierde doar într-o fereastră privată sau dacă browserul șterge datele site-urilor. La revenire, jocul deschide direct ecranul de reluare. Meniu → Șterge tot progresul șterge, după confirmare, toate zilele, fotografiile, carnetul, finalul și setările și pornește jocul de la zero. La prima vizită, alege limba înainte de avertisment. În meniu poți schimba limba și nivelul fără resetare. A/D, săgețile sau glisarea schimbă direcția privirii. Apasă pe destinație pentru a înainta. Tab și Enter selectează acțiunile, Esc închide panourile, 1–4 aleg replica. Pentru tablete folosește orientarea orizontală. Punctele de interes se activează de la ◎. La casa parohială revino la prima vedere pentru conversații și avansarea zilei. Fotografiile sunt opționale. În carnet compară sursele și orele.

Jocul rulează implicit în 2D, pe planșe. Prototipul de mers 3D din Capitolul 1, o stradă la 8:30, se deschide doar cu `?explore=3d` în adresă. Folosește Three.js local cu WebGL 2. Fără WebGL 2 jocul trece singur pe planșe.

### Strada 3D de dimineață

La 8:30 mergi drept înainte cu W până la grupul din dreapta. Folosește WASD pentru mers, săgețile sau tragerea cu mouse-ul pentru privire. Pe tabletă ține apăsată o săgeată de pe ecran și trage pe stradă pentru a privi. Apasă E sau atinge butonul de observare lângă enoriașa cu basma vișinie. Pe planșă folosește A/D sau glisează. E te aduce înapoi pe trotuar. După conversație poți continua ziua în prima vedere, pe traseul fotografic.

Cele două variante împart salvarea. Folosește o fereastră privată pentru o probă nouă dacă ai trecut de dimineață. Fațadele, stația, tramvaiul, automobilele și personajele sunt reconstituiri artistice. Pozițiile se bazează pe harta actuală © OpenStreetMap contributors (ODbL) și necesită verificare. Rezoluția scade la randare lentă. Biblioteca Three.js r180 și licența MIT sunt în `vendor/three`.

### Prologul

Filmul e unul pentru tot jocul: două role de 12 cadre (`FILM` în `js/state.mjs`). Fiecare fotografie și fiecare cadru voalat sau confiscat ca urmare a Ochiului se scad din aceeași rezervă. La sfârșitul zilei vezi câte cadre ți-au rămas. Când filmul se termină, ziua se poate încheia oricum: validatorul nu folosește fotografiile ca să ajungă la final.

Înaintea prologului, ecranul „Timișoara, 1989” arată în cam un minut cum se trăia atunci: mâncarea raționalizată și cozile, frigul și curentul întrerupt, televizorul de două ore, informatorii Securității. Textul e mai scurt la Gimnaziu. Fiecare afirmație are sursă (F-0.1, F-0.3–F-0.5). Ecranul se poate sări și se redeschide din Meniu → Despre. Textele sunt în `content/background.json`.

Cuvintele epocii (Securitate, miliție, Gărzile Patriotice, prim-secretar, stare de necesitate, cartelă, grevă generală…) sunt subliniate în dialoguri, cartonașe, cronologie și fișele de arhivă. Selectate cu mouse-ul, la atingere sau cu tastatura, deschid o explicație scurtă, fără să închidă dialogul. Toate stau în carnet, la „Cuvinte”. Explicațiile care afirmă un fapt citează fișa din `facts.json`. Glosarul e în `content/history/glossary.json`, iar validatorul verifică trimiterile și faptul că fiecare cuvânt apare în joc, în ambele limbi.

Joi seara, 14 decembrie, înainte de Capitolul 1. În redacție, Bârsan îți spune că ziarul nu va scrie nimic despre pastorul din Piața Maria. La coada de la alimentară alegi dacă fotografiezi oamenii, rafturile goale sau nimic. Acasă, bunica îți spune ce a auzit de la o vecină, iar televizorul și programul din ziar arată cum se confirmă o afirmație. Ascunzi rola, citești ziarul oficial și deschizi prima fișă de arhivă. Ordonarea evenimentelor lipsește, fiindcă seara nu are momente datate. Cele șase scene și schița sunt generate.

### Stadiul Capitolului 1

Povestea se poate juca până la final pe traseul fotografic, în română sau engleză și la ambele niveluri. La 8:30 proba 3D adaugă strada cu pavaj umed, stația cu adăpost, tramvaiul, două mașini și grupul din fața bisericii. Caută basmaua vișinie, apoi compară mărturia cu observația proprie în carnet. Ambele trasee folosesc aceleași cartonașe, fotografii și alegeri.

Înainte de finalizare mai trebuie revizuite clădirile și personajele, verificate coordonatele, evaluate controalele și performanța pe dispozitive fizice și stabilit cât din stradă se păstrează în 3D după 8:30. Urmează ambianțele, revizia istorică și pedagogică și testarea integrală după integrarea resurselor finale.

### Stadiul Capitolului 2

Sâmbătă, 16 decembrie, se deschide după fișa de arhivă a Capitolului 1. Ochiul, încrederea, textul cerut de Bârsan și ascunzătoarea trec în ziua următoare. Traseul fotografic merge din Piața Maria, peste Podul Michelangelo, la Comitetul Județean de Partid, apoi pe o stradă laterală până la laboratorul Ilonei. Vorbești cu Dragan, vatmanul, credinciosul baptist, milițianul și Ilona. Alegi dacă tânărul care strigă apare cu fața în fotografie. Zvonurile Z-1 și Z-2 rămân zvonuri. Cele nouă scene și schița din jurnal au imagini generate. Nu există încă un traseu 3D pentru această zi. Comitetul Județean apare pe hartă la Palatul Administrativ.

### Stadiul Capitolului 3

Duminică, 17 decembrie, începe cu un avertisment. Traseul merge de pe bulevardul cu defilarea militarilor la Hotelul Continental, unde vestea focurilor din Piața Libertății vine de la o martoră. La Liceu treci pe Calea Girocului, pe lângă tancurile oprite. La Gimnaziu seara trece direct la ecranul negru. În ambele moduri, în scara blocului alegi cum ajuți un rănit, fără răni afișate. Dimineața vezi strada goală, apoi ascunzi filmul acasă. Fotografiile sunt opționale, iar însemnările de ore și locuri devin sursele zilei. Cele șapte scene și schița sunt generate.

### Stadiul Capitolului 4

Luni, 18 decembrie. Treci pe lângă cordoanele militare și ajungi la poarta Spitalului Județean, păzită. Seara ești la Catedrală, unde scena se încheie prin text și sunet. Apoi o întâlnești pe Doina în spital. Alegi cum îi protejezi identitatea când îți dă copia din registru. Pe coridorul spre morgă vezi registrul cu pagini rupte. La Liceu poți încerca ușa, iar Ochiul crește mult. Afirmația despre morgă rămâne neconfirmată. F-4.7 („Trandafirul”) apare abia în epilog. Șapte scene și schița sunt `planned`.

### Stadiul Capitolului 5

Marți, 19 decembrie. La poarta ELBA vorbești cu nea Petru și cu un muncitor venit de la Electrotimiș. În hală vezi camionul din curte și afli de la doi martori că armele nu au fost predate. La redacție te așteaptă „Omul cu căciulă”. Dacă i-ai scris numele Doinei în carnet, el îl citește. Alegi dacă semnezi declarația. Acasă afli ce a găsit percheziția: borcanul de zahăr și filmul ținut acasă din Capitolul 2 sunt pierdute, iar icoana și paltonul rezistă. Cinci scene și schița sunt `planned`.

### Stadiul Capitolului 6

Miercuri, 20 decembrie. Mergi în coloana muncitorilor alături de nea Petru, iar un soldat în termen îți spune că nu mai trage nimeni. În fața Operei vezi oamenii urcați pe blindate. În foaier alegi ce le dai organizatorilor: fotografiile (doar dacă filmul a scăpat de percheziție), cronologia din carnet sau nimic. De lângă balcon vezi piața plină, fără portrete ale vorbitorilor. La Liceu, două estimări diferite ale mulțimii duc la o afirmație contestată. Seara, discursul lui Ceaușescu apare doar ca text, cu citate exacte, și îl compari cu notițele tale. Dacă ai refuzat ieri declarația, ziua începe cu Ochiul la maximum. Șase scene și schița sunt `planned`.

### Stadiul Capitolului 7

Joi și vineri, 21–22 decembrie. La gară vorbești cu un om adus cu trenul din Oltenia, căruia i s-a spus că la Timișoara sunt huligani. În Piața Operei, oamenii le împart pâine celor veniți, iar unii lasă bâtele lângă zid. Seara ești la poarta tipografiei. După o noapte redată doar prin text, pe 22 iei manifestul „A căzut tirania!” în patru limbi și afli de la radio că Ceaușescu a fugit. Vestea devine confirmată abia când o verifici la telexul redacției. Bârsan îți spune: „Scrie.” La masa de scris alegi titlul, citatele și fotografiile. Dragan aduce zvonul despre „mii de morți” (Z-3), pe care îl poți refuza, marca drept neconfirmat sau publica. Focurile din seara de 22 sunt doar auzite, fără a spune cine trage. Alegerile trec în epilogul care urmează. Nouă scene și schița sunt `planned`.

### Epilogul

O zi terminată apare cu ✓ în meniul Capitole și poate fi jucată din nou. Se înlocuiesc doar notițele, fotografiile și alegerile din acea zi, iar articolul din epilog se scrie din nou.

„Ce rămâne” se deschide de la finalul Capitolului 7 sau din meniul Capitole. Alegi 4–6 informații din carnetul tuturor zilelor, fiecare cu starea ei (confirmat, neconfirmat, zvon), și 1–3 fotografii dintre cele aduse la masa de scris. Recenzia redacției libere dă trei note din 10: exactitate, protecția oamenilor, curaj și perseverență. Fiecare notă își arată motivele: zvonurile publicate, fețele și numele expuse, declarația, percheziția, încrederea. Urmează unul dintre cele patru finaluri: Martorul, Senzaționalistul, Cel care a ars puntea, Tăcutul. Apoi lecția despre cifrele umflate (mai scurtă la Gimnaziu), harta cu toate locurile (alegi un loc și compari ce ai notat acolo cu ce arată arhiva), un minut de liniște opțional cu o lumânare desenată din cod și cinci întrebări. Epilogul nu are imagini noi. Regulile și textele sunt în `content/epilogue.json`, iar calculul notelor e în `js/epilogue.mjs`.


După ultimul ecran al epilogului, pagina „Developarea” arată ce a ieșit la lumină după 22 decembrie: bilanțul victimelor după fiecare sursă, operațiunea „Trandafirul”, procesele de la Timișoara și condamnările definitive din 2008, decizia CEDO din 2013 și trimiterea în judecată a Dosarului Revoluției în 2019. Faptele din spate sunt F-3.10, F-4.7, F-8.5 și F-9.1–F-9.4; sursele lor stau în `content/history/facts.json`, nu pe ecran. Textul e mai scurt la Gimnaziu și stă în `content/epilogue.json`, la `development`.
### Testarea unui capitol

`?dev=true&chapter=3` deschide direct capitolul 3 (`chapter=0` deschide prologul), cu o salvare separată de cea normală. Zilele anterioare sunt marcate ca terminate. Alegerile preluate din zilele anterioare se pot da în adresă, de exemplu `&article=write&faces=face`. Meniu → Șterge tot progresul golește și salvarea de test, și pe cea normală.

### Imagini și sunet

Capitolul 1 are 20 de scene generate și o schiță în creion. La 18:00, din a doua vedere a casei parohiale, alege „Înapoi pe stradă” ca să revezi strada Cipariu și Piața Maria seara. Întoarce-te la casă pentru a continua. Schița apare în Cronologie și în fișa de arhivă.

Fișierele WebP sunt comune ambelor limbi. Prompturile, textele alternative și căile active se găsesc în `content/images.manifest.json`. Clădirile și vehiculele sunt interpretări artistice. Imaginile noi urmăresc cât mai fidel clădirile, vehiculele și decorul reale, după fotografii reale, nu după descrieri. Oamenii apar din spate, rar și parțial din lateral, fără fețe. Regulile complete sunt în `AGENTS.md` (local, ignorat de git). Fațada palatului de pe planșe diferă de modelul 3D de probă. Pentru uneltele media folosește Node.js 22+ și ImageMagick cu WebP (comanda `convert` sau variabila `MAGICK=magick`). Comenzile se rulează din rădăcină.

Fiecare loc are o ambianță sonoră din mai multe straturi: bucle (mulțime, vânt, motoare, o cameră liniștită) și sunete scurte, la intervale neregulate (pași, tuse, clopoțelul tramvaiului). Scenele sunt descrise în `content/audio.json`, iar motorul este `js/audio.js`. Un moment sau un loc alege scena prin câmpul `audio`. O acțiune poate avea propriul sunet prin câmpul `sound`. Sunetele sunt montaje din înregistrări reale CC0 și CC BY; câteva sunt sintetice. Nicio înregistrare nu este din decembrie 1989. Vocile și lozincile sunt neinteligibile, iar focurile se aud doar îndepărtat. Sursele și licențele sunt în `assets/audio/CREDITS.md`. Validatorul refuză un sunet fără fișier, fără credit sau nefolosit.

Generează imaginile pe rând. Înainte de următorul cadru, compară imaginea cu fotografiile locului și ale modelelor folosite în Timișoara în 1989, corectează eventualele neconcordanțe și salvează rezultatul. Verifică orientarea clădirilor, obiectelor și vehiculelor. Urmărește șinele pe sub tramvaiul Timiș 2 până dincolo de ambele capete. La troleibuzul DAC 117 E din Capitolul 3, urmărește cele două captatoare până la perechea de fire.

- `node tools/placeholders.mjs` reface doar substitutele.
- `node tools/generate-images.mjs --dry-run --only parish_house_0_evening` arată promptul complet fără apel API. Pentru schiță folosește `parish_house_0_sketch`.
- Pentru o imagine cu starea `planned` sau `placeholder`, poți genera după prompt în ChatGPT în limitele planului. Salvează rezultatul local și rulează `node tools/import-image.mjs ch2_maria_square_0_evening /cale/cadru.png`. Folosește doar imagini originale generate conform manifestului. Repetă pentru fiecare id. Importul convertește în WebP și actualizează manifestul.
- Opțional, pentru generare API facturată separat, setează `OPENAI_API_KEY` în mediul terminalului, niciodată în fișierele jocului. Testează cu `node tools/generate-images.mjs --only parish_house_0_evening`. Pentru toate imaginile rămase, inclusiv schița, rulează `node tools/generate-images.mjs`. Un id explicit poate suprascrie un rezultat existent.
- Verifică fiecare decupaj 16:9, anonimatul, concordanța între vederi și poziția poligoanelor din `content/chapters/ch1.json`. Nu modifica id-urile din salvări.

### Hartă și publicare

Planul cuprinde doar zona locurilor din joc (decupajul `CROP` din `tools/osm/build_base_map.py`) și e desenat la mărimea zoomului, ca liniile să rămână clare. Proiecția e în `map-meta.json`. Pe hartă nu apare text; mențiunea © OpenStreetMap contributors (ODbL) e în pagina Despre, cum cere licența. Coordonatele celor 13 locuri au fost verificate pe OpenStreetMap. `node tools/geocode-places.mjs` caută din nou toate locurile în Nominatim, rescrie coordonatele și resetează verificarea. Deschide `?dev=1&places=1` pe pagina jocului. Verifică punctele, corectează dacă este cazul și marchează manual `status` ca `verified` în `content/history/places.json`. Folosește tragere sau săgeți, + / − și butonul de centrare.

Pentru GitHub Pages publică pe ramura main și alege Settings → Pages → Deploy from a branch → main → / (root) → Save. Păstrează fișierul gol `.nojekyll`.

## English · Negative — Timișoara, December 1989

Static trial of the prologue, Chapters 1–7 and the epilogue. From the repository root run `python3 -m http.server 8000` or `npx serve .` and open the server address. No build, backend or API key is needed to play. Progress is saved in the browser (`localStorage`) after every step and stays there when the browser is closed; it is lost only in a private window or if the browser clears site data. A returning player goes straight to the resume screen. Menu → Delete all progress, after a confirmation, deletes every day, photo, notebook entry, the ending and the settings, and starts the game over. On a first visit, choose a language first. Settings let you change language and school level mid-game. Turn with A/D, the arrow keys or a swipe. Select a destination to move. Use Tab and Enter, Esc to close panels, 1–4 during conversations and ◎ to reveal hotspots. Use landscape orientation on tablets. Return to the first parish view to conduct interviews and advance time. Photos are optional.

The game runs in 2D on photo views by default. The Chapter 1 3D walking prototype, a street at 8:30, opens only with `?explore=3d` in the URL. It uses a local copy of Three.js with WebGL 2. Without WebGL 2 the game falls back to photo views.

### Morning 3D street

At 8:30, hold W until you reach the group on the right. Move with WASD and look with arrow keys or mouse drag. On a tablet hold an on-screen arrow and drag on the street to look around. Press E or tap the observation button near the parishioner in a burgundy scarf. Switch views with A/D or swipe. Press E to return to the pavement. After the conversation, use the first view to continue into the afternoon on the photo route.

Both routes share a save. Use a private window to try a fresh morning if your save is further along. The facades, stop, tram, cars and people are artistic reconstructions. Positions based on the present-day map © OpenStreetMap contributors (ODbL) need review. Render resolution decreases on slower devices. Three.js r180 and its MIT license are in `vendor/three`.

### Prologue

There is one film for the whole game: two rolls of 12 frames (`FILM` in `js/state.mjs`). Every photograph, and every frame spoiled or confiscated because of the Eye, comes out of the same supply. At the end of each day you see how many frames are left. When the film runs out, the day can still be finished: the validator reaches every ending without photographs.

Before the prologue, the “Timișoara, 1989” screen shows in about a minute what life was like then: rationed food and queues, cold homes and power cuts, two hours of television, the Securitate’s informers. The text is shorter at middle-school level. Every statement has a source (F-0.1, F-0.3–F-0.5). The screen can be skipped and reopened from Menu → About. Its texts live in `content/background.json`.

Period words (Securitate, militia, Patriotic Guards, first secretary, state of emergency, ration card, general strike…) are underlined in dialogues, cards, the timeline and archive records. Selecting one with the mouse, by touch or with the keyboard opens a short explanation without closing the dialogue. They are all in the notebook under “Words”. Explanations that state a fact cite its record in `facts.json`. The glossary lives in `content/history/glossary.json`; the validator checks its references and that every word appears in the game, in both languages.

Thursday evening, 14 December, before Chapter 1. In the newsroom Bârsan tells you the paper will print nothing about the pastor in Maria Square. In the food queue you choose whether to photograph the people, the empty shelves or nothing. At home Grandma repeats what a neighbour told her, while the television and the printed TV listings show how a claim gets confirmed. You hide the film, read the official paper and open your first archive file. There is no event ordering, since the evening has no dated moments. All six scenes and the sketch have been generated.

### Chapter 1 status

The photo route is playable through the ending in both languages and at both study levels. The 8:30 prototype adds a 3D street with wet paving, a shelter, a tram, two cars and a group outside the church. Look for the burgundy scarf and compare the witness account with your own observation in the notebook. Both routes use the same cards, photos and choices.

Remaining work includes reviewing the architecture and characters, checking coordinates, testing controls and performance on physical devices and deciding how much street exploration to keep in 3D after 8:30. Historical and classroom review and testing with the final audio on physical devices are still pending.

### Chapter 2 status

Saturday, 16 December, opens once Chapter 1 reaches its archive file. The Eye, trust, Bârsan’s article and the hiding place carry over. The photo route runs from Maria Square across Michelangelo Bridge to the County Party Committee, then down a side street to Ilona’s darkroom. You talk to Dragan, the tram driver, the Baptist churchgoer, the militiaman and Ilona, and decide whether the shouting youth’s face is in your photo. Rumours Z-1 and Z-2 stay rumours. Its nine scenes and the notebook sketch have generated images. There is no 3D route for this day yet. The County Committee is shown on the map at the Administrative Palace.

### Chapter 3 status

Sunday, 17 December, opens with a content warning. The route runs from the boulevard where soldiers parade to the Hotel Continental, where a witness brings news of the shooting in Liberty Square. At High school level you continue along Calea Girocului past the stopped tanks. At Middle school level the evening cuts straight to a black screen. At both levels you choose how to help a wounded man in a stairwell, with no injuries shown. In the morning you see the empty street, then hide the film at home. Photos are optional, and your notes of times and places become the day’s sources. All seven scenes and the sketch have been generated.

### Chapter 4 status

Monday, 18 December. You pass the army cordons and reach the guarded gate of the County Hospital. In the evening you are at the Cathedral, where the scene ends in text and sound. Later you meet Doina at the hospital and decide how to protect her when she hands you a copy from the register. In the corridor to the morgue you find a register with torn-out pages. At High school level you can also try the door, which raises the Eye sharply. The claim about the morgue stays unconfirmed. F-4.7 (Operation “Rose”) appears only in the epilogue. Seven scenes and the sketch are `planned`.

### Chapter 5 status

Tuesday, 19 December. At the ELBA gate you talk to Uncle Petru and to a worker from Electrotimiș. In the workshop you see the lorry in the yard, and two witnesses tell you the weapons were not handed over. At the newsroom the “man in the fur hat” is waiting. If you wrote Doina’s name in your notebook, he reads it. You decide whether to sign his statement. At home you find out what the search turned up: the sugar jar and the Chapter 2 film kept at home are lost, while the icon and the coat survive. Five scenes and the sketch are `planned`.

### Chapter 6 status

Wednesday, 20 December. You march in the workers’ column with Uncle Petru, and a young conscript tells you nobody is shooting any more. In front of the Opera, people have climbed onto the armoured carriers. In the foyer you decide what to give the organisers: your photographs (only if the film survived the search), the timeline from your notebook, or nothing. From beside the balcony you see the full square, with no portraits of the speakers. At High school level, two different crowd estimates produce a disputed claim. In the evening, Ceaușescu’s speech appears only as text with exact quotations, and you compare it with your notes. If you refused to sign the statement the day before, the day starts with the Eye at its maximum. Six scenes and the sketch are `planned`.

### Chapter 7 status

Thursday and Friday, 21–22 December. At the station you talk to a man brought by train from Oltenia, who was told Timișoara was full of hooligans. In Opera Square, people hand out bread to the newcomers, and some of them leave their clubs by the wall. In the evening you stand at the printing works gate. After a night told only in text, on the 22nd you pick up the manifesto “A căzut tirania!” in four languages and hear on the radio that Ceaușescu has fled. The news only becomes confirmed once you check it against the newsroom telex. Bârsan tells you: “Write.” At your desk you choose the headline, the quotations and the photographs. Dragan brings the rumour of “thousands dead” (Z-3), which you can refuse, mark as unconfirmed or publish. The shooting on the evening of the 22nd is only heard, without saying who is firing. Your choices carry over into the epilogue, which comes next. Nine scenes and the sketch are `planned`.

### Epilogue

A finished day is marked ✓ in the Chapters menu and can be played again. Only the notes, photographs and choices from that day are replaced, and the article in the epilogue is written again.

“What remains” opens from the end of Chapter 7 or from the Chapters menu. You pick 4–6 facts from your notebook across every day, each shown with its status (confirmed, unconfirmed, rumour), and 1–3 of the photographs that reached your desk. The free newsroom’s review gives three marks out of 10: accuracy, protecting people, and courage and persistence. Each mark lists its reasons: rumours printed, faces and names exposed, the statement, the search, people’s trust. One of four endings follows: The witness, The sensationalist, The one who burned the bridge, The silent one. Then come the lesson on inflated death tolls (shorter at middle-school level), the map of every place (select one to compare what you noted there with what the archive shows), an optional minute of silence with a candle drawn in code, and five questions. The epilogue has no new images. Rules and texts live in `content/epilogue.json`; the marks are worked out in `js/epilogue.mjs`.


After the epilogue's last screen, the “Developing” page shows what came to light after 22 December: the death toll according to each source, Operation “Rose”, the Timișoara trials and the final sentences of 2008, the 2013 ECHR ruling and the 2019 indictment in the Revolution Case. It rests on facts F-3.10, F-4.7, F-8.5 and F-9.1–F-9.4; their sources live in `content/history/facts.json`, not on screen. The text is shorter at middle-school level and lives in `content/epilogue.json`, under `development`.
### Testing a chapter

`?dev=true&chapter=3` opens Chapter 3 directly (`chapter=0` opens the prologue) on a save kept apart from the normal one. Earlier days count as finished. Carried-over choices can be set in the address, e.g. `&article=write&faces=face`. Menu → Delete all progress clears both the test save and the normal one.

### Media

Chapter 1 has 20 generated scenes and one pencil sketch. At 18:00, select “Back to the street” from the second parish house view to revisit Cipariu Street and Maria Square in the evening. Return to the house to continue. The sketch appears in the timeline and the archive file.

Both languages use the same WebP files. See `content/images.manifest.json` for prompts, alternative text and active paths. Buildings and vehicles are artistic reconstructions. New images follow the real buildings, vehicles and street furniture as closely as possible, based on real photographs rather than descriptions. People are seen from behind, rarely and partly from the side, never with faces. The full rules are kept locally in `AGENTS.md` (git-ignored). The palace façade in the images differs from the 3D prototype. Media tools require Node.js 22+ and ImageMagick with WebP (`convert` or set `MAGICK=magick`).

Each place has a layered soundscape: loops (a crowd, wind, engines, a quiet room) and short sounds at irregular intervals (steps, a cough, the tram bell). Scenes are described in `content/audio.json` and played by `js/audio.js`. A moment or a place picks its scene with the `audio` field. An action can have its own sound through the `sound` field. The sounds are mixes of real CC0 and CC BY recordings; a few are synthetic. No recording was made in December 1989. Voices and slogans are unintelligible and gunfire is only heard far away. Sources and licences are in `assets/audio/CREDITS.md`. The validator rejects a sound with no file or credit, or one that is not used.

Generate one image at a time. Before moving on, compare it with photographs of the site and of vehicles used in Timișoara in 1989, correct discrepancies and save the result. Check the orientation of buildings, objects and vehicles. Follow the tracks under the Timiș 2 tram and beyond both ends. In Chapter 3, trace both poles of the DAC 117 E trolleybus to their overhead wires.

- `node tools/placeholders.mjs` refreshes placeholders only.
- Print a prompt without spending API credits with `node tools/generate-images.mjs --dry-run --only parish_house_0_evening`. Use `parish_house_0_sketch` for the sketch. For a `planned` or `placeholder` entry, generate the image from its manifest prompt in ChatGPT within plan limits, then run `node tools/import-image.mjs ch2_maria_square_0_evening /path/frame.png` for each corresponding id.
- For separately billed API generation, set `OPENAI_API_KEY` in your terminal environment only. Use `node tools/generate-images.mjs --only parish_house_0_evening` for one image (overwrites that id) or `node tools/generate-images.mjs` for all remaining scenes and the sketch. Check the WebP crops, anonymity, continuity and hotspot alignment before release.

### Map and deployment

The plan covers only the area around the game's places (the `CROP` in `tools/osm/build_base_map.py`) and is drawn at the zoomed size so lines stay sharp. The projection is in `map-meta.json`. The map carries no text; the © OpenStreetMap contributors (ODbL) notice is on the About page, as the licence requires. The coordinates of all 13 places were checked against OpenStreetMap. Run `node tools/geocode-places.mjs` to replace coordinates via Nominatim and reset verification. Inspect `?dev=1&places=1`, adjust as necessary and set each reviewed entry to `verified` in `content/history/places.json`. Drag or use arrows, plus/minus and Centre. For GitHub Pages publish the root with the empty `.nojekyll` file and select Settings → Pages → Deploy from a branch → main → / (root) → Save.

## Teste / Tests

```sh
make tools          # o singură dată / once: Node, Playwright, Chromium → bin/
make test           # toate testele / every test
make test-content   # conținutul, în câteva secunde / content, in seconds
make test-chapters  # tests/chapter.py: prologul și Capitolele 1–7, 6 combinații, ~20 min / prologue and chapters 1–7, six combinations
make test-walk      # tests/walk.py: mersul 3D din Capitolul 1 / the 3D walk of chapter 1
```

`make tools` instalează versiunile fixate în `tools/requirements.txt` într-un mediu local, în `bin/`, care e ignorat de git. Nimic nu se instalează în sistem. `make clean-tools` șterge `bin/`. E nevoie doar de `python3` cu `venv` și de `make`. Testele pornesc singure serverul la `/negativul/`.

`make tools` installs the versions pinned in `tools/requirements.txt` into a local environment under `bin/`, which git ignores. Nothing is installed system-wide. `make clean-tools` removes `bin/`. Only `python3` with `venv` and `make` are required. The tests start their own server at `/negativul/`.
