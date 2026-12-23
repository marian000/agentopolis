# Firma ta: partea de business

- **Data:** 23 decembrie 2026
- **Stare:** plan și [wireframe](../design/wireframe-business.md) aprobate pe 23 decembrie 2026. Nimic construit în joc.
- **Locul în plan:** etapa 9 din [extindere](strategy-expansion.md)
- **Discutat cu:** Codex (GPT-6.3-Astra), două runde, doar pe idei

## 1. Ce lipsește azi

Cele cinci contracte au credite, ore, costuri și penalizări, dar fiecare pornește de la zero. Nu există un cont comun, o cheltuială fixă sau luni legate între ele. Nu poți pierde bani la un client și câștiga la altul.

## 2. Ideea

Trei luni, trei clienți, un singur cont în bancă și o echipă cu șase ore pe lună. O partidă ar trebui să țină cam 20 de minute; durata se măsoară la prima probă.

Hotărârea care se repetă în fiecare lună: **pui ultimele ore în câștigul de azi sau în siguranța de luna viitoare?**

Testul lui Codex pentru idee: regreți vreodată că ai semnat un client bun, pentru că îți mănâncă orele de care are nevoie altul?

## 3. Ce înveți

| Idee | Unde o simți |
|---|---|
| Costul pe răspuns | Fiecare camion spre model e o factură |
| Riscul prețului fix | Nora plătește 350 și la 40 de întrebări, și la 100 |
| Marja pe client (*contribution margin*) | Raportul arată ce aduce fiecare client după ce plătești modelul și oamenii |
| Costul de întreținere | Orice sistem pornit cere o oră pe lună |
| Testele de regresie | Modelul vechi se închide. Fără teste afli de la clienți ce s-a stricat |
| Să spui nu | Cu toți trei clienții ai nevoie de mai multe ore decât există |

Întrebarea de interviu la care răspunzi după joc: „Cât costă sistemul pe client și când devine profitabil?”

Jocul învață economia unui produs cu AI. Nu învață contabilitate, taxe, angajări sau vânzări.

## 4. Cum se joacă

| Lună | Ce se întâmplă | Ce hotărăști |
|---|---|---|
| 1 | Trei clienți vor un asistent | Pe cine semnezi și ce îmbunătățești |
| 2 | Nora trece de la 40 la 100 de întrebări. Frank oferă o treabă rapidă | Reduci costul, scrii teste sau iei banii lui Frank |
| 3 | Modelul vechi se închide, iar cel nou răspunde puțin altfel | Pentru fiecare client: muți, muți și repari, sau răspund oameni |
| Raport | Factura pe fiecare client, apoi încă trei luni cu aceleași hotărâri | Dacă ai o idee mai bună |

- Tot ce vine e anunțat cu o lună înainte. Nu există întâmplări la noroc.
- Dacă contul scade sub zero, reiei luna. Raportul spune dacă ai terminat din prima.
- Poți lăsa intenționat un sistem neverificat și păstrezi banii. Clientul care a primit răspunsuri greșite nu mai prelungește, iar recordul de livrare bună nu se acordă.
- Jocul pornește de la sisteme gata făcute, aceleași pentru toți, nu de la salvările din contracte.

## 5. Cifrele

Inventate pentru joc. Pornești cu 100 de credite. Echipa costă 250 pe lună, orice ai face.

| Client | Plătește | Întrebări pe lună | Cost pe răspuns | După îmbunătățire | În lunile 4–6 |
|---|---|---|---|---|---|
| Nora's Bikes | 350 fix | 40 / 100 / 80 | 5 | 2, cu cache | 120 |
| Harbor Hotel | 7 pe răspuns corect | 40 / 40 / 30 | 5 | 3, cu router | 80 |
| Corner Books | 250 fix | 30 / 30 / 30 | 5 | 3, cu prețuri verificate de cod | 30 |

| Acțiune | Ore |
|---|---|
| Un sistem pornit, în fiecare lună (construirea e ora din prima lună) | 1 |
| Îmbunătățire | 2 |
| Teste pentru un client, doar cât merge modelul vechi | 1 |
| Treaba lui Frank în luna 2, +100 de credite | 3 |
| Luna 3: răspund oameni, 15 credite pe răspuns | 0 |
| Luna 3: muți sistemul. Un răspuns din patru e greșit și dai înapoi 10 | 1 |
| Luna 3: muți și repari ce au găsit testele | 2 |
| Luna 3: muți fără teste și repari după reclamații. Unul din opt e greșit | 3 |

