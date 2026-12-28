<div align="center">

# Negativul

### Timișoara, December 1989. You are a reporter. What can you prove?

An educational game about the Revolution in Timișoara, for middle and high school students.<br>
Free to play in the browser, in Romanian and English.

[![Play now](https://img.shields.io/badge/▶_Play_now-8c2f24?style=for-the-badge)](https://rstefan1.github.io/negativul/)

[How to play](#how-to-play) · [For teachers](#for-teachers) · [Licences](#licences)

<img src=".github/images/opera.jpg" width="880" alt="Game scene: people with cut-out flags on an armoured carrier in front of the Timișoara Opera">

</div>

## About

You are Andrei or Ana Mureșan, a reporter at a newspaper in Timișoara. Between 14 and 22 December 1989 you walk the city, talk to people, take photographs and write down what you saw. In the evening you decide what to write, what to hide and whom to protect.

*Negativul* is Romanian for “the negative”, as in photographic film. The game does not ask you to memorise dates. It asks you to do a reporter's work: compare sources, tell testimony from rumour and answer for what you publish.

> [!IMPORTANT]
> The game deals with real events in which people died. Violence is not shown: it is told in text and heard only from far away.

## How to play

<table>
  <tr>
    <td width="50%" valign="top"><img src=".github/images/piata-maria.jpg" alt="A tram stopped by the crowd in Maria Square at night"><br><b>Explore.</b> Look for clues in the places where the events happened.</td>
    <td width="50%" valign="top"><img src=".github/images/dialog.jpg" alt="Talking to a young woman with a flag on the Cathedral steps"><br><b>Ask.</b> Witnesses tell you more or less, depending on how you treat them.</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src=".github/images/carnet.jpg" alt="The reporter's notebook, with unconfirmed claims and their sources"><br><b>Check.</b> The notebook shows what each source supports and what is still unconfirmed.</td>
    <td width="50%" valign="top"><img src=".github/images/harta.jpg" alt="Notebook sketch of Timișoara with 13 places circled in red"><br><b>Find your way.</b> The map links your notes to the places and to the archive.</td>
  </tr>
</table>

<sub>The screenshots show the Romanian version. The whole game is also available in English.</sub>

Four rules give weight to every choice:

| Rule | What it means |
| --- | --- |
| **Evidence** | A claim is confirmed only with two independent sources or a document. |
| **Film** | You have 24 frames for all the days. A face in the frame can put someone in danger. |
| **The Eye** | The Securitate's attention rises with what you do, and the consequences show the next day. |
| **The article** | At the end, the newsroom marks accuracy, protecting people and courage. There are four endings. |

## The story, day by day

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

## History and fiction

| History | Fiction |
| --- | --- |
| The dates, times, places and events in the Archive, the glossary and the “Developing” page | The reporter, the characters, the conversations, the choices and the newspaper |

- **Facts have sources.** The [77 historical records](content/history/facts.json) cite their sources. Most draw on the chronology of the Memorial of the Revolution 16–22 December 1989 Association.
- **Rumours stay rumours.** Where sources disagree, the game says so.
- **The images are reconstructions**, not archive photographs. They are based on real photographs of the places and do not show people's faces.
- **The sounds are not from 1989.** Voices are unintelligible and slogans appear only as text.

## For teachers

- **Two levels.** Middle school has shorter texts and a gentler route on 17 December. High school has more sources and conflicting estimates.
- **Suited to separate lessons.** Each chapter covers one stage and ends with an archive file. A finished chapter can be played again.
- **No preparation.** The game opens from a link, with no account and no installation.
- **No personal data.** Progress stays in the student's browser. The game has no advertising and does not track players.

**Questions for class discussion**

1. What did you see with your own eyes, and what were you told?
2. What would you have published without a second source?
3. Whom would your photograph have put in danger?

## Controls and accessibility

| Action | Keyboard | Mouse or touch |
| --- | --- | --- |
| Look around | <kbd>A</kbd> <kbd>D</kbd> or <kbd>←</kbd> <kbd>→</kbd> | The ‹ › buttons or a swipe |
| Choose an action | <kbd>Tab</kbd>, then <kbd>Enter</kbd> | Click or tap |
| Choose a reply | <kbd>1</kbd>–<kbd>4</kbd> | Click or tap |
| Close a panel | <kbd>Esc</kbd> | The “Close” button |

The ◎ button shows or hides the points of interest. On phones and tablets, hold the screen horizontally.

The whole game can be played from the keyboard. In the settings you can enlarge the text, reduce motion and turn off the film effect. Sounds have captions. Language and level can be changed at any time from the menu.

## Running locally

The game is a static site written in JavaScript, HTML and CSS, with no framework and no build step. All you need is a static server:

```sh
git clone https://github.com/rstefan1/negativul.git
cd negativul
python3 -m http.server 8000
```

Then open http://localhost:8000. Opening `index.html` directly from disk does not work.

The chapters and historical records are JSON files in `content/`, and the interface texts are in `i18n/`. After changing them, run the checks (you need `make` and Python 3):

```sh
make tools          # once: installs the test tools into bin/
make test-content   # validates the content, in seconds
```

## Status and contributions

The game can be played from the prologue to the epilogue in Romanian and English. A review with a history teacher and trials on school computers and tablets come next.

Found a historical mistake or a problem in the game? [Open an issue](https://github.com/rstefan1/negativul/issues). For historical corrections, please include the source.

## Licences

| Component | Licence |
| --- | --- |
| Code | [MIT](LICENSE) |
| Story, texts, images and map | [CC BY-NC-SA 4.0](LICENSE-CONTENT) · [reference photographs](assets/images/CREDITS.md) |
| Sound mixes | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) · [recordings used](assets/audio/CREDITS.md) |
| Fonts | SIL OFL 1.1 · [Courier Prime](assets/fonts/courierprime-OFL.txt), [Caveat](assets/fonts/caveat-OFL.txt) |
| Three.js, for the 3D prototype | [MIT](vendor/three/LICENSE) |

The files covered by each licence are listed in [LICENSES.md](LICENSES.md).

You may use, copy and adapt the game free of charge in schools, museums and other non-commercial projects. Credit the author and keep the same licence for adapted content. For commercial use of the story, texts, images or map, ask the author. Quotations from documents and the press remain their authors' own.

> **Suggested credit:** “Negativul”, by Robert Ștefan, CC BY-NC-SA 4.0, https://github.com/rstefan1/negativul
