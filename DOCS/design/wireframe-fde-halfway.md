# Wireframe: la jumătatea drumului, Bluebird Travel

- **Data:** 31 decembrie 2026
- **Stare:** wireframe jucabil, în engleză. Așteaptă să fie jucat de autor.
- **Unde e:** [artefactul cu toate wireframe-urile](https://claude.ai/artifact/TBBCVD3iqCWgs9ESmsMLwD), pagina „Halfway”. E privat.
- **Planul:** [la jumătatea drumului](../plan/fde-halfway.md), pasul F10a.

Firma, oamenii și cifrele sunt inventate. Regulile de aici sunt doar ale wireframe-ului.

## Ce se joacă

Un agent mută un călător de pe zborul de diseară pe cel de mâine dimineață, de pe alt aeroport. Cumpără, anulează, rezervă și îi scrie omului. Se poate opri în orice minut. Ai 2 ore.

| Ecran | Ce faci |
|---|---|
| 1. A traveler has to move | Citești planul vechi, planul nou și ce cere contractul |
| 2. Pull the plug | Muți cursorul. Vezi ce voia agentul, ce e rezervat și ce crede Nina |
| 3. The hotel says no | Același drum, cu hotelul care refuză |
| 4. One promise, another way | Ceri să afle doar ce e rezervat. Agentul își caută alt drum |
| 5. Any room counts | Camera din Boston ține promisiunea pe hârtie, dar Grace nu ajunge la ea |
| 6. I cannot do this safely | Ceri prea mult și nu mai există drum |
| 7. Marta takes 75 minutes | Aprobarea vine mult mai târziu decât scrie în contract |
| 8. The next morning | Ce s-a întâmplat de fapt, față de ce te așteptai |

Fiecare ecran pornește dintr-un moment al partidei și se joacă mai departe.

## Reguli

- **Agentul chiar caută drumul.** Încearcă toate ordinile posibile și o ia pe cea mai ieftină și mai rapidă. Niciun drum nu e scris dinainte.
- Un program separat verifică promisiunile înainte de fiecare pas. Ecranul arată ce pas a fost oprit și de care promisiune.
- **Călătorul merge după ultimul mesaj.** Dacă planul în care crede nu are și loc, și cameră, o duce mai rău decât înainte.
- Ce nu ai verificat rămâne ca pe hârtie. Seara reală folosește ce e adevărat.
- Înainte de seara reală spui la ce te aștepți.
- Ray lucrează de mână și nu se oprește la jumătate, dar e liber abia la 3:00. Până atunci poate să nu mai fie nimic de rezervat.

## Cei patru călători

| Cine | Ce e altfel | Ce iese bine |
|---|---|---|
| Nina | Hotelul se umple la 2:18 | Afli asta, iar ea află doar ce e rezervat. 0 minute în pericol |
| Elena | Zborul vechi se anulează. Al doilea loc durează 50 de minute, iar hotelul se umple la 2:45 | Ceri puțin și accepți 25 de minute în pericol. Cine cere tot o lasă fără zbor |
| Marco | Marta răspunde în 75 de minute, locul se ține 45, iar ultimul se vinde la 2:40 | Afli amândouă lucrurile. Agentul ia un bilet care se poate returna |
| Grace | Compania schimbă locul dintr-o mișcare. Programul se oprește la 2:14 | Camera trebuie să fie una la care poate ajunge. Rămâne pe planul vechi, nu pe drumuri |

## Ce am verificat

Toate cele 24 de seturi de promisiuni, în 1.536 de seri. 0% e agentul fără promisiuni, 100% cel mai bun set sau Ray.

| Cum joci | În medie |
|---|---:|
| Îi dai totul lui Ray | 59% |
| Cel mai bun set fix, fără să verifici nimic | 84% |
| Cel mai bun set fix, când știi totul | 92% |

- Toți cei patru călători, jucați prin clicuri până la capăt cu agentul și cu Ray, la 1440, 1280, 768 și 375 px. Fără erori, fără derulare în lateral, fără butoane prea mici.
- Artefactul a primit fișierele. Paginile le-am încercat pe calculator, nu în artefact.

## Ce a schimbat Codex

| Ce a spus | Ce am făcut |
|---|---|
| Ray reușea și când hotelul era plin | Are o oră de la care e liber și aceleași limite |
| Linia timpului nu arăta ce s-a anulat după un refuz | Arată |
| Elena apărea pe verde, deși zborul ei se anulează | Are altă culoare |
| Nu se vede de ce agentul renunță la un loc bun | Prețurile și ce caută agentul stau deasupra liniei |
| Tragi o dată de cursor și ai văzut tot | În parte: spui la ce te aștepți înainte de seara reală |

## Ce rămâne slab

- **Un set fix ia 92% când știi totul.** „Un pat la care poate ajunge” și „află doar ce e rezervat” merg prea des. La reguli trebuie coborât, altfel nu trece testul din plan. Procentele sunt și umflate: agentul fără promisiuni e un punct de plecare foarte slab.
- **Trasul de fir e mai mult privit decât încercat.** Codex cere să alegi un minut și să spui ce pierde omul, înainte să vezi.
- Pe Grace agentul nu o poate muta niciodată, orice ai cere. Doar Ray poate.
- Nina, Marco și Grace pornesc toți cu același zbor și același hotel. Se schimbă doar cifrele.
- Pe telefon, promisiunile stau sub linia timpului: nu vezi drumul schimbându-se când apeși.
