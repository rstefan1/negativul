<div align="center">

# Negative

**Timișoara, December 1989. You are a reporter. What can you prove?**

An educational browser game about the Revolution in Timișoara, for middle and high school students.

[**▶ Play now**](https://rstefan1.github.io/negativul/) · [Română](README.md) · [Development](DEVELOPMENT.md) · [Licences](#licences)

<img src=".github/images/opera.jpg" width="840" alt="Game scene: people with cut-out flags on an armoured carrier in front of the Timișoara Opera">

</div>

## About

You are Andrei or Ana Mureșan, a reporter at a newspaper in Timișoara. Between 14 and 22 December 1989 you walk the city, talk to people, take photographs and write down what you saw. In the evening you decide what to write, what to hide and whom to protect.

The game does not ask you to memorise dates. It asks you to do a reporter's work: compare sources, tell testimony from rumour and answer for what you publish.

> [!IMPORTANT]
> The game deals with real events in which people died. Violence is not shown: it is told in text and heard only from far away.

## What you do

- **Check facts.** A claim is confirmed only with two independent sources or a document.
- **Photograph with care.** You have 24 frames for all the days. A face in the frame can put someone in danger.
- **Watch the Eye.** The Securitate's attention rises with what you do, and the consequences show the next day.
- **Earn or lose trust.** People tell you more or less, depending on how you treated them.
- **Write the article.** At the end, the newsroom marks it for accuracy, protecting people and courage. There are four endings.

<table>
  <tr>
    <td width="50%"><img src=".github/images/piata-maria.jpg" alt="A tram stopped by the crowd in Maria Square at night"><br><sub>Explore the place and choose what to photograph</sub></td>
    <td width="50%"><img src=".github/images/dialog.jpg" alt="Talking to a young woman with a flag on the Cathedral steps"><br><sub>Talk to witnesses</sub></td>
  </tr>
  <tr>
    <td><img src=".github/images/carnet.jpg" alt="The reporter's notebook, with unconfirmed claims and their sources"><br><sub>Compare sources in the notebook</sub></td>
    <td><img src=".github/images/harta.jpg" alt="Notebook sketch of Timișoara with 13 places circled in red"><br><sub>Follow the places on the map</sub></td>
  </tr>
</table>

<sub>The screenshots show the Romanian version. The whole game is also available in English.</sub>

## The days

| | Date | Title |
| --- | --- | --- |
| Prologue | 14 December | “The Golden Age” |
| Chapter 1 | 15 December | Candles in Maria Square |
| Chapter 2 | 16 December | “Down with Ceaușescu!” |
| Chapter 3 | 17 December | The day they opened fire |
| Chapter 4 | 18 December | The silent city |
| Chapter 5 | 19 December | The factories stop |
| Chapter 6 | 20 December | The first free city |
| Chapter 7 | 21–22 December | The free edition |
| Epilogue | after 22 December | What remains |

## What is history and what is story

| History | Story |
| --- | --- |
| The dates, times, places and events in the Archive, the glossary and the “Developing” page | The reporter, the characters, the conversations, the choices and the newspaper |

- **Facts have sources.** The 77 historical records cite their sources in [`facts.json`](content/history/facts.json). Most draw on the chronology of the Memorial of the Revolution 16–22 December 1989 Association.
- **Rumours stay rumours.** Where sources disagree, the game says so.
- **The images are not archive photographs.** They are reconstructions based on real photographs of the places. They do not show people's faces.
- **The sounds are not from 1989.** Voices are unintelligible and slogans appear only as text.

Found a historical mistake? [Open an issue](https://github.com/rstefan1/negativul/issues) and include the source.

## For teachers

- **Two levels.** Middle school has shorter texts and a gentler route on 17 December. High school has more sources and conflicting estimates.
- **Day by day.** Each chapter ends with an archive file. A finished day can be played again.
- **Easy to start in class.** No account or installation is needed.
- **No personal data.** Progress stays in the student's browser. The game has no advertising and does not track players.

Good questions to discuss: What did you see, and what were you told? What would you have published without a second source? Whom would your photograph have put in danger?

## Controls

| Action | Keyboard | Mouse or touch |
| --- | --- | --- |
| Look around | <kbd>A</kbd> <kbd>D</kbd> or <kbd>←</kbd> <kbd>→</kbd> | The ‹ › buttons or a swipe |
| Choose an action | <kbd>Tab</kbd>, then <kbd>Enter</kbd> | Click or tap |
| Choose a reply | <kbd>1</kbd>–<kbd>4</kbd> | Click or tap |
| Close a panel | <kbd>Esc</kbd> | The “Close” button |

On phones and tablets, hold the screen in landscape. The ◎ button shows or hides the points of interest.

**Accessibility:** full keyboard play, larger text, captions for sounds, reduced motion and a film effect that can be turned off. Language and level can be changed at any time from the menu.

## Run it locally

You need a static server. There is no build step.

```sh
git clone https://github.com/rstefan1/negativul.git
cd negativul
python3 -m http.server 8000
```

Open http://localhost:8000. Opening `index.html` directly from disk does not work.

The game is written in JavaScript, HTML and CSS, with no framework. See [DEVELOPMENT.md](DEVELOPMENT.md) for the project structure, tests and tools.

## Status

The game can be played from the prologue to the epilogue in Romanian and English. A review with a history teacher and trials on school computers and tablets come next.

## Licences

| What | Licence |
| --- | --- |
| Code: `js/`, `tools/`, `tests/`, `index.html`, `style.css`, `Makefile` | [MIT](LICENSE) |
| Story and texts: `content/`, `i18n/` | [CC BY-NC-SA 4.0](LICENSE-CONTENT) |
| Images: `assets/images/`, `assets/materials/`, `assets/grain.png`, `.github/images/` | [CC BY-NC-SA 4.0](LICENSE-CONTENT), with [reference photographs](assets/images/CREDITS.md) credited separately |
| Map: `assets/map/` | [CC BY-NC-SA 4.0](LICENSE-CONTENT) |
| Sound mixes: `assets/audio/` | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), made from [CC0 and CC BY recordings](assets/audio/CREDITS.md) |
| Fonts: `assets/fonts/` | SIL OFL 1.1: [Courier Prime](assets/fonts/courierprime-OFL.txt), [Caveat](assets/fonts/caveat-OFL.txt) |
| Three.js, for the 3D prototype: `vendor/three/` | [MIT](vendor/three/LICENSE) |

The full list is in [LICENSES.md](LICENSES.md).

**In short:** you may use, copy and adapt the game free of charge in schools, museums and non-commercial projects. Credit the author and keep the same licence for adapted content. For commercial use of the story or images, ask the author. Quotations from documents and the press remain their authors' own.

Suggested credit: *“Negative”, by Robert Ștefan, CC BY-NC-SA 4.0, https://github.com/rstefan1/negativul*
