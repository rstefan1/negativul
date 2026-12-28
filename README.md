<div align="center">

<img src=".github/images/banner.jpg" alt="Negativul. Timișoara, December 1989. You are a reporter. What can you prove? A tram stopped by a crowd at night, framed as a strip of film.">

<h1>Negativul</h1>

**A browser game about the Timișoara Revolution, where every claim needs proof.**<br>
For middle and high school students, and for anyone curious about December 1989.

[![Play on your computer](https://img.shields.io/badge/▶_Play_on_your_computer-922e20?style=for-the-badge)](#play-on-your-computer)

![Languages: Romanian and English](https://img.shields.io/badge/languages-Romanian_|_English-172624)
[![Code licence: MIT](https://img.shields.io/badge/code-MIT-172624)](LICENSE)
[![Content licence: CC BY-NC-SA 4.0](https://img.shields.io/badge/content-CC_BY--NC--SA_4.0-172624)](LICENSE-CONTENT)

[Play](#play-on-your-computer) · [How it plays](#how-it-plays) · [The days](#day-by-day) · [History](#what-is-real) · [Classroom](#in-the-classroom) · [Development](#development) · [Licences](#licences)

</div>

## Why this game

In December 1989, a vigil to stop the eviction of a pastor grew into the uprising that began the Romanian Revolution. On 17 December, troops opened fire on the people of Timișoara. Five days later, Nicolae Ceaușescu fled Bucharest.

The Timișoara trial recorded **72 people killed** by gunfire between 17 and 20 December. The figure that spread through the press and by word of mouth was **4,632**.

*Negativul* takes place in the gap between those two numbers. You are Andrei or Ana Mureșan, a reporter at a local newspaper. You walk the city, talk to people, take photographs and decide what is solid enough to print, and whom it could hurt.

> [!IMPORTANT]
> The game deals with real events in which people died. Violence is never shown: it is told in text and heard only from far away.

## Play on your computer

The game runs locally, in your browser. You need Python 3 and [the game archive](https://github.com/rstefan1/negativul/archive/refs/heads/master.zip) (about 34 MB).

### Windows

1. Install Python 3 from [python.org](https://www.python.org/downloads/windows/).
2. Download [the game archive](https://github.com/rstefan1/negativul/archive/refs/heads/master.zip), right-click it and choose **Extract All**.
3. Open the extracted folder, down to the one that contains `index.html`. Click the address bar of the window, type `cmd` and press <kbd>Enter</kbd>.
4. In the window that opens, run:

   ```bat
   py -m http.server 8000
   ```

### macOS

1. Install Python 3 from [python.org](https://www.python.org/downloads/macos/).
2. Download [the game archive](https://github.com/rstefan1/negativul/archive/refs/heads/master.zip). If your browser does not unzip it, double-click it.
3. Open **Terminal** and run:

   ```sh
   cd ~/Downloads/negativul-master
   python3 -m http.server 8000
   ```

### Linux

Most distributions already include Python 3. On Debian or Ubuntu, this installs everything you need:

```sh
sudo apt install python3 curl unzip
```

Then download and start the game:

```sh
curl -L -o negativul.zip https://github.com/rstefan1/negativul/archive/refs/heads/master.zip
unzip negativul.zip
cd negativul-master
python3 -m http.server 8000
```

### Then, on any system

Open <http://localhost:8000> in your browser. Keep the terminal window open while you play, and press <kbd>Ctrl</kbd>+<kbd>C</kbd> in it to stop the game. To play again, only the last command is needed, run from the game folder.

Opening `index.html` with a double click does not work: browsers block the game's files without a local server. Once downloaded, the game needs no internet connection.

## How it plays

<table>
  <tr>
    <td width="50%" valign="top"><img src=".github/images/explore.jpg" alt="Opera Square on 20 December: people with flags sit on an armoured carrier, with two actions to choose from"><br><b>Explore.</b> Look for clues in the places where it happened.</td>
    <td width="50%" valign="top"><img src=".github/images/ask.jpg" alt="Dialogue with a young woman holding a flag on the Cathedral steps, with two possible replies"><br><b>Ask.</b> What people tell you depends on how you treat them.</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src=".github/images/check.jpg" alt="The verification board in the notebook, with one confirmed claim and one rumour, each with its sources"><br><b>Check.</b> The notebook shows who said what, and what they stand to gain.</td>
    <td width="50%" valign="top"><img src=".github/images/map.jpg" alt="Hand-drawn map of Timișoara with 13 numbered places"><br><b>Connect.</b> The map ties your notes to 13 real places.</td>
  </tr>
</table>

### One rule: two sources or a document

These claims, sources and verdicts come from the game:

| What you hear | Who says it | Verdict in your notebook |
| --- | --- | --- |
| “People in the crowd shout *Jos Ceaușescu!*” | The tram driver, and you heard it yourself | **Confirmed** |
| “Ceaușescu has fled Bucharest by helicopter.” | The newsroom telex | **Confirmed** by a document |
| “There are 100,000 people in the square.” | Two men at the same window, who disagree | **Unconfirmed**, sources disagree |
| “There are thousands dead and mass graves in Timișoara.” | A neighbour, repeating a foreign radio station | **Rumour** |

You can still print the rumour. The epilogue will show you what that does.

### Every choice has a price

- **24 frames** of film have to last for all the days. A face in the frame can put someone in danger.
- **The Eye** is the Securitate's attention. It rises with what you do, and the consequences arrive the next day.
- **Trust** is earned or lost in every conversation.
- **The article** is marked for accuracy, protecting people and courage. It leads to one of four endings.

## Day by day

<table>
  <tr>
    <td width="25%" valign="top"><img src=".github/images/day-0.jpg" alt="People queue outside a nearly empty food shop"><br><b>14 December</b><br>“The Golden Age”</td>
    <td width="25%" valign="top"><img src=".github/images/day-1.jpg" alt="A crowd with candles outside the parish house"><br><b>15 December</b><br>Candles in Maria Square</td>
    <td width="25%" valign="top"><img src=".github/images/day-2.jpg" alt="Maria Square on the evening of 16 December"><br><b>16 December</b><br>“Down with Ceaușescu!”</td>
    <td width="25%" valign="top"><img src=".github/images/day-3.jpg" alt="Soldiers march down a boulevard, seen from behind"><br><b>17 December</b><br>The day they opened fire</td>
  </tr>
  <tr>
    <td width="25%" valign="top"><img src=".github/images/day-4.jpg" alt="Candles and a flag on the Cathedral steps"><br><b>18 December</b><br>The silent city</td>
    <td width="25%" valign="top"><img src=".github/images/day-5.jpg" alt="Workers gathered at the ELBA factory gate"><br><b>19 December</b><br>The factories stop</td>
    <td width="25%" valign="top"><img src=".github/images/day-6.jpg" alt="Opera Square full of people, seen from the balcony"><br><b>20 December</b><br>The first free city</td>
    <td width="25%" valign="top"><img src=".github/images/day-7.jpg" alt="People read a manifesto in front of the Opera"><br><b>21–22 December</b><br>The free edition</td>
  </tr>
</table>

An epilogue, *What remains*, follows: you write your article, see what it did, and compare your notes with the archive.

## What is real

| History | Fiction |
| --- | --- |
| The dates, times, places and events in the Archive, the glossary and the “Developing” page | The reporter, the characters, the conversations, the choices and the newspaper |

- **Every fact has a source.** The [77 historical records](content/history/facts.json) cite theirs. Most draw on the chronology of the Memorial of the Revolution 16–22 December 1989 Association.
- **Doubt stays visible.** Where sources disagree on a time or a number, the game says so.
- **The images are reconstructions**, not archive photographs. They are based on real photographs of the places and show no faces.
- **The sounds are not from 1989.** Voices are unintelligible, and slogans appear only as text.

## In the classroom

- **Two levels.** Middle school has shorter texts and a gentler route on 17 December. High school adds more sources and conflicting estimates.
- **One stage at a time.** Each chapter ends with an archive file and can be replayed once finished.
- **Runs locally.** Each computer needs [the game folder and Python 3](#play-on-your-computer). There are no accounts, and no internet connection is needed while playing.
- **No personal data.** Progress stays in the student's browser. There are no ads and no tracking.

Three questions to start the discussion:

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

The whole game can be played from the keyboard. Settings include larger text, reduced motion, captions for sounds and a switch for the film effect. On phones and tablets, hold the screen horizontally.

## Development

Plain JavaScript modules, HTML and CSS. No framework, no build step, no backend. Any static server will do, as in [Play on your computer](#play-on-your-computer).

<details>
<summary><b>Project structure</b></summary>

| Path | Content |
| --- | --- |
| `js/game.js`, `js/state.mjs` | Screens and input; rules for time, trust, the Eye, film and evidence |
| `content/chapters/` | One JSON file per chapter: places, dialogues, choices |
| `content/history/` | Facts with sources, places, glossary |
| `i18n/` | Interface texts in Romanian and English |
| `assets/` | Images, sounds, map, fonts |
| `tools/`, `tests/` | Content validator and browser tests |

</details>

<details>
<summary><b>Tests</b></summary>

You need `make` and Python 3. Everything is installed into `bin/`, which Git ignores.

```sh
make tools          # once: Node, Playwright and Chromium
make test-content   # seconds: sources, both languages, credits, order of events
make test-chapters  # about 20 minutes: plays every chapter in a browser
```

`make test-content` also explores every reachable state of every chapter, so that no choice leads to a dead end.

</details>

To jump straight to a chapter while testing, add `?dev=true&chapter=3` to the address. It uses a separate save.

## Status and contributing

The game is complete from prologue to epilogue, in both languages. Next come a review with a history teacher and trials on school computers and tablets.

**Found a historical mistake?** That is the most useful thing you can report. [Open an issue](https://github.com/rstefan1/negativul/issues) and include your source. Bug reports and classroom feedback are welcome too.

## Licences

| Component | Licence |
| --- | --- |
| Code | [MIT](LICENSE) |
| Story, texts, images and map | [CC BY-NC-SA 4.0](LICENSE-CONTENT) · [reference photographs](assets/images/CREDITS.md) |
| Sound mixes | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) · [recordings used](assets/audio/CREDITS.md) |
| Fonts | SIL OFL 1.1 · [Courier Prime](assets/fonts/courierprime-OFL.txt), [Caveat](assets/fonts/caveat-OFL.txt) |
| Three.js, for the 3D prototype | [MIT](vendor/three/LICENSE) |

Schools, museums and other non-commercial projects may use, copy and adapt the game free of charge, with credit and under the same licence. For commercial use of the story, texts, images or map, ask the author. Quotations from documents and the press remain their authors' own. [LICENSES.md](LICENSES.md) lists the files under each licence.

> **Suggested credit:** “Negativul”, by Robert Ștefan, CC BY-NC-SA 4.0, https://github.com/rstefan1/negativul
