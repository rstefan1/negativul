<div align="center">

# Negativul

**Timișoara, decembrie 1989. Ești reporter. Ce poți dovedi?**

Joc educativ în browser despre Revoluția de la Timișoara, pentru elevi de gimnaziu și de liceu.

[**▶ Joacă acum**](https://rstefan1.github.io/negativul/) · [English](README.en.md) · [Dezvoltare](DEVELOPMENT.md) · [Licențe](#licențe)

<img src=".github/images/opera.jpg" width="840" alt="Scenă din joc: oameni cu steaguri decupate pe un blindat, în fața Operei din Timișoara">

</div>

## Despre joc

Ești Andrei sau Ana Mureșan, reporter la un ziar din Timișoara. Între 14 și 22 decembrie 1989 mergi prin oraș, vorbești cu oamenii, faci fotografii și notezi ce ai văzut. Seara hotărăști ce scrii, ce ascunzi și pe cine protejezi.

Jocul nu cere să ții minte date. Te pune să faci ce face un reporter: compari sursele, deosebești o mărturie de un zvon și răspunzi pentru ce publici.

> [!IMPORTANT]
> Jocul tratează evenimente reale în care au murit oameni. Violența nu este arătată: se citește în text și se aude doar din depărtare.

## Ce faci în joc

- **Verifici informații.** O afirmație devine confirmată numai dacă ai două surse independente sau un document.
- **Fotografiezi cu măsură.** Ai 24 de cadre pentru toate zilele. O față în cadru poate pune pe cineva în pericol.
- **Ai grijă la Ochi.** Atenția Securității crește după ce faci, iar urmările se văd a doua zi.
- **Câștigi sau pierzi încredere.** Oamenii spun mai mult sau mai puțin, după cum te-ai purtat cu ei.
- **Scrii articolul.** La final, redacția îl notează pentru exactitate, protecția oamenilor și curaj. Există patru finaluri.

<table>
  <tr>
    <td width="50%"><img src=".github/images/piata-maria.jpg" alt="Tramvai oprit de mulțime în Piața Maria, seara"><br><sub>Explorezi locul și alegi ce fotografiezi</sub></td>
    <td width="50%"><img src=".github/images/dialog.jpg" alt="Dialog cu o tânără cu steag, pe treptele Catedralei"><br><sub>Vorbești cu martorii</sub></td>
  </tr>
  <tr>
    <td><img src=".github/images/carnet.jpg" alt="Carnetul reporterului, cu afirmații neconfirmate și sursele lor"><br><sub>Compari sursele în carnet</sub></td>
    <td><img src=".github/images/harta.jpg" alt="Harta Timișoarei din carnet, cu 13 locuri încercuite în roșu"><br><sub>Urmărești locurile pe hartă</sub></td>
  </tr>
</table>

## Zilele

| | Data | Titlu |
| --- | --- | --- |
| Prolog | 14 decembrie | „Epoca de aur” |
| Capitolul 1 | 15 decembrie | Lumânările din Piața Maria |
| Capitolul 2 | 16 decembrie | „Jos Ceaușescu!” |
| Capitolul 3 | 17 decembrie | Ziua în care s-a tras |
| Capitolul 4 | 18 decembrie | Orașul tăcut |
| Capitolul 5 | 19 decembrie | Fabricile se opresc |
| Capitolul 6 | 20 decembrie | Primul oraș liber |
| Capitolul 7 | 21–22 decembrie | Ediția liberă |
| Epilog | după 22 decembrie | Ce rămâne |

## Ce e istorie și ce e poveste

| Istorie | Poveste |
| --- | --- |
| Datele, orele, locurile și evenimentele din Arhivă, din glosar și din pagina „Developarea” | Reporterul, personajele, conversațiile, alegerile și ziarul |

- **Faptele au surse.** Cele 77 de fișe istorice citează sursele în [`facts.json`](content/history/facts.json). Cele mai multe pornesc de la cronologia Asociației Memorialul Revoluției 16–22 Decembrie 1989.
- **Zvonurile rămân zvonuri.** Unde sursele se contrazic, jocul spune acest lucru.
- **Imaginile nu sunt fotografii de arhivă.** Sunt reconstituiri care pornesc de la fotografii reale ale locurilor. Nu arată fețele oamenilor.
- **Sunetele nu sunt din 1989.** Vocile nu se pot înțelege, iar lozincile apar numai ca text.

Ai găsit o greșeală istorică? [Deschide o sesizare](https://github.com/rstefan1/negativul/issues) și adaugă sursa.

## Pentru profesori

- **Două niveluri.** Gimnaziu are texte mai scurte și un traseu mai blând în ziua de 17 decembrie. Liceu are mai multe surse și estimări contradictorii.
- **Pe zile.** Fiecare capitol se încheie cu o fișă de arhivă. O zi terminată se poate juca din nou.
- **Pornește ușor în clasă.** Nu cere cont sau instalare.
- **Fără date personale.** Progresul rămâne în browserul elevului. Jocul nu are reclame și nu urmărește jucătorii.

Întrebări bune pentru discuție: Ce ai văzut și ce ți s-a povestit? Ce ai fi publicat fără a doua sursă? Pe cine ar fi pus în pericol fotografia ta?

## Comenzi

| Acțiune | Tastatură | Mouse sau ecran tactil |
| --- | --- | --- |
| Întoarce privirea | <kbd>A</kbd> <kbd>D</kbd> sau <kbd>←</kbd> <kbd>→</kbd> | Butoanele ‹ › sau glisare |
| Alege o acțiune | <kbd>Tab</kbd>, apoi <kbd>Enter</kbd> | Clic sau atingere |
| Alege o replică | <kbd>1</kbd>–<kbd>4</kbd> | Clic sau atingere |
| Închide un panou | <kbd>Esc</kbd> | Butonul „Închide” |

Pe telefon și tabletă, ține ecranul pe orizontală. Butonul ◎ arată sau ascunde punctele de interes.

**Accesibilitate:** joc complet din tastatură, text mărit, subtitrări pentru sunete, mișcare redusă și efect de film care se poate opri. Limba și nivelul se schimbă oricând din meniu.

## Rulare locală

Ai nevoie de un server static. Nu există pas de build.

```sh
git clone https://github.com/rstefan1/negativul.git
cd negativul
python3 -m http.server 8000
```

Deschide http://localhost:8000. Fișierul `index.html` nu funcționează deschis direct de pe disc.

Jocul e scris în JavaScript, HTML și CSS, fără framework. Structura proiectului, testele și uneltele sunt descrise în [DEVELOPMENT.md](DEVELOPMENT.md).

## Stadiu

Jocul se poate parcurge de la prolog la epilog, în română și engleză. Urmează revizia cu un profesor de istorie și proba pe calculatoare școlare și tablete.

## Licențe

| Ce | Licență |
| --- | --- |
| Codul: `js/`, `tools/`, `tests/`, `index.html`, `style.css`, `Makefile` | [MIT](LICENSE) |
| Povestea și textele: `content/`, `i18n/` | [CC BY-NC-SA 4.0](LICENSE-CONTENT) |
| Imaginile: `assets/images/`, `assets/materials/`, `assets/grain.png`, `.github/images/` | [CC BY-NC-SA 4.0](LICENSE-CONTENT), cu [fotografiile de referință](assets/images/CREDITS.md) menționate separat |
| Harta: `assets/map/` | [CC BY-NC-SA 4.0](LICENSE-CONTENT) |
| Montajele sonore: `assets/audio/` | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), din [înregistrări CC0 și CC BY](assets/audio/CREDITS.md) |
| Fonturile: `assets/fonts/` | SIL OFL 1.1: [Courier Prime](assets/fonts/courierprime-OFL.txt), [Caveat](assets/fonts/caveat-OFL.txt) |
| Three.js, pentru prototipul 3D: `vendor/three/` | [MIT](vendor/three/LICENSE) |

Lista completă este în [LICENSES.md](LICENSES.md).

**Pe scurt:** poți folosi, copia și adapta jocul gratuit la școală, în muzee și în proiecte necomerciale. Menționează autorul și păstrează aceeași licență pentru conținutul adaptat. Pentru folosirea comercială a poveștii sau a imaginilor, cere acordul autorului. Citatele din documente și din presă rămân ale autorilor lor.

Mențiune sugerată: *„Negativul”, de Robert Ștefan, CC BY-NC-SA 4.0, https://github.com/rstefan1/negativul*
