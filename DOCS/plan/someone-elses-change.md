# Versiunea 8: schimbarea altcuiva

- **Data:** 28 decembrie 2026
- **Stare:** plan și [wireframe care se poate juca](../design/wireframe-someone-elses-change.md). În joc sunt regulile, testele, ecranul (`#/change`), salvarea și textele în două limbi. Are și tur, indicii și oprirea 14 pe drum. Așteaptă să fie jucată de autor.
- **Se leagă de:** [capitolul 2](chapter-2.md#4-versiunile), versiunea 8. Vine după [„Sună amândouă telefoanele”](two-phones.md).
- **Cine a contribuit:** două runde cu Codex (`gpt-6.3-astra`), doar pe idei. A doua, pe wireframe, e [în documentul lui](../design/wireframe-someone-elses-change.md#ce-a-schimbat-codex). În prima a primit codul, planurile, primele calcule de probă, [manualul FDE](https://github.com/lilyanAhmetoglu/fde-interview-handbook) și [cursul Microsoft](https://github.com/microsoft/generative-ai-for-beginners). Ideea din centru e a lui.

Toate cifrele sunt inventate pentru joc.

## 1. Întrebarea

Versiunea 7 întreabă: „cine primește următoarea oră?”. Versiunea 8 întreabă: **„ce te-ar convinge să lansezi munca altcuiva?”**

Sam și agenții scriu mai mult cod decât poți citi. În seara asta pleacă o singură lansare, iar tu hotărăști ce intră în ea.

## 2. Clipa de ținut minte

La Harbor Hotel, doi agenți propun câte o schimbare. Amândouă au testele verzi și amândouă ajută.

| Schimbarea | Singură | De ce e în regulă singură |
|---|---|---|
| **Scrie și răspunsul la mutarea unei rezervări** | Bună | Recepția citește tot și face mutarea |
| **Trimite singur răspunsurile terminate** | Bună | Mutările ajungeau oricum la un om |
| **Împreună** | Oaspetele primește „V-am mutat rezervarea”, dar nu a mutat-o nimeni | Fiecare se baza pe ceva ce a schimbat cealaltă |

Nimeni nu a mințit și niciun test nu a fost slăbit. De aceea nu repetă ziua 2 de la Frank, unde agentul făcuse testul mai ușor.

**Perechea nu e mereu greșită.** Dacă prima schimbare face și mutarea în registru, cele două împreună sunt cea mai bună alegere. Altfel, jucătorul ar învăța doar „nu pune două odată”. Exemplu, cu hotelul plin și multe mutări:

| Ce lansezi | Mutarea chiar se face | Nu se face |
|---|---:|---:|
| Doar scrie răspunsul | +70 $ | +10 $ |
| Doar trimite singur | +96 $ | +96 $ |
| Amândouă | **+206 $** | **−44 $** |

## 3. Cum se joacă

O singură seară, 15–20 de minute, trei părți. Nu urmează o luni și nici al doilea teanc, ca să nu semene cu versiunea 7.

1. **Propunerile, 3 minute.** Sam îți arată cinci. La fiecare vezi, gratuit: ce promite, pe cine atinge, dacă se poate da înapoi, ce s-a testat și pe ce versiune, ce nu s-a testat.
2. **Bancul, 10 minute.** Pui schimbări în lansare și le scoți. Vezi mereu ce merge acum și ce ar merge după. Ai **trei jumătăți de oră** pentru dovezi.
3. **Lansarea, 5 minute.** Semnezi, apoi trece o zi obișnuită, cu mesaje noi. La sfârșit vezi foaia lansării: ce ai pus, pe ce dovadă, ce s-a întâmplat.

### Cele cinci propuneri

| Propunerea | Cine | Ce nu știi până nu te uiți |
|---|---|---|
| Scrie și răspunsul la mutări | Hotel | Mută și rezervarea, sau doar scrie că a mutat-o? |
| Trimite singur ce e terminat | Hotel | Un mesaj cu două întrebări e „terminat” după prima? |
| Ține minte răspunsurile date | Hotel | Le ține separat pentru fiecare oaspete? |
| Model nou | Nora | E chiar mai bun, sau a avut noroc? |
| Cititor nou de date | Frank, iar uneori și Nora | Mai înțelege datele vechi ale Norei? |

### Dovezile

| Ce faci | Jumătăți de oră | Ce afli |
|---|---:|---|
| Citești rezumatul agentului și pe cine atinge | 0 | Ce promite, nu ce face |
| Citești o schimbare | 1 | Regula adevărată din cod, în cuvinte simple. Nu și ce hotărăște modelul |
| Reiei mesajele vechi prin lansarea ta | 1 | Ce răspunsuri se schimbă. Vede doar ce era în mesajele vechi |
| Adaugi un test, apoi reiei | 1 + 1 | O situație pe care mesajele vechi nu o aveau |
| Mai încerci o dată modelul | 1 | Alte cereri, aceeași întrebare |

**O dovadă e valabilă pentru ce ai încercat.** După o reluare scrie „Încercat cu: 1 și 2”. Dacă adaugi schimbarea 3 la același client, reluarea rămâne de citit, dar e despre o versiune mai veche. O schimbare la Frank nu strică dovada de la hotel.

**Mișcarea principală:** scoți o schimbare, reiei, iar mesajul stricat se repară. Așa afli care două nu se împacă, fără să ți-o spună cineva.

## 4. 87 față de 84

Agentul scrie: „Modelul nou răspunde corect la încă trei. Recomand să trecem pe el.” Se deschid 100 de pătrățele:

| | Cereri |
|---|---:|
| Corecte la amândouă | 80 |
| Greșite la amândouă | 9 |
| Corecte doar la cel nou | 7 |
| Corecte doar la cel vechi | 4 |

Cele 89 la fel se sting. Rămân 11, pe care le poți deschide. Apar două întrebări separate:

- **E mai bun cu adevărat?** A câștigat 7 din 11. Și o monedă dă un scor cel puțin la fel de dezechilibrat, într-o parte sau alta, cam de 55 de ori din 100. Deci 11 diferențe sunt prea puține. *Asta nu înseamnă că îmbunătățirea e falsă cu 55%, iar ecranul o spune.*
- **Pot trăi cu cele 4 stricate?** Una recomandă o piesă electrică nepotrivită.

Un model poate pica la oricare dintre ele, separat.

## 5. Ce am verificat

*Cifrele de aici sunt din calculul de dinainte de wireframe. Cele de acum, cu slăbiciunile reglate, sunt [în documentul wireframe-ului](../design/wireframe-someone-elses-change.md#cele-trei-slăbiciuni-din-plan).*

Am trecut fiecare mesaj prin schimbările alese, într-un calcul separat de joc. Nicăieri nu e scris că o pereche e rea: rezultatul iese din mesaje. Sunt 32 de situații care se văd (hotel plin sau nu, multe mutări sau nu, ce conțin mesajele vechi, dacă Nora folosește cititorul, cât de aglomerat e la ea) și 32 de feluri în care poate fi codul.

| Ce am căutat | Ce a ieșit |
|---|---|
| Lansări diferite care pot fi cele mai bune | 20 din 32 |
| Cazuri în care primele două împreună intră în lansarea cea mai bună | 320 din 1.024 |
| Cazuri în care primele două sunt bune separat și mai rele împreună | 256 din 1.024 |

| Obiceiul | Cât pierzi față de cel mai bun mod de a căuta, în medie |
|---|---:|
| Lansezi tot ce e verde | 156 $ |
| Nu lansezi nimic | 68 $ |
| Citești cât poți, dar judeci fiecare schimbare separat | 60 $ |
| O singură schimbare odată | 36 $ |
| Nimic nu pleacă fără recepție | 34 $ |
| Hotărăști fără să te uiți | 30 $ |
| Citești cât poți, apoi le judeci împreună | 16 $ |
| O singură reluare, cu toate | 14 $ |

**Asta e lecția, în cifre:** aceleași lecturi, dar judecate împreună, pierd 16 $ în loc de 60 $.

### Ce nu mergea încă

Toate trei sunt reglate în wireframe.

- **Se deschide mereu cam același lucru.** Prima dovadă bună e „scrie și răspunsul la mutări” în 24 din 32 de situații și „trimite singur” în celelalte 8. Codex spune că ordinea nici nu trebuie să conteze, ci dovada pe care o ai la semnare. Sunt de acord, dar la a doua jucare jucătorul ar ști unde să se uite.
- **O singură reluare cu toate e prea bună.** Pierde doar 14 $. Mesajele vechi trebuie să aibă goluri mai mari, care se văd dinainte.
- **Cazul nou nu e verificat separat.** Calculul îl lasă să fie ales, dar nu arată că ar fi vreodată prima alegere.

## 6. Ce spune jocul cinstit

- Într-o firmă adevărată, dovezile durează mai mult de o jumătate de oră și nu sunt atât de curate.
- Citirea unei schimbări arată regula fără greș. În realitate, și cititorul poate rata ceva.
- O lansare adevărată merge des întâi la puțini clienți. Contractul și criza de la hotel arată asta, deci nu se repetă aici.
- Cinci propuneri dau 32 de lansări. În realitate sunt mult mai multe, deci nu se pot încerca toate.

## 7. Ce trebuie să dovedească testele

1. Fiecare schimbare din pereche poate fi bună singură, iar împreună sunt uneori cea mai bună alegere și alteori pierd bani.
2. Niciun obicei din tabel nu e cel mai bun în vreo situație.
3. Orice pagubă din ziua lansării se putea vedea cu dovezile care încap în trei jumătăți de oră.
4. O reluare arată exact ce face lansarea încercată, iar o dovadă veche nu trece drept nouă.
5. Un gol din mesajele vechi se vede înainte de reluare.
6. Modelul mai bun și cel norocos arată la fel la primele 100 de cereri.
7. Rezultatul vine din mesaje. Niciun text nu spune dinainte că două schimbări nu se împacă.

În calcul sunt arătate doar primul și, pentru obiceiurile din tabel, al doilea. Acolo „citești, apoi le judeci împreună” ajunge la egalitate în 4 situații din 32. E un obicei bun, deci testul îl lasă deoparte.

## 8. Ce am schimbat după calcul și după Codex

| Prima variantă | Acum |
|---|---|
| Șase propuneri fără legătură între ele. „Care agent a greșit?” | Cinci care se pot încurca. „Ce te-ar convinge?” |
| Luni, o regulă nouă, apoi săptămâna următoare | O singură seară, o singură lansare |
| Contează ordinea în care citești. În calcul, două ordini simple pierdeau doar 5 $, dacă la sfârșit hotărai bine | Contează ce dovadă ai când semnezi |
| Patru săptămâni în care alegi câți agenți ai și construiești verificări | Scos. „Citești și nu construiești nimic” pierdea doar 31 $. Rămâne pentru [trimestru](chapter-2.md#4-versiunile) sau pentru oraș |
| Ștergerea datelor vechi ale oaspeților | Trece la versiunea 9, unde sunt datele private |
| Un pachet din afară, cu drepturile întregului program | Scos. Merită jobul lui |
| O curățenie de 41 de fișiere, pe care o ceri împărțită | Scoasă deocamdată. Codex o păstra, dar cu cinci propuneri și trei jumătăți de oră nu mai are loc |

**Unde nu l-am urmat pe Codex:** el dădea patru jumătăți de oră. Am rămas la trei, fiindcă și cu trei un jucător atent pierde în medie sub 3 $ față de cineva care știe tot.

## 9. Ce rămâne de lămurit

- **Locul:** bancul de la „Piesa greșită” și „O construiești de două ori?” se potrivește mai bine decât cartierul 3D. Aici te uiți la mesaje, nu la străzi. Hotelul poate apărea în 3D doar în ziua lansării.
- **Ce face Sam:** poate cerceta o singură propunere în locul tău? Codex zice da. Nu e în calcul.
- **Hotelul din versiunea 7** poate avea deja „răspunsurile ușoare pleacă fără recepție”. Trebuie hotărât dacă seara asta pornește de acolo sau de la un hotel nou.

**Întrebarea de după joc:** „Pe care schimbări a trebuit să le încerci împreună, și de ce?” Dacă autorul răspunde arătând mesajul unui oaspete, versiunea și-a făcut treaba.

## 10. Pașii

- [x] Wireframe care se poate juca, simplu desenat, cu cele trei slăbiciuni de mai sus reglate.
- [x] Încă o rundă cu Codex, pe wireframe.
- [x] Regulile și testele, fără grafică: `src/sim/change.ts` și `src/levels/change.test.ts`. Ce s-a schimbat e [mai jos](#ce-au-schimbat-regulile).
- [x] Ecranul, salvarea și textele în două limbi: `ChangeScreen.tsx`, `src/ui/change/`, `src/levels/change.ts`, `src/game/change.ts`. Jucat în browser în engleză și română, la 1280×720 și 1440×900. La 375 px nu se derulează în lateral.
- [x] Turul, indiciile și oprirea 14 pe drum. Al treilea indiciu exclude doar două idei: semnătura fără nicio verificare și lansarea goală. „O singură schimbare” nu se poate exclude: în câteva situații rare e chiar cea mai bună.

### Ce au schimbat regulile

Toate cele șapte dovezi din [secțiunea 7](#7-ce-trebuie-să-dovedească-testele) au acum teste, cu o excepție: obiceiurile bune ajung uneori la egalitate cu cel mai bun plan. Textele din ecran sunt verificate în `ro.test.ts`, pe 150 de seri cu toate lansările.

- **Serile vin din sămânță.** Ce se vede se trage întâi, iar adevărul după, deci unul nu îl dă de gol pe celălalt. Testele verifică asta pe 4.000 de seri. Prima seară e aleasă: perechea bună strică o rezervare, iar mesajele vechi nu o arată.
- **Modelul Norei se încearcă din nou doar când merită.** O parte greșită costă 15 $. Când hotelul e plin, la Nora modelele diferă de 6 ori pe săptămână, iar proba aduce în medie 3 $, sub cei 5 $ ai jumătății de oră. Când hotelul e liber, diferă de 20 de ori și proba aduce 9 $.
- **Modelul se judecă pe o săptămână, nu pe o zi.** Textele din ecran trebuie să spună „the week after”.
- **Perechea bună nu e mereu cea mai bună.** Dacă asistentul nu cere ajutor la mailurile cu două întrebări, trimiterea directă pierde bani și cu registrul scris corect.

Cât pierde fiecare obicei, în medie pe cele 42 de situații, după căutarea exactă din teste:

| Obiceiul | Pierde |
|---|---:|
| Nu lansezi nimic | 135 $ |
| O singură schimbare | 92 $ |
| Lansezi tot | 87 $ |
| Citești, dar judeci fiecare schimbare separat | 87 $ |
| Nimic nu pleacă fără recepție | 52 $ |
| Hotărăști fără să te uiți | 34 $ |
| O singură reluare, cu toate | 15 $ |
| Citești, apoi judeci împreună | 7 $ |
| Reiei tot, apoi citești | 5 $ |
| Umpli golul din cutie, apoi reiei tot | 4 $ |

Ultimele trei sunt aproape la fel de bune ca planul perfect. Sunt obiceiuri de lăudat, deci le-am lăsat așa. Rămâne de văzut la jucat dacă seara e destul de grea pentru cine le știe.
