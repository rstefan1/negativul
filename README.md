<div align="center">

<img src=".github/images/banner.jpg" alt="Negativul. Timișoara, December 1989. You are a reporter. What can you prove? A tram stopped by a crowd at night, framed as a strip of film.">

<h1>Negativul</h1>

**An educational game about the 1989 Revolution in Timișoara<br>and about the question every reader should ask: “How do you know?”**

For middle and high school students · In Romanian and English · Free for schools

[Overview](#overview) · [Method](#method) · [Historical basis](#historical-basis) · [In the classroom](#in-the-classroom) · [Play](#play) · [Licence and citation](#licence-and-citation)

</div>

## Overview

The Romanian Revolution began in Timișoara in December 1989, amid censorship, rumour and fear. Today's students were born long after it, and many know it only as a date to memorise. *Negativul* asks them to investigate it instead.

The player is a reporter at a local newspaper, from the food queues of 14 December to the first free edition of 21–22 December. Over eight chapters and an epilogue, they explore the city, question witnesses, compare accounts and decide what to publish. The game teaches two things at once: what happened in Timișoara, and how to establish what happened anywhere.

<table>
  <tr>
    <td width="25%" valign="top"><img src=".github/images/day-0.jpg" alt="People queue outside a nearly empty food shop"><br><b>14 December.</b> The food queues</td>
    <td width="25%" valign="top"><img src=".github/images/day-1.jpg" alt="A crowd with candles outside the parish house"><br><b>15 December.</b> The vigil</td>
    <td width="25%" valign="top"><img src=".github/images/day-4.jpg" alt="Candles and a flag on the Cathedral steps"><br><b>18 December.</b> The silent city</td>
    <td width="25%" valign="top"><img src=".github/images/day-6.jpg" alt="Opera Square full of people, seen from the balcony"><br><b>20 December.</b> The first free city</td>
  </tr>
</table>

## Method

Critical thinking is the central mechanic of the game.

<table>
  <tr>
    <td width="50%" valign="top"><img src=".github/images/explore.jpg" alt="Opera Square on 20 December: people with flags sit on an armoured carrier, with two actions to choose from"><br><b>Observation.</b> Players look for clues in the places where it happened.</td>
    <td width="50%" valign="top"><img src=".github/images/ask.jpg" alt="Dialogue with a young woman holding a flag on the Cathedral steps, with two possible replies"><br><b>Testimony.</b> What witnesses say depends on how they are treated.</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src=".github/images/check.jpg" alt="The verification board in the notebook, with one confirmed claim and one rumour, each with its sources"><br><b>Verification.</b> The notebook records who said what, and how they know it.</td>
    <td width="50%" valign="top"><img src=".github/images/map.jpg" alt="Illustrated map of Timișoara with 13 numbered places"><br><b>Context.</b> The map ties the notes to 13 real places.</td>
  </tr>
</table>

A claim counts as confirmed only if it rests on **two first-hand sources or a document**. Repeating what someone else said proves nothing. Four examples from the game:

| Claim | Source | Verdict |
| --- | --- | --- |
| “People in the crowd shout *Jos Ceaușescu!*” (“Down with Ceaușescu!”) | The tram driver, and the reporter's own hearing | **Confirmed** |
| “Ceaușescu has fled Bucharest by helicopter.” | The newsroom telex | **Confirmed** by a document |
| “There are 100,000 people in the square.” | Two men at the same window, who disagree | **Unconfirmed** |
| “There are thousands dead and mass graves in Timișoara.” | A neighbour, repeating a foreign radio station | **Rumour** |

Players may still print the rumour. The final article is judged on accuracy, courage and the protection of the people it names, and leads to one of four endings. The epilogue shows its consequences, and how invented figures reached real newspapers in 1989.

## Historical basis

- **Sources.** The game rests on [77 historical records](content/history/facts.json), each with its sources, and on 13 real places in Timișoara. Most records draw on the chronology of the Memorial of the Revolution 16–22 December 1989 Association.
- **Uncertainty.** Where sources disagree on a time or a number, the game says so.
- **Fiction.** The reporter, the characters, their conversations and the newspaper are invented. Only the in-game archive, the glossary and the “Developing” page present historical fact.
- **Images and sound.** The images are reconstructions based on real photographs of the places, not archive photographs. The sounds are not from 1989 either.
- **Ethics.** People died in these events. Violence is never shown: it is told in text and heard only from far away. No faces are recognisable.

## In the classroom

There are two levels, for middle school and for high school. Each chapter covers one stage of the events, ends with an archive file and can be replayed. The game has no accounts, advertising or tracking, and progress stays in the browser.

Three questions for discussion after a chapter:

1. What did you see for yourself, and what were you told?
2. What would you have published without a second source?
3. Whom could your photograph have put in danger?

## Play

The game runs locally, in a browser. It needs Python 3 and, once downloaded, no internet connection.

**Windows**

1. Install Python 3 from [python.org](https://www.python.org/downloads/windows/).
2. Download [the game](https://github.com/rstefan1/negativul/archive/refs/heads/master.zip), right-click the archive and choose **Extract All**.
3. Open the extracted folder that contains `index.html`. Click the address bar of the window, type `cmd` and press <kbd>Enter</kbd>.
4. Run:

   ```bat
   py -m http.server 8000
   ```

**macOS**

1. Install Python 3 from [python.org](https://www.python.org/downloads/macos/).
2. Download [the game](https://github.com/rstefan1/negativul/archive/refs/heads/master.zip). If the browser does not unzip it, double-click the archive.
3. Open **Terminal** and run:

   ```sh
   cd ~/Downloads/negativul-master
   python3 -m http.server 8000
   ```

**Linux** (Debian or Ubuntu)

```sh
sudo apt install python3 curl unzip
curl -L -o negativul.zip https://github.com/rstefan1/negativul/archive/refs/heads/master.zip
unzip negativul.zip
cd negativul-master
python3 -m http.server 8000
```

**Then, on any system,** open <http://localhost:8000>. Keep the terminal window open while you play. To play again, run only the last command, from the game folder. Double-clicking `index.html` does not work, because browsers block the game's files without a local server.

The game can be played entirely from the keyboard. Larger text, reduced motion and sound captions are available in the settings.

## Licence and citation

The code is under the [MIT licence](LICENSE). The story, texts, images and map are under [CC BY-NC-SA 4.0](LICENSE-CONTENT): schools, museums and other non-commercial projects may use and adapt them, with credit and under the same licence. Sounds, fonts and other components are listed in [LICENSES.md](LICENSES.md).

> Robert Ștefan, *Negativul*, 2026. CC BY-NC-SA 4.0. https://github.com/rstefan1/negativul

Historical corrections are especially welcome. Please [open an issue](https://github.com/rstefan1/negativul/issues) and cite your source.
