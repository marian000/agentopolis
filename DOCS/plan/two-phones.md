# Versiunea 7: sună amândouă telefoanele

- **Data:** 28 decembrie 2026
- **Stare:** plan și [wireframe care se poate juca](../design/wireframe-two-phones.md). Construit din 28 decembrie 2026: regulile, ecranul în cartierul 3D, salvarea, textele în două limbi, turul, indiciile și oprirea 13 pe drum. Se joacă la `#/phones` sau din oraș. Autorul nu a jucat-o încă.
- **Se leagă de:** [capitolul 2](chapter-2.md#4-versiunile), versiunea 7, și [orașul](endless-city.md#8-ordinea), pasul D. Vine după [„O construiești de două ori?”](shared-piece.md).
- **Cine a contribuit:** o rundă cu Codex (`gpt-6.3-astra`), doar pe idei. A primit codul, planurile, primul calcul de probă, [manualul FDE](https://github.com/lilyanAhmetoglu/fde-interview-handbook) și [cursul Microsoft](https://github.com/microsoft/generative-ai-for-beginners). A doua rundă, pe wireframe și pe calculul refăcut, e [în documentul lui](../design/wireframe-two-phones.md#ce-a-schimbat-codex).

Toate cifrele sunt inventate pentru joc.

## 1. Întrebarea

Versiunea 6 întreabă: „cine mai depinde de ce am schimbat?”. Versiunea 7 întreabă: **„cine primește următoarea oră?”**

Vineri, ora 13:00. Hotelul are o conferință și sună: „Your AI is slow!”. Furnizorul a schimbat fișierul cu prețuri, deci Frank dă prețuri greșite, iar comanda Norei trebuie să prindă camionul. Ești singur și ai patru ore.

Harbor Hotel apare deja în joc, la contract și la criză. Acolo se învață reîncercarea, modelul de rezervă, lansarea pe rând și revenirea la versiunea veche. Nimic din asta nu se repetă aici.

## 2. Cum se joacă

Un job de 15–20 de minute: o vineri, o luni și vinerea următoare.

1. **Te uiți.** Cititul e gratuit și oprește ceasul. Deschizi emailul unui oaspete, un preț greșit de la Frank, comanda Norei și scrisoarea furnizorului.
2. **Hotărăști ce faci în următoarea jumătate de oră.** Ai opt. După fiecare lucrare vezi ce s-a mișcat la toți trei și poți schimba planul.
3. **Luni** ai patru jumătăți de oră liniștite pentru ce trebuie să țină. Una nefolosită aduce 5 $.
4. **Vinerea următoare trece singură.** Vin cu 20% mai mulți oaspeți și încă un format nou. Scrisoarea o spune din prima vineri. Soluțiile de moment nu mai sunt acolo.

### Trei feluri de pagubă

| Cine | Cum crește | Cât costă |
|---|---|---|
| Hotelul | Tot mai repede: cine așteaptă prea mult pleacă | 8 $ de oaspete pierdut, 3 $ de răspuns dat după ora 17:00 |
| Frank | La fel în fiecare jumătate de oră | 5 $ de preț greșit, 1 sau 9 la fiecare jumătate de oră |
| Nora | Nimic, apoi totul deodată | 100 $ dacă pleacă camionul, la 13:30 sau la 16:30 |

### Ce poți face

| Lucrarea | Jumătăți de oră | Ține și vinerea viitoare? |
|---|---:|---|
| Le spui oaspeților când primesc răspuns | 1 | Nu |
| Răspunsurile ușoare pleacă fără recepție | 2 | Da |
| Textul care se repetă stă primul, ca modelul să nu îl recitească (*prompt cache*) | 2 | Da |
| Frank scrie prețurile de mână, 3 $ fiecare | 1 | Nu |
| Peticești fișierul de azi la Frank | 2 | Nu |
| Dai comanda Norei la telefon | 1 | Nu |
| Repari cititorul, dacă e comun | 4 | Da, la amândoi |
| Repari cititorul, dacă sunt două | 3 la fiecare | Da |

Răspunsurile ușoare sunt cele despre program, parcare și mic dejun, 3 din 5. Rezervările și banii trec mereu pe la un om.

## 3. Momentul greu

„AI-ul e lent” poate însemna trei lucruri. Le desparte un singur email, deschis:

```text
Recepția e plină        Modelul e plin          A fost doar un val
13:05  a venit          13:15  a venit          13:00  a venit
13:05  modelul începe   14:01  modelul începe   13:03  modelul începe
13:06  răspuns gata     14:05  răspuns gata     13:04  răspuns gata
13:58  trimis           14:06  trimis           13:43  trimis, iar coada scade
```

În prima situație, jucătorul poate încerca *prompt cache*. Modelul termină mai repede, iar oaspetele așteaptă la fel. **Asta e clipa de ținut minte: ai grăbit singurul loc care nu era plin.**

| Dacă schimbarea ar merge deja la 13:00 | Pierduți, nimic | Pierduți, cu cache | Pierduți, răspunsuri ușoare direct |
|---|---:|---:|---:|
| Recepția e plină | 32 | 32 | 0 |
| Modelul e plin | 89 | 0 | 50 |
| A fost doar un val | 0 | 0 | 0 |

**Media ascunde oamenii.** Când modelul e plin, jumătate dintre cei care au primit răspuns au așteptat cel mult 34 de minute. Pare suportabil, dar 89 de oaspeți plecaseră deja și nu intră în calcul. Ecranul arată separat: așteptarea obișnuită, cea mai lungă, câți au plecat și câți încă așteaptă.

## 4. 24 de vineri, nu trei

Patru lucruri se trag la sorți separat: ce e plin la hotel (3), când pleacă camionul (2), dacă cititorul e comun (2) și cât de aglomerat e la Frank (2). Dacă jucătorul are deja un cititor comun sau două din versiunea 6, se ia de acolo.

Am încercat toate ordinile posibile, în toate cele 24:

| Ce am căutat | Ce a ieșit |
|---|---|
| Pe cine ajuți întâi | Nora în 10, hotelul în 7, Frank în 7 |
| Planuri diferite care câștigă | 22 |
| Cât pierzi dacă începi cu clientul nepotrivit | 40 $, în medie |
| Vineri în care cea mai ieftină zi de azi nu e cea mai bună până la capăt | 15 din 24 |

Fiecare lucrare din tabel apare în cel puțin 6 dintre planurile câștigătoare. Niciun obicei nu câștigă undeva:

| Obiceiul | Cât pierzi față de cel mai bun plan, în medie |
|---|---:|
| Cine strigă mai tare, primul | 122 $ |
| Nora întâi | 130 $ |
| Frank întâi | 153 $ |
| Oprești totul, apoi repari | 166 $ |
| Repari temeinic de la început | 237 $ |
| Faci modelul mai rapid | 277 $ |
| Doar soluții de moment | 327 $ |
| Nu faci nimic | 736 $ |

## 5. Unde se întâmplă

**În cartierul 3D, ca primul lui episod jucabil.** Codex propune asta, iar eu sunt de acord: pașii B și C din [ordinea orașului](endless-city.md#8-ordinea) sunt făcuți, iar trei clădiri între care alergi se potrivesc cu un cartier. O scenă separată ar trebui refăcută curând.

Intră doar această vineri. Fără construit, angajat, cumpărat clădiri sau joc fără sfârșit.

```text
┌──────────────────────────────────────┬──────────────────────┐
│ Cartierul: hotelul, Frank, Nora      │ Ce ai deschis:       │
│ coada de la hotel se vede în stradă  │ un email, un preț,   │
│                                      │ o comandă            │
│ cam 800 px                           │ cam 440 px           │
├──────────────────────────────────────┴──────────────────────┤
│ 13:00 ▓▓ telefon ▓▓▓▓ cache ░░░░  camion 16:30        17:00 │
└─────────────────────────────────────────────────────────────┘
```

- Regulile stau în `sim/`, fără three.js. Aceeași vineri trebuie să se poată juca și în teste.
- Se păstrează pentru oraș: ceasul, drumul unei cereri, cozile, lucrările, termenele și istoricul.
- Butoanele clădirilor sunt HTML, deci merge și din tastatură. Pe telefon, panoul stă sub cartier.
- Dacă 3D-ul nu pornește, listele și panourile ajung pentru a juca până la capăt.

## 6. Ce spune jocul cinstit

- *Prompt cache* scurtează cititul, nu scrisul. Primul email îl umple, iar o schimbare la începutul textului îl golește.
- Modelul duce puține emailuri fiindcă planul hotelului are o limită. În joc le ia pe rând. În realitate, multe merg în paralel.
- Oaspeții vin la distanțe egale și pleacă toți după 50 de minute. Cozile adevărate sunt mai dezordonate.
- Răspunsurile trimise fără om cer teste înainte. Versiunea asta nu le mai cere, fiindcă sunt în alte episoade.

## 7. Ce trebuie să dovedească testele

1. Fiecare oaspete are un singur sfârșit: a primit răspuns sau a plecat. Nimeni nu dispare la ora 17:00.
2. În cele 24 de vineri, fiecare client e uneori primul, iar niciun obicei din tabel nu câștigă undeva.
3. Cache-ul nu salvează niciun oaspete când e plină recepția. Un val care trece singur nu cere nimic la hotel.
4. O lucrare neterminată nu ajută nici vineri, nici după.
5. Orice pagubă a avut un semn care se putea citi înainte de prima hotărâre.
6. Soluțiile de moment nu mai lucrează vinerea următoare.

Punctele 1, 2, 3, 4 și 6 sunt dovedite în `src/levels/phones.test.ts`, care joacă toate ordinile din toate cele 24 de vineri. Punctul 5 e dovedit doar pentru hotel: coada arată dacă e plin modelul sau recepția. Ora camionului, prețurile lui Frank și faptul că a fost doar un val se scriu în hârtii, deci testul lor vine odată cu textele.

## 8. Ce am schimbat după calcul și după Codex

| Prima variantă | Acum |
|---|---|
| Oaspeții încă la coadă la închidere nu costau nimic. În planul „câștigător” rămâneau 128 | Se lucrează până la ultimul, iar întârzierea se plătește |
| Trei vineri fixe, în care un singur indiciu dădea răspunsul | Patru lucruri trase separat, 24 de vineri |
| Un obicei folosea nouă jumătăți de oră din opt | Ce nu încape nu se face |
| Timpul mergea din jumătate în jumătate de oră | Coada merge pe secunde, hotărârile rămân la jumătate de oră |
| Petic de fișier și la Nora | Scos. Telefonul o salvează deja pentru o zi |
| După corecturi, „Frank scrie de mână” era prima mișcare bună în 18 din 24 | Oaspeții pleacă mai repede, camionul poate pleca la 13:30, iar scrisul de mână costă 3 $ |
| Șase săptămâni | O vineri, o luni și încă o vineri. Restul rămâne pentru versiunea 10 |

## 9. Ce rămâne de lămurit

- **Banii:** cel mai bun plan pierde aproape mereu ceva. Ecranul trebuie să arate cât ai salvat față de „nu fac nimic”, altfel o vineri bună pare un eșec.
- **E tot un joc de planificat?** Asta e critica cea mai serioasă a lui Codex. În calcul, cine nu deschide nimic pierde în medie 64–84 $ față de cine știe tot. Dacă se și simte așa, spune doar autorul, după ce joacă wireframe-ul.
- **Hotelul** exista deja în cartierul 3D. Coada lui, camionul Norei și ceasul de vineri se adaugă doar pe ecranul acesta. Cât se lucrează, coada proprie a Norei și copacii din fața ei dispar, ca să se vadă oaspeții.
- **Locul pe drum:** oprirea 13.

**Întrebarea de după joc:** „Pe cine ai lăsat să aștepte și ce ai văzut înainte să hotărăști asta?”

## 10. Pașii

- [x] Wireframe care se poate juca, simplu desenat, cu regulile și cifrele de aici.
- [x] Încă o rundă cu Codex, pe wireframe.
- [x] Regulile (`src/sim/phones.ts`) și testele, fără grafică.
- [x] Cartierul: hotelul, coada, panoul, linia timpului. Cu salvarea și textele în două limbi.
- [x] Turul, indiciile și oprirea nouă pe drum.

## 11. Turul și indiciile

Turul are cinci pași: strada, hârtiile, lucrările, banii pierduți, linia timpului. Explică butoanele, nu alegerile.

Fiecare dintre cele nouă lucrări e bună într-o vineri anume. De aceea al treilea indiciu nu exclude nicio lucrare, ci un fel de a juca. Am căutat în toate planurile din cele 24 de vineri și au rămas trei care nu apar în niciun plan optim:

| Ideea | Cu cât pierde cel puțin față de planul cel mai bun |
|---|---:|
| Doar lucruri care ajută azi | 150 $ |
| Toată vinerea pentru un singur client | 10 $ |
| Întâi ceva rapid pentru toți trei | 8 $ |

Ultimele două pierd uneori puțin, dar pierd mereu. Testul „rule out only what no best plan does” din `src/levels/phones.test.ts` le încearcă pe toate.

Glosarul a primit trei termeni: *bottleneck*, *prompt caching* și *workaround*.
