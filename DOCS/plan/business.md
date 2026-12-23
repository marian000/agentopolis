# Firma ta: partea de business

- **Data:** 23 decembrie 2026
- **Stare:** construită pe 23 decembrie 2026, după [wireframe-ul](../design/wireframe-business.md) aprobat, la cererea autorului și înainte să fie jucate etapele 6 și 7. Se bifează după ce o joacă. Ecranul: `#/firm`.
- **Locul în plan:** etapa 9 din [extindere](strategy-expansion.md)
- **Discutat cu:** Codex (GPT-6.3-Astra), mai multe runde, doar pe idei și ca jucător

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
| 3 | Modelul vechi se închide, iar cel nou răspunde puțin altfel | Pentru fiecare client: muți și speri, muți și repari, sau un om verifică fiecare răspuns |
| Raport | Factura pe fiecare client, apoi încă trei luni cu aceleași hotărâri | Dacă ai o idee mai bună |

- Tot ce vine e anunțat cu o lună înainte. Nu există întâmplări la noroc.
- Dacă contul scade sub zero, reiei luna. Raportul spune dacă ai terminat din prima.
- Poți lăsa intenționat un sistem neverificat și păstrezi banii. Clientul care a primit răspunsuri greșite nu mai prelungește, iar recordul de livrare bună nu se acordă.
- Jocul pornește de la sisteme gata făcute, aceleași pentru toți, nu de la salvările din contracte.

## 5. Cifrele

Inventate pentru joc. Pornești cu 100 de credite. Echipa costă 300 pe lună, orice ai face, și are șase ore.

| Client | Plătește | Întrebări pe lună | Cost pe răspuns | După îmbunătățire | În lunile 4–6 |
|---|---|---|---|---|---|
| Nora's Bikes | 350 fix | 40 / 100 / 80 | 5 | 2, cu cache | 120 |
| Harbor Hotel | 8 pe răspuns corect | 40 / 40 / 30 | 5 | 3, cu router | 80 |
| Corner Books | 240 fix | 20 / 20 / 20 | 5 | 4, cu prețuri verificate de cod | 20 |

| Acțiune | Ore |
|---|---|
| Un sistem pornit, în fiecare lună (construirea e ora din prima lună) | 1 |
| Îmbunătățire | 2 |
| Teste pentru un client, doar cât merge modelul vechi | 1 |
| Treaba lui Frank în luna 2, +150 de credite | 3 |
| Luna 3: muți, iar un om verifică fiecare răspuns, 2 credite bucata | 1 |
| Luna 3: muți sistemul. Un răspuns din patru e greșit și dai înapoi 10 | 1 |
| Luna 3: muți și repari ce au găsit testele | 2 |
| Luna 3: muți fără teste și repari după reclamații. Unul din opt e greșit | 3 |

În lunile 4–6, un client lăsat cu răspunsuri greșite a plecat. Unde verifică un om, verifică mai departe, la același preț pe răspuns.

## 6. Ce iese din cifre

`levels/firm.test.ts` încearcă toate cele 5.668 de planuri care încap în ore. 1.997 termină cele trei luni fără datorii.

| Plan | Banca după lunile 1 / 2 / 3 | După încă trei luni |
|---|---|---|
| Nora și Hotel, ambele mai ieftine, treaba lui Frank, teste la Nora, un om verifică la Hotel | 270 / 470 / **450** | 600 |
| Nora și Hotel, ambele mai ieftine și testate, fără Frank | 270 / 320 / 360 | 990 |
| Hotel și Books, doar Hotel mai ieftin, ambele testate, treaba lui Frank | 140 / 330 / 320 | **1040** |
| Hotel și Books, un om verifică la Books | 160 / 370 / 340 | 1000 |
| Nora și Books, cel mai bun la final | 210 / 350 / 380 | 230 |
| Toți trei, cel mai mult la luna 3 | 330 / 590 / 450 | −300 |
| Toți trei, cel mai mult la final | 330 / 520 / 400 | 520 |

- Cel mai bun plan acum nu e cel mai bun mai târziu, ca în restul jocului.
- La final sunt două firme bune, la 50 de credite una de alta, cu inginerie diferită: una automatizează tot, cealaltă ține un om la clientul cu puține întrebări.
- **Nu orice îmbunătățire merită.** La Books, cu 20 de întrebări, două ore câștigă 20 de credite pe lună. Asta era condiția lui Codex ca firma să existe.
- Verificarea făcută de om e bună la 20 de întrebări și proastă la 120.
- Cine semnează toți clienții pare că reușește, apoi plătește în lunile următoare.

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

## 9. Cum e construită

- `sim/firm.ts` ține regulile, fără hazard. `levels/firm.ts` ține clienții și textele.
- `game/live.ts` ține salvarea, împreună cu criza și negocierea. `Progress` a ajuns la versiunea 5, cu migrare.
- Ecranul `#/firm` folosește harta SVG de la Frank. În fiecare lună vezi camioanele fiecărui client; o cruce înseamnă răspunsuri greșite.
- Dacă banca scade sub zero, reiei luna. Mergi la luna următoare doar dacă ai ore și bani.

## 10. Ce nu știm

Semnul de oprire propus de Codex rămâne valabil la probă: **vezi o pierdere neașteptată și nu ești curios ce hotărâre a produs-o.** Dacă doar schimbi cartonașe până crește numărul, întâi reparăm legătura dintre hotărâri și urmări.
