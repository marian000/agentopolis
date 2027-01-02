# Wireframe: cazuri scurte. Versoul

- **Data:** 2 ianuarie 2027
- **Stare:** wireframe jucabil, în engleză. Așteaptă să fie jucat de autor.
- **Unde e:** [artefactul cu toate wireframe-urile](https://claude.ai/artifact/TBBCVD3iqCWgs9ESmsMLwD), pagina „Short cases”. E privat.
- **Planul:** [cazuri scurte](../plan/fde-short-cases.md), pasul F13a.

Firma, oamenii și cifrele sunt inventate. Regulile de aici sunt doar ale wireframe-ului.

## Ce se joacă

Fairview Title a citit cu un program 40.000 de acte de proprietate. Lorraine e mulțumită: 97% încredere, în medie. Naomi a dat din întâmplare peste două acte greșite. Vineri arhiva pleacă în depozit.

| Ecran | Ce faci |
|---|---|
| 1. 97% sure, on average | Citești ce cred Lorraine, Naomi și Walt |
| 2. Two deeds, three places | Compari hârtia, scanarea și registrul |
| 3. Turn the paper over | Clauza e pe verso. Fișierul are o singură imagine |
| 4. Which deed next? | Compui următoarea cerere: ce rămâne la fel, ce se schimbă |
| 5. One Fairview: the ink is missing too | Prima partidă, după al treilea act |
| 6. The other Fairview: the ink is there | A doua partidă, după aceeași cerere |
| 7. Which crates stay? | Spui cauza, păstrezi șase lăzi din 24, alegi scrisoarea |
| 8. What you can say, and what was true | Ce știi și ce s-a întâmplat, separat |
| 9. The second time | Finalul celeilalte partide, cu cererile tale de data trecută |

Fiecare ecran pornește dintr-un moment al partidei și se joacă mai departe.

## Reguli

- Trei scanere, opt jumătăți de zi, 24 de lăzi. Walt poate coborî de patru ori.
- O cerere pornește de la un act deschis. Patru lucruri se pot schimba: ce e pe verso, scanerul, ora, cum e scrisă fața.
- Jocul notează singur doar ce ai deschis și nu spune niciodată ce nu se potrivește.
- Registrul citește corect orice imagine primește.
- Setările scanerelor vin luni, după ce ai ales.

| | Prima partidă | A doua |
|---|---|---|
| Cauza | Scanerul 2 era pe o singură față | Toate trei aruncau paginile care păreau goale |
| Când | luni după-amiază – miercuri după-amiază | marți după-amiază – miercuri dimineață |
| Lăzi atinse | 5 | 6 |
| Clauze pierdute | 105 | 54 |

## Ce am verificat

- Primele două acte sunt identice în ambele partide.
- Cine alege bine află cauza din una sau două cereri, în ambele. Cine cere mereu acte cu creion, de la același scaner, nu o află în a doua, oricât ar cere.
- Trei partide întregi prin clicuri, la 1440×900, 1280×720, 768×1024 și 375×812, fără text tăiat, derulare laterală sau erori.

Verificarea a fost făcută pe fișierele locale. Paginile din artefact nu au fost deschise după actualizare. Nimeni nu l-a jucat încă.

## Ce am schimbat față de plan

Planul arăta setările mașinii înainte de alegerea lăzilor. Atunci lăzile s-ar fi ales singure. Acum setările vin luni, după ce pleacă camionul.

## Ce a schimbat Codex

| Ce era | Ce a rămas |
|---|---|
| Finalul spunea „știai ce s-a întâmplat” | „Explicația ta se potrivește cu ce ai găsit” |
| Doar cerneala conta ca dovadă | Și un verso pierdut de alt scaner |
| „Nimeni nu ia cerneala drept pagină goală” | Un prag foarte strict ar putea. Așa scrie și la Epson |
| Clauzele pierdute, ca un fapt aflat | „Numărate de joc, nu de ceva ce puteai deschide” |
| Aflai de lăzi abia la sfârșit | Walt spune de la început: 24 de lăzi, loc pentru șase |
| „Nu contează ce e pe verso” aducea mereu un verso gol | Opțiunea a fost scoasă |
| Finalul zicea că primul răspuns a fost altul, fără să verifice | Compară cele două partide înainte să spună |

## Ce rămâne slab

- **Lăzile judecă marginile, nu cauza.** Cine ține câte ceva din fiecare poveste poate salva tot fără să știe ce s-a întâmplat. De aceea finalul judecă separat cauza, dovada și lăzile.
- „Cerneală” stă printre opțiuni, sub „Change”. E neutră, dar cine apasă la întâmplare dă peste ea.
- Dacă al patrulea act chiar e altul în a doua partidă se vede doar jucând.