În lunile 4–6, un client lăsat cu răspunsuri greșite a plecat. Unul servit de oameni mai e servit așa încă o lună, apoi trece pe modelul nou.

## 6. Ce iese din cifre

O simulare separată a încercat toate cele 9.376 de planuri. 652 termină cele trei luni fără datorii.

| Plan | Banca după lunile 1 / 2 / 3 | După încă trei luni |
|---|---|---|
| Nora și Books, treaba lui Frank, teste doar la Nora | 280 / 440 / **460** | 40 |
| Nora și Books, ambele testate | 280 / 340 / 440 | 500 |
| Nora și Hotel, ambele testate | 280 / 340 / 400 | 940 |
| Hotel și Books, ambele testate | 170 / 240 / 270 | **960** |
| Toți trei, cel mai mult la luna 3 | 300 / 440 / 220 | −520 |
| Toți trei, cel mai mult la final | 300 / 460 / 120 | 330 |
| Toți trei, fără nicio îmbunătățire | 180 / −40 | — |

- Cel mai bun plan acum nu e cel mai bun mai târziu, ca în restul jocului.
- La final rămân două perechi bune, la 20 de credite una de alta. Codex propune să nu mărim diferența: drumurile sunt diferite, iar jucătorul le vede pe amândouă.
- Cine semnează toți clienții pare că reușește două luni, apoi rămâne fără ore. Niciun plan solvent cu trei clienți nu îi păstrează pe toți.

**Punct slab:** ambele perechi câștigătoare cer același lucru, să îmbunătățești și să testezi tot. Hotărârea rămâne mai mult la alegerea clienților. Dacă la probă se simte ca o rețetă, aici umblăm întâi.

## 7. Ce a schimbat discuția cu Codex

| Prima mea variantă | Ce a rămas |
|---|---|
| Alegeai tu prețul fiecărui contract | Fiecare client vine cu prețul lui. Dacă știi traficul, alegerea prețului e doar o înmulțire |
| Testele protejau sistemul | Testele arată ce s-a stricat. Repari și fără ele, dar mai scump și după reclamații |
| Cifrele propuse de Codex | Schimbate. Cu ele, cine semna toți clienții câștiga mereu: 920 față de 690 |
| Raport cu multe rânduri | Venit, model, oameni și despăgubiri, ce aduce clientul. Echipa se scade doar din totalul firmei |

Codex mai cere ca fiecare client să se strice altfel la schimbarea modelului: prețuri vechi la Nora, date greșite la Hotel, răspunsuri scurte respinse la Books. În joc intră ca texte și exemple. Procentul rămâne același, ca simplificare spusă în raport.

## 8. Ce nu intră

Negocierea prețului, credite de la bancă, angajări, chirie, taxe, clienți noi pe parcurs, întâmplări la noroc, sisteme aduse din contracte. „Firma cu sistemele mele” poate veni mai târziu, ca provocare. Negocierea promisiunilor și criza pe viu sunt planificate separat, la [etapa 8](crisis-and-negotiation.md).

## 9. Cum s-ar construi

1. `sim/firm.ts`: regulile, ca funcție pură, fără hazard.
2. `levels/firm.ts`: clienții, orele, textele. `levels/firm.test.ts` joacă toate planurile și păstrează concluziile din secțiunea 6.
3. `game/firm.ts`: orele rămase, reluarea lunii, salvarea planului. `Progress` primește o versiune nouă, cu migrare.
4. Ecranul `#/firm`, cu harta SVG de la Frank. Camioanele fiecărui client îi golesc plata pe rând, iar steagul apare la întrebarea care trece pe minus.
5. Raportul: apăsarea pe rândul „Model” reia pe hartă luna cu cele mai multe camioane.
6. Probă la 1280×720, cu tastatura și cu mișcare redusă.

## 10. Când se construiește

Nu înainte să fie jucate etapele 6 și 7. Semnul de oprire propus de Codex: **vezi o pierdere neașteptată în săptămâna cu zăpadă și nu ești curios ce hotărâre a produs-o.** Dacă doar schimbi cartonașe până crește numărul, întâi reparăm legătura dintre hotărâri și urmări. O firmă pusă deasupra ar mări problema.
