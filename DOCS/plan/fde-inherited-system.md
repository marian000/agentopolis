# F7, sistemul moștenit: ce face, de fapt?

- **Data:** 30 decembrie 2026
- **Stare:** plan, cu un [wireframe jucabil](../design/wireframe-fde-inherited-system.md). E construit tot, la `#/summit`: [regulile](#15-regulile-din-joc) și [ecranul](#16-ecranul-din-joc). Autorul nu l-a jucat încă. Unde diferă de secțiunile 5–9, contează secțiunea 15.
- **Se leagă de:** [simulatorul FDE](fde-simulator.md), pasul F7. Era în lista „Mai târziu” și aștepta construcția (F2), care există acum.
- **Cine a contribuit:** două runde cu Codex (`gpt-6.3-astra`), doar pe idei. A primit planurile, regulile din cod, [manualul FDE](https://github.com/lilyanAhmetoglu/fde-interview-handbook), [cursul Microsoft](https://github.com/microsoft/generative-ai-for-beginners), [OpenTTD](https://github.com/OpenTTD/OpenTTD) și [Unknown Horizons](https://github.com/unknown-horizons/unknown-horizons).

Firma, oamenii și cifrele sunt inventate pentru joc.

## 1. Întrebarea

Până acum ai construit de la zero. De multe ori primești însă un sistem care merge, făcut de cineva care a plecat.

> **Ce ai voie să scoți, când nimeni nu mai știe de ce e acolo?**

Aici intră și golul cel mai clar din [lista de competențe](../research/agent-infographics.md): **un agent sau mai mulți?** Nu ca lecție separată, ci ca o hotărâre pe care o iei după ce ai înțeles ce ai în față.

## 2. De ce asta și nu altceva

| Varianta | De ce nu acum |
|---|---|
| Proba de interviu | Seamănă mult cu Redwood Print: problemă vagă, timp puțin, client nevăzut |
| Același adevăr, spus la trei oameni | Mai bună ca final al unui client existent. Aici apare puțin, la recomandare |
| Nimic nou, doar reparat ce există | Codex o pune pe primul loc. Vezi [riscurile](#11-riscuri) |

## 3. Clientul: Summit Home Warranty

Garanții pentru aparate de casă: cuptoare, boilere, mașini de spălat. Vreo 500 de cereri pe săptămână. Un contractor a construit sistemul și a plecat.

| Omul | Ce spune | Ce știe |
|---|---|---|
| Karen, directoare | „Merge, dar costă mult și nimeni nu îndrăznește să umble la el.” | Factura |
| Doug, șeful biroului de cereri | „Uneori mă sună clientul înainte să vină răspunsul.” | Cât așteaptă oamenii și ce corectează ei cu mâna |
| Linda, contabilitate | Nu te caută ea. Nu știe că sistemul se schimbă | Ce citește în fiecare luni din el |
| Contractorul | O notă de predare de o pagină | Ce a construit. Nu și ce s-a legat de sistem după aceea |

Șase piese: împarte munca, citește polița, citește istoricul, calculează suma, scrie răspunsul, verifică. **Șase piese nu înseamnă șase agenți.** Unele sunt un calcul sau o căutare simplă, făcute de un model fiindcă așa a fost la îndemână. Afli care, deschizând ce a primit și ce a dat fiecare.

## 4. Clipa de ținut minte

Piesa care citește istoricul e cea mai scumpă. O scoți și reiei 40 de cereri vechi. **Toate cele 40 de hotărâri ies la fel**, iar factura scade cu o treime.

Luni dimineață, Linda deschide fișierul de plăți. La 38 de cereri lipsește numărul contului de garanție. Îl scria piesa scoasă de tine. Nimeni nu ți l-a cerut, fiindcă nimeni nu știa.

Sistemul scrie vreo douăzeci de câmpuri la fiecare cerere. Aproape niciunul nu e citit de cineva.

**Reluarea nu a greșit. Ai măsurat marginea greșită a sistemului.** Semnul se putea vedea: în jurnal, câmpul era citit în fiecare luni de cineva din afară. O căutare ieftină îl păstrează, fără piesa scumpă.

În altă partidă nu îl citește nimeni, iar piesa chiar e de prisos.

## 5. Ce faci cu mâinile

Mișcarea nouă e **să urmărești o informație, înainte și înapoi**. Apeși pe „240 $” într-un răspuns și se aprind piesele care au adus suma, au schimbat-o, au verificat-o sau au citit-o.

| Mișcarea | Ce faci | Costă ore? |
|---|---|---|
| Urmărești | Deschizi o cerere și mergi după o informație: de unde vine, cine o citește | Nu |
| Reiei | Trimiți cererile vechi printr-o variantă deja construită | Nu |
| Cauți cititorii | Mergi la omul din afara sistemului și îi vezi lunea | 2 |
| Scoți o piesă | | 2 |
| Legi din nou un câmp | O căutare simplă scrie ce scria piesa scoasă | 3 |
| Pui o regulă în locul unei piese | | 4 |
| Schimbi felul în care se împarte munca | Unul, pe rând, deodată, sau numai cazurile grele | 8 |
| Recomanzi | Varianta, pentru câte cereri la început și când te întorci la cea veche | Închide |

**Ai două zile de lucru, adică 16 ore, până la întâlnirea cu Karen.** Varianta se construiește înainte să o poți relua, dar ce ai schimbat rămâne și la următoarea. De aici vine alegerea: o încercare mică întâi, sau o refacere mare?

Fără șase meniuri la fel cu „păstrezi, unești, scoți”.

## 6. Ce poți lăsa în urmă

| Cum se împarte munca | Când e bună |
|---|---|
| Pași ficși: cod, plus un singur apel la model | Cazurile grele sunt rare |
| Un singur agent care cercetează | Dosarele încap într-un context |
| Specialiști, unul după altul | Dosare lungi, iar unul trebuie să știe ce a aflat celălalt |
| Specialiști deodată, apoi cineva unește | Dosare lungi, căutări separate și un termen scurt |
| Cazurile simple pe pași ficși, cele grele la oricare dintre cele de sus | Diferența dintre cazuri e mare |

Exemplul lui Codex: 7 secunde pentru poliță, 9 pentru istoric, 2 pentru unire. Unul după altul, 18. Deodată, 11. Dacă omul de la birou așteaptă cel mult 12, contează. **Dar și un program obișnuit poate face două lucruri deodată.** Specialiștii își câștigă locul doar când fiecare are de căutat pe drumul lui, cu hotărâri pe parcurs.

## 7. Altfel la fiecare joc

| Faptul | Unde se vede |
|---|---|
| Dosarele încap într-un context, sau rămân pagini pe dinafară | Lungimea documentelor, pasajele lăsate afară |
| Verificatorul are sursa lui, sau citește doar ce i-a spus cel dinainte | Ce a primit la intrare |
| Cine citește din afară: nimeni, contabilitatea, sau biroul care caută cereri repetate | Jurnalul de citiri, apoi omul |
| Cazurile grele sunt rare sau dese | Douăsprezece luni de cereri, nu doar cele 40 |

**Nu orice cititor e sfânt.** Unul are nevoie de câmp ca să închidă luna, altul îl are doar din obișnuință. Afli care când îi vezi munca.

**Verificatorul nu e o cheie da sau nu.** La fiecare variantă vezi trei numere: greșeli prinse, răspunsuri bune trimise degeaba înapoi și greșeli făcute de amândoi la fel. Un cercetaș bun poate face inutil chiar și un verificator bun.

## 8. Ce vezi la final

Trei rezultate separate, niciodată adunate într-o singură notă:

1. **Cost și așteptare.**
2. **Hotărâri greșite** către clienți.
3. **Promisiuni păstrate** față de cei care se bazau pe sistem.

O variantă poate fi cea mai rapidă, cea mai ieftină și cea mai corectă, **și tot să nu poată fi lansată**. Asta e lecția pe care nu o dă niciun alt client.

Ultima întrebare: „Ce făcea sistemul ăsta, fără ca nimeni să-ți fi cerut să păstrezi?”

## 9. Ce am verificat

Trei calcule de probă, aruncate după aceea. Cifrele sunt din ultimul: 32 de situații, dolari pe săptămână. Sistemul moștenit costă în medie 2.852 $, cu tot cu greșeli și așteptare. Cine știe totul îl duce la 1.269 $. Tabelul arată cât iei din diferență. O variantă care nu poate fi lansată aduce zero: rămâne sistemul vechi.

| Cum joci | Din câștigul posibil |
|---|---:|
| Judeci bine tot și mergi la omul care citește din afară | 100% |
| Păstrezi toată piesa scumpă, din precauție, și judeci bine restul | 74% |
| Cel mai bun plan fix | 74% |
| Judeci bine tot, dar nu cauți cititorii | 50% |

- **Clipa din secțiunea 4 ține.** Cine nu caută cititorii e oprit la lansare în 16 situații din 32. În toate 16, varianta lui are cifre mai bune decât cea mai bună variantă care se poate lansa. Jumătatea vine din felul în care am împărțit situațiile, nu e o descoperire.
- **Cinci feluri de a împărți munca sunt undeva cele mai bune:** un singur agent, cazurile grele la un agent și cazurile grele la specialiști deodată, câte 8 situații; pași ficși și cazurile grele la specialiști pe rând, câte 4. Niciun plan întreg nu câștigă în mai mult de 4 din 32.
- **Specialiști la toate cererile** nu câștigă nicăieri cu cifrele de bază, doar când greșelile sunt mai scumpe sau modelele mai ieftine. E cinstit: adesea sunt prea mult.
- **Ține și cu alte cifre.** Am schimbat pe rând prețul greșelilor, al așteptării, al modelelor, întreținerea și orele, 17 variante: fără cititori iei 50–58%, din precauție 54–82%.

**Ce au stricat primele două calcule:**

| Ce a ieșit | Ce am schimbat |
|---|---|
| Cine relua toate variantele lua 92% fără să caute vreun cititor | O promisiune ruptă oprește lansarea |
| Cine păstra toate câmpurile „din precauție” lua 91%, apoi 95% | Sistemul scrie vreo douăzeci de câmpuri. Să le păstrezi pe toate înseamnă să păstrezi piesa scumpă |
| Cazurile grele trimise la specialiști păreau să păstreze câmpul la toate cererile | Greșeala mea: cererile simple nu mai trec pe la piesa care îl scrie |
| Dacă o căutare depinde de alta conta doar 1–5% | Scos dintre fapte. Rămâne un exemplu fix |

**Ce rămâne slab:**

- **Verificatorul e tot o cheie.** Cu cifrele de bază, dacă are sursa lui îl păstrezi, dacă nu, pui o regulă, de fiecare dată. Se schimbă doar când greșelile sunt ieftine sau când trimite multe înapoi. De reparat la reguli.
- **Orele nu strâng.** Cu 14, 18 sau 24 de ore ies aproape aceleași cifre. Orele sunt acolo ca să nu poți construi tot, dar calculul nu arată că aleg ceva.
- Precauția mai bună de 80% apare când așteptarea e scumpă sau modelele ieftine. Atunci a păstra piesa chiar e rezonabil.
- Calculul presupune un jucător care judecă perfect ce a aflat. Măsoară regulile, nu jucătorul.

## 10. Prin ce diferă de ce avem

| Cel mai apropiat | Ce făceai acolo | Ce e nou aici |
|---|---|---|
| [Piesa greșită](chapter-2.md) | Schimbai o piesă și comparai răspunsurile | Afli ce aduce fiecare piesă și cui |
| [Schimbarea altcuiva](someone-elses-change.md) | Judecai schimbări propuse | Refaci legăturile unui sistem care merge deja |
| [Construcția](fde-construction.md) | Spuneai ce să facă programul | Găsești promisiuni pe care nu le-a scris nimeni |
| Nivelul 5 | Limitai uneltele unui agent | Hotărăști câți agenți și cum împart munca |

## 11. Riscuri

- **Sunt șase părți FDE construite și niciuna jucată de autor.** Codex ar juca întâi Northline, Redwood și șase luni de carieră, apoi ar construi. Sunt de acord. Știm că regulile țin, nu că e plăcut. Wireframe-ul e ieftin și poate merge înainte; regulile și ecranul ar trebui să aștepte.
- Poate părea „bancul Norei, cu mai multe cutii”.
- O diagramă cu șase piese nu încape ușor la 375 px. Pe telefon va fi o listă, cu ce e legat aprins.

## 12. Prima bucată

Un wireframe de 12 minute: un sistem, opt cereri, un cititor din afară, trei hotărâri. Apoi a doua situație, în care piesa scumpă chiar e de prisos.

1. Urmărești o cerere de la un capăt la altul.
2. Cercetezi cheltuiala cea mai mare și afli cine folosește ce produce.
3. Schimbi legăturile, reiei cererile și recomanzi, cu o regulă de întoarcere.

**Mă opresc dacă:**

- câștigi scoțând ce e mai scump și punând la loc ce se înroșește, fără să urmărești nicio informație;
- a păstra piesa scumpă, din precauție, e mereu destul de bine;
- autorul spune că seamănă cu bancul Norei.

**Nu intră:** personal, găzduire, negociere, al doilea client, calendar de lansare, produse cu nume adevărate.

## 13. Ordinea

- [ ] **Autorul joacă** ce poate din Northline, Redwood și carieră. Poate schimba planul ăsta cu totul.
- [x] **F7a. Calculul refăcut,** cu orele și cu verificatorul nou. Precauția câștiga, deci planul s-a schimbat: [cifrele](#9-ce-am-verificat).
- [x] **F7b. Wireframe jucabil,** în artefactul comun. Verificatorul și împărțirea muncii s-au schimbat acolo: [ce și de ce](../design/wireframe-fde-inherited-system.md#ce-a-schimbat-codex).
- [x] **F7c. Regulile și testele:** `sim/summit.ts` și `sim/summit.test.ts`. [Cifrele](#15-regulile-din-joc).
- [x] **F7d. Ecranul, salvarea, două limbi:** `ui/summit/`, `levels/summit.ts`, `game/summit.ts`. [Cum arată](#16-ecranul-din-joc).

**Ce trebuie să dovedească testele:** niciun obicei nu câștigă în mai mult de o treime din situații; cine nu caută cititori ajunge uneori la varianta cu cele mai bune cifre, dar care nu poate fi lansată; orice pagubă se putea vedea înainte; fiecare fel de a împărți munca e undeva cel mai bun sau e scos.

## 14. Unde m-a corectat Codex

| Ce propuneam | Ce a rămas |
|---|---|
| Tema e „un agent sau mai mulți” | Tema e înțelegerea unui sistem străin. Câți agenți e una dintre hotărâri |
| Pentru fiecare piesă: păstrezi, unești, înlocuiești, scoți | Urmărești o informație și schimbi legăturile |
| Reluarea verde ascunde un fel de cerere care lipsea | O avem deja la Nora. Reluarea e corectă, dar nu vede cine citește din afară |
| Cel mult două variante | Două zile de lucru; o schimbare mică costă mai puțin decât una mare |
| Câmpul pierdut costă bani | E o promisiune ruptă față de un om și se arată separat |
| „Fiecare arhitectură câștigă undeva” | Greșit: cinci din șapte. A observat din cifrele mele |

## 15. Regulile din joc

`src/sim/summit.ts`, cu 27 de teste. Sunt 128 de sisteme și vin toate, câte unul, înainte să se repete vreunul. Primele trei predau lucruri diferite: Linda are nevoie de numărul de cont; nimeni nu are nevoie de nimic; partea scumpă își merită banii.

**Ce am reparat față de wireframe:**

| Ce era slab | Cum e acum |
|---|---|
| O vizită costa o oră din 16, aproape nimic | Costă 2 din 14 |
| Vizita spunea ce câmp contează | Arată doar ce fac mâinile omului: folosește câmpul sau trece peste el |
| Jurnalul arăta numai cititori adevărați | Arată și câmpuri pe care cineva le deschide din obișnuință, până la patru. Nu spune de ce |
| Verificatorul cu dosar prindea tot | De la un singur agent primește doar paginile păstrate de el, deci greșesc la fel |
| Luna de după era o proporție | Cereri noi, amestecate, din aceleași feluri ca cele 40. Greșelile, așteptarea și banii se numără pe ele |

**Cât iei din câștigul posibil:**

| Cum joci | Parte |
|---|---:|
| Citești jurnalul, mergi la oameni și știi ce ar face fiecare variantă. E o limită, nu un jucător | 97% |
| La fel, dar știi numai ce ai construit și încerci pe rând | 89% |
| Păstrezi tot ce scrie în jurnal, fără nicio vizită | 86% |
| Începător care merge la oameni și trage concluzii simple, fără să compare prețuri | 81% |
| Lași mereu partea scumpă | 74% |
| Cea mai bună variantă fixă | 66% |
| Nu întrebi pe nimeni cine citește | 47%, iar în 70 de sisteme din 128 oprești munca cuiva |

100% înseamnă cea mai bună variantă pentru cine știe totul și face doar vizitele care contează. Toate cele șapte feluri de a împărți munca și toate cele trei verificări sunt undeva cele mai bune. Nicio variantă nu e cea mai bună în mai mult de 12 sisteme.

**Codex a citit regulile** (doar critică, fără cod) și a găsit opt lucruri, toate reparate. Cele mai grave: ajungeai la pașii ficși cu 3 ore în loc de 6, dacă treceai întâi prin sortare; finalul nu spunea că ai văzut un câmp în jurnal și n-ai mers să întrebi; cifra de 97% era prezentată ca a unui jucător.

**Ce rămâne slab:**

- Cele 40 de cereri vechi seamănă perfect cu luna care vine. În realitate, nu. L-am lăsat așa ca lecția să rămână una singură: cine citește din afară.
- Cine păstrează tot ce scrie în jurnal ia 86%, cu puțin sub cine încearcă pe rând. Vizita ajută, dar nu decide partida.
- Cu 20% mai multe greșeli decât azi e limita pe care o acceptă Karen. E o alegere a jocului, nu un calcul statistic.
- Calculul nu spune dacă e plăcut. Asta află doar autorul, jucând.

## 16. Ecranul din joc

Patru pagini, în ordinea asta: **O cerere**, **Versiunea ta**, **Cine îl citește**, **Recomandarea ta**. „Cine îl citește” stă după versiune, ca ordinea butoanelor să nu dea răspunsul.

- **O cerere.** Alegi un lucru (decizia, suma sau un câmp) și se aprind părțile care îl ating. Apeși pe o parte și citești ce a primit și ce a spus. Sub ele stă ce e în afara sistemului; cine citește un câmp apare abia după log.
- **Versiunea ta.** Cele 40 de cereri sunt pătrate care se pot apăsa. Roșu e greșit, albastru era greșit și s-a îndreptat. Tabelul nu spune niciodată că un câmp îi trebuie cuiva, doar câte câmpuri se scriu.
- **Cine îl citește.** Log-ul e gratuit și dă un nume. Vizita costă 2 ore și arată doar ce fac mâinile omului.
- **Finalul.** Trei rezultate alături, care nu se adună: factura și așteptarea, deciziile, munca altora. Apoi prima lună, și ce făcea sistemul fără să fi spus cineva.

Orele sunt puține intenționat: cu amândouă vizitele rămân 10, iar cea mai bună versiune din primul sistem cere 12. Log-ul spune pe cine merită să vizitezi.

Salvarea ține pașii și planșeta, sub cheia `agentopolis-summit`. Ușa din oraș apare după Redwood, iar finalul de la Redwood trimite aici, apoi de aici la carieră.

Jucat prin clicuri, de la început la sfârșit, la 1440, 1280, 768 și 375 px, în amândouă limbile. Nu l-a jucat încă un om.
