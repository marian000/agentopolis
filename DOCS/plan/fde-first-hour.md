# F5, prima oră: unde se pierde de fapt timpul?

- **Data:** 30 decembrie 2026
- **Stare:** plan, cu un [wireframe jucabil](../design/wireframe-fde-first-hour.md) pe care autorul nu l-a jucat. În joc sunt construite [regulile și testele](#15-ce-a-ieșit-din-reguli) și [ecranul](#16-ecranul), la `#/redwood`; autorul nu l-a jucat. Un [calcul de probă](#9-ce-am-verificat), refăcut după reparații, arată că ideea ține, și cu alte cifre. Ce nu poate arăta: dacă schița e plăcută de făcut.
- **Se leagă de:** [simulatorul FDE](fde-simulator.md), pasul F5. Vine după [Brightwater](fde-second-client.md) (`#/brightwater`).
- **Cine a contribuit:** două runde cu Codex (`gpt-6.3-astra`), doar pe idei. A primit planurile, regulile din cod, [manualul FDE](https://github.com/lilyanAhmetoglu/fde-interview-handbook), [cursul Microsoft](https://github.com/microsoft/generative-ai-for-beginners) și [OpenTTD](https://github.com/OpenTTD/OpenTTD).

Firma, oamenii și cifrele sunt inventate pentru joc.

## 1. Întrebarea

La Northline și la Brightwater știai de la început cum merge munca: jocul ți-o arăta. Aici nu ți-o arată nimeni.

> **Un director îți cere un lucru anume. Cum afli, într-o oră, dacă lucrul acela schimbă ceva?**

E pasul de dinaintea oricărui proiect și seamănă cu proba de descompunere de la interviurile pentru FDE: o problemă vagă, puțin timp, niciun răspuns unic.

## 2. De ce nu cariera fără sfârșit

F5 era „cariera fără sfârșit, doar dacă primele patru țin”. Nu știm asta, fiindcă autorul nu le-a jucat. O carieră cere bani, echipă, progres și clienți generați înainte să știm dacă munca în sine place.

| Varianta | De ce nu acum |
|---|---|
| Cariera fără sfârșit | Prea mult de construit pe o presupunere |
| Preiei sistemul făcut de altcineva | Bună dacă, după Brightwater, vrei mai multă construcție. E alternativa la planul ăsta |
| Același adevăr, spus la trei oameni | Mai bună ca final al unui client decât ca parte separată |
| Încă un client mare, scris de mână | Costă cât primele două și nu răspunde la nicio întrebare nouă |

**Prima oră** e mică, se joacă de mai multe ori și arată dacă ai învățat ceva: client necunoscut, fără Ruth. Dacă ține, din ea poate crește cariera.

## 3. Clientul: Redwood Print

O tipografie comercială. Primește vreo 150 de cereri de ofertă pe săptămână și le pierde pe multe. O singură firmă, care poate avea probleme cu adevărat diferite. Nu generăm firme și industrii până nu știm că descompunerea place.

| Omul | Ce spune | Ce știe |
|---|---|---|
| Paula, directoare | „Concurența răspunde în zece minute. Ne faceți un AI care scrie ofertele?” | Cât a pierdut, nu și de ce |
| Greg, ofertare | „Scriu cât pot de repede.” | Ce cereri sunt ciudate și cât durează |
| Tanya, producție | „Le confirm când ajung la birou.” | Ce mașini sunt libere cu adevărat |
| Un client care a plecat | „Am comandat în altă parte.” | Dacă a contat timpul, prețul sau o promisiune greșită |

## 4. Clipa de ținut minte

Urmărești o comandă de ieri:

| Ora | Ce s-a întâmplat |
|---|---|
| 09:12 | Clientul cere oferta |
| 09:19 | Greg a terminat-o |
| 11:20 | Clientul comandă în altă parte |
| 11:30 | Producția confirmă că are mașină liberă |
| 11:30 | Oferta pleacă |

Pui în locul lui Greg un asistent care scrie oferta în treizeci de secunde și reiei ziua de ieri. **Oferta pleacă tot la 11:30**, cu zece minute prea târziu.

Paula: „Atunci pe ce să dau banii?”

Ai dovedit singur, cu o încercare, că soluția cerută nu schimbă nimic. În altă partidă, scrisul ofertelor chiar e problema, iar Paula are dreptate.

## 5. Ce faci cu mâinile

Un singur spațiu de lucru: cererile săptămânii, o linie a timpului și o schiță goală a procesului.

| Mișcarea | Ce faci | Costă timp? |
|---|---|---|
| Urmărești | Deschizi o cerere și îi vezi emailurile, orele și fișele | Nu |
| Legi | Pui evenimentele în schiță și spui ce așteaptă după ce | Nu |
| Compari | Suprapui o comandă câștigată și una pierdută și vezi unde se despart | Nu |
| Întrebi | Duci un eveniment la un om: „arată-mi”, „de ce aici?”, „cât de des?” | Da |
| Verifici | Compari ce spune o listă cu ce s-a întâmplat | Da |
| Încerci | Schimbi un pas în schița ta și reiei săptămâna | Nu |
| Propui | O schimbare, efectul la care te aștepți și un lucru pe care nu l-ai verificat | Închide ora |

Două reguli:

- **Încercarea folosește schița ta, nu procesul adevărat.** Dacă nu ai legat oferta de confirmarea producției, asistentul pare să rezolve tot. Greșeala ta trebuie să se vadă în rezultat, nu într-un mesaj de eroare.
- **Trecutul nu alege singur schița bună.** Reiei gratis săptămâna fără nicio schimbare și vezi ce ore nu ies, deci ce lipsește. Dar mai multe schițe trebuie să explice la fel de bine trecutul și să prezică altceva după o schimbare. Atunci nu mai ajunge să potrivești legături, trebuie să întrebi pe cineva. Deprinderea de luat acasă: o explicație care se potrivește nu e încă dovedită.

### Cea mai mică schiță

Trei cartonașe, unul sub altul, cu liste și căsuțe. Fără tras cu mouse-ul, deci merge din tastatură și la 375 px.

| Cartonașul | Ce alegi |
|---|---|
| Scrie oferta | Începe după: cererea clientului |
| Confirmă mașina | Începe după: cererea sau oferta scrisă; ori nu e nevoie |
| Trimite oferta | Așteaptă: oferta, confirmarea, sau amândouă |

Exemplul cel mai bun a ieșit din calcul. Tanya confirmă la 11:30 și la 14:40. Două explicații se potrivesc **exact** cu aceeași săptămână:

| De ce de două ori pe zi? | „Confirmă la fiecare oră” | „Citește direct tabela” |
|---|---|---|
| Atunci se face planul mașinilor | Nu schimbă nimic | Merge foarte bine |
| Atunci apucă ea să răspundă, iar planul se schimbă tot timpul | Merge foarte bine | Tabela e în urmă, promiți greșit |

Nicio oră din inbox nu le desparte. Le desparte o întrebare pusă Tanyei.

Ora e în joc, nu pe ceas: 60 de minute de cheltuit pe oameni. Citești și gândești cât vrei.

## 6. Ce poți propune

- un asistent care scrie ofertele standard;
- confirmarea producției la fiecare oră, nu de două ori pe zi;
- citirea directă a tabelei de mașini, fără confirmare;
- oferta trimisă imediat, cu termenul „de confirmat”;
- cereri standard întâi, cele ciudate după;
- un coleg care ajută la orele de vârf;
- două dintre ele împreună, sau nimic.

Unele nu au AI. „Nimic” e un răspuns permis, cu dovezi.

## 7. Altfel la fiecare joc

Șase fapte, independente, fiecare da sau nu: 64 de situații. Trei se văd gratis în inbox, trei se află doar de la oameni.

| Faptul | Unde se vede |
|---|---|
| Cererile vin grămadă sau pe rând | Inbox |
| Multe cereri sunt ciudate | Inbox, ofertele terminate |
| Aproape orice ofertă așteaptă producția | Inbox, orele din fișe |
| Planul mașinilor se schimbă de două ori pe zi sau tot timpul | Tanya |
| Clienții pleacă din cauza timpului sau a promisiunilor încălcate | Un client care a plecat |
| Tipografia e plină sau mai are loc | Tanya, colegul care pregătește fișierele |

Paula spune aceeași frază de fiecare dată.

## 8. Ce vezi la final

Patru săptămâni cu schimbarea ta. Se arată separat comenzile câștigate, cât a așteptat clientul, orele oamenilor și promisiunile încălcate. Lângă ele stau schița ta și procesul adevărat, cu diferențele marcate.

Previziunea se adună cu cele de la ceilalți clienți, pentru „cât de bine te cunoști”. Fără notă și fără „ai trecut interviul”: jocul nu știe cum angajează o firmă.

**Ruth nu e aici.** Așa era hotărât pentru al treilea client.

## 9. Ce am verificat

O simulare a unei săptămâni la tipografie: 64 de situații, 19 planuri (o schimbare, două sau niciuna), câte 200 de săptămâni. Scorul e în dolari pe săptămână: comenzi câștigate, minus greșeli, timpul oamenilor, munca lăsată baltă și construcția. E o probă aruncată, nu regulile jocului.

Firma câștigă 4.124 $ fără tine. Cine știe totul o duce la 5.032 $. Tabelul arată cât iei din diferență:

| Cum hotărăști | Din câștigul posibil |
|---|---:|
| Știi totul | 100% |
| Citești inboxul și pui două întrebări, a doua după răspunsul primei | 98% |
| Citești inboxul și pui o întrebare, aleasă după ce ai citit | 82% |
| Citești inboxul și pui mereu aceeași întrebare, cea mai bună | 71% |
| Citești doar inboxul | 37% |
| Mereu același plan, cel mai bun dintre ele | 15% |
| Faci mereu ce cere Paula | -10% |
| Un coleg la vârf și confirmare la fiecare oră, planul prudent de data trecută | -28% |

**Cele trei slăbiciuni din primul calcul:**

| Era | Ce am schimbat | Acum |
|---|---|---|
| Planul prudent lua 83% fără să afle nimic | Cine ajută lasă altă muncă, iar o tipografie plină nu poate tipări comenzi în plus fără ore suplimentare | Pierde: strică firma în 34 din 64 de situații |
| Paula nu avea niciodată dreptate singură | Cererile standard chiar se scriu repede, cu verificare. Asistentul ia însă trei din zece cereri ciudate drept standard | Are dreptate singură în 2 situații și e la cel mult 50 $ de cel mai bun plan în 8. AI-ul e în planul cel mai bun în 21 din 64 |
| Două lucruri aflate, oricare, ajungeau | Planul mașinilor, cu cele două explicații | O întrebare aleasă ia 82%, una mereu la fel 71% |

- **Cincisprezece planuri** sunt undeva cele mai bune. Niciunul nu câștigă în mai mult de 10 situații din 64.
- **„Nu schimba nimic”** e cel mai bun în 10 situații, mereu când tipografia e plină și clienții pleacă din cauza promisiunilor. Acolo mai multe comenzi înseamnă mai multe întârzieri.
- **Clipa din secțiunea 4 ține:** când totul așteaptă producția, asistentul scade așteptarea doar de la 131 la 119 minute. Confirmarea la fiecare oră o scade la 43, dacă planul se schimbă tot timpul, sau deloc, dacă nu.

**Ține și cu alte cifre?** Am schimbat pe rând răbdarea clienților, prețul greșelilor, cât de des se încurcă asistentul, costul construcției și câte cereri vin: nouă variante, cu cereri pe rând și grămadă. Fiecare a avut câte 30 de săptămâni pe situație.

- Peste tot, o întrebare aleasă a luat 72–88%, iar două 96–99%.
- Doar inboxul nu a trecut de 55%, iar cel mai bun plan fix de 45%.
- Cel mai fragil e cât de des are Paula dreptate singură: între 0 și 4 situații din 32.

**Ce rămâne slab:**

- Paula are dreptate singură prea rar. În wireframe, a doua situație trebuie să fie una dintre acelea, altfel jucătorul învață „nu lua AI”.
- Două întrebări bune ajung aproape de maxim. Ora trebuie să încapă cam atât, plus o greșeală, altfel nu mai e o alegere.
- Greutatea venirii grămadă e mică: fără ea pierzi 2%. Rămâne fiindcă se vede gratis și îi dă dreptate Paulei.
- Calculul presupune că jucătorul judecă perfect ce a aflat. Un începător va lua mai puțin; asta măsoară regulile, nu proba.
- Nu știm dacă schița e plăcută sau e muncă de birou. Asta poate spune doar wireframe-ul.

## 10. Prin ce diferă de ce avem

| Cel mai apropiat | Ce făceai acolo | Ce e nou aici |
|---|---|---|
| O dimineață la Frank | Vedeai unde se pierde timpul, pas cu pas | Pașii îi găsești tu |
| Northline, zece zile | Procesul era dat, sursa mințea | Procesul lipsește |
| Brightwater | Compuneai regula pentru documente | Compui explicația și o pui la încercare |

## 11. Prima bucată

Un wireframe de 10–12 minute: o situație, vreo opt cereri, schița, trei oameni, o încercare, o propunere. Apoi a doua situație, cu aceeași frază a Paulei.

**Mă opresc dacă:**

- câștigi alegând cel mai mare număr de pe linia timpului;
- găsești schița bună încercând toate legăturile, fără să întrebi pe nimeni;
- schița durează mai mult decât încercările;
- a doua partidă se joacă la fel ca prima;
- după Brightwater, autorul vrea mai multă construcție, nu încă o investigație. Atunci trecem la „preiei sistemul făcut de altcineva”.

**Semnul bun:** „Dă-mi altă firmă. Acum știu ce trebuia să întreb.”

## 12. Ordinea

- [ ] **F5a. Autorul joacă Northline, construcția, pilotul și Brightwater,** iar eu repar ce nu merge. Poate schimba planul ăsta cu totul.
- [ ] **F5b. Calculul refăcut.** Făcut, se bifează de autor. Cele trei slăbiciuni sunt reparate: [cifrele](#9-ce-am-verificat).
- [ ] **F5c. Wireframe jucabil,** în artefactul comun. [Făcut](../design/wireframe-fde-first-hour.md), autorul nu l-a jucat încă.
- [ ] **F5d. Regulile și testele.** [Făcute](#15-ce-a-ieșit-din-reguli), se bifează după ce autorul joacă.
- [ ] **F5e. Ecranul, salvarea, două limbi.** [Făcute](#16-ecranul), se bifează după ce autorul joacă.

**Nu intră:** firme generate, bani și echipă, cronometru adevărat, notă de interviu, desen liber cu mouse-ul (legăturile trebuie să meargă și din tastatură).

## 13. Unde m-a corectat Codex

| Ce propuneam | Ce a rămas |
|---|---|
| Clienți generați, altul la fiecare joc | O singură firmă, cu probleme cu adevărat diferite |
| Construim acum | Planificăm acum. Întâi se joacă ce există |
| Reluarea trecutului spune dacă schița e bună | Ar fi rezolvat schița singură. Mai multe explicații trebuie să se potrivească |
| Planul prudent ia 96% din maxim | Măsura greșită. Firma câștigă și fără tine; din ce puteai adăuga lua 83%. După reparație pierde |
| Un proces desenat liber | Trei cartonașe cu liste |

## 14. Pe ce ne bazăm

- [Ghidul despre proba de descompunere](https://www.aced.io/blog/decomposition-interview) (fost Exponent): 45–60 de minute, o problemă vagă, contează cum o împarți, ce presupui cu voce tare și ce poate merge prost. E făcut de o firmă care vinde cursuri și nu spune de unde știe.
- Alte ghiduri spun la fel, dar mai toate sunt tot materiale de pregătire. Nu avem o sursă oficială despre punctaj, deci jocul nu promite că te pregătește pentru interviul unei firme anume.

## 15. Ce a ieșit din reguli

Cifrele sunt inventate pentru joc. Regulile sunt în `src/sim/redwood.ts`, probele în `src/sim/redwood.test.ts`. Ecranul e descris în [secțiunea 16](#16-ecranul).

### Cum se joacă

1. **Citești.** Ziua de ieri are 30 de cereri, din care poți deschide opt. Din ele se vede dacă cererile vin grămadă, dacă multe sunt ciudate și dacă aproape toate așteaptă producția.
2. **Desenezi** cine are nevoie de confirmare, după ce începe producția, când răspunde și ce așteaptă oferta ca să plece. Încerci schimbări, iar ziua de ieri se reia după desenul tău.
3. **Întrebi**, 60 de minute. Trei întrebări descoperă câte ceva și costă împreună 65, deci una rămâne mereu nepusă.
4. **Propui** cel mult două schimbări, cât aduc, cât ești de sigur și ce n-ai verificat. Arăți o cerere deschisă pe care desenul tău o explică.

Șase lucruri, fiecare da sau nu, dau 64 de tipografii. Trei se citesc din hârtii, trei se află doar de la oameni.

### Ce dovedesc testele

| Cum joci | Din câștigul posibil |
|---|---:|
| Cel mai bun plan fix (cererile simple întâi) | 15% |
| Mereu asistentul | -3% |
| Doar hârtiile | 39% |
| Hârtiile și o întrebare bună | 61–72% |
| Hârtiile și două întrebări bune | 81–90% |
| Ești nou: hârtiile, două întrebări, reguli simple | 46% |

- Primele rânduri cu întrebări sunt o limită: jucătorul de probă știe pe de rost cât aduce fiecare plan. Un om nu știe.
- Ziua de ieri nu spune nimic despre cele trei lucruri ascunse, nici prin reluare.
- Exact două desene explică toate cele 30 de oferte, în fiecare tipografie. Se deosebesc numai când ceri confirmare la fiecare oră.
- Cincisprezece planuri diferite sunt undeva cele mai bune. În opt tipografii, cel mai bine e să nu schimbi nimic; în 18, cel mai bun plan aduce sub 100 de dolari pe săptămână.
- Prima tipografie e mereu cea din wireframe: asistentul singur aduce 298 din 2.379 de dolari. În a doua, Paula are aproape dreptate: 724 din 751.

### Ce s-a reparat după Codex

- O ofertă terminată a doua zi putea pleca înainte să fie scrisă, iar munca rămasă seara dispărea.
- Colegul lua cereri și când Greg era liber.
- Unul dintre lucrurile ascunse alterna la fiecare partidă, deci se putea ghici. Acum ordinea e amestecată.
- Clientul care a plecat putea fi unul care n-ar fi comandat oricum.
- Puteai propune fără să citești și fără un desen care să explice ceva.
- Jucătorii de probă primeau direct ce scrie în hârtii. Acum citesc cele opt cereri.

### Ce rămâne slab

- Desenul e obligatoriu, dar nu trebuie să fie bun: ajunge o singură cerere explicată. Testele nu dovedesc că desenul te ajută să câștigi, doar că separă două explicații.
- Jucătorul nou, cu reguli simple, câștigă puțin mai mult decât cel care citește doar hârtiile și știe totul pe de rost.
- Desenul lasă asistentul să recunoască orice cerere ciudată, și după ce Greg ți-a arătat că nu poate.
- Aproape orice plan ales din obișnuință pierde bani în medie. E realist, dar poate descuraja.

## 16. Ecranul

Se joacă la `#/redwood`. Ușa apare pe ecranul orașului după ce termini Brightwater, iar finalul Brightwater are o legătură spre el. Nu duci nimic cu tine de la clienții dinainte și nu ai pe cine întreba: Ruth nu apare aici.

| Pagina | Ce faci |
|---|---|
| Ieri | Vezi opt cereri pe o linie de timp, le deschizi, citești e-mailul și orele notate |
| Schița | Completezi trei cartonașe, reiei ziua de ieri, încerci cel mult două schimbări |
| Oamenii | Pui întrebări cât țin cele 60 de minute |
| Propunerea ta | Alegi schimbarea, arăți o cerere, spui la ce te aștepți și ce nu ai verificat |

La final vezi o săptămână obișnuită înainte și după, schița ta lângă tipografia adevărată, ce nu arătau hârtiile și de ce schimbarea a adus atât.

Aceiași opt clienți scriu în fiecare tipografie, dar oricare poate avea o cerere obișnuită sau una ciudată, deci numele nu spune nimic. Ce vrea clientul se vede abia după ce deschizi cererea.

**Fișierele:** textele în `src/levels/redwood.ts`, salvarea în `src/game/redwood.ts`, desenul în `src/ui/redwood/`, româna în `src/i18n/ro/redwood.ts`.

### Ce s-a reparat pe parcurs

- Cele opt cereri veneau aproape toate de dimineață și puteau păcăli. Acum sunt alese din toată ziua.
- După Codex: presupunerea despre planul mașinilor spune acum exact pe ce se sprijină schimbarea aleasă. Înainte, finalul putea confirma o explicație greșită.
- După Codex: vina pentru prețurile greșite cade pe asistent doar dacă, fără el, ar fi fost mai puține. Înainte putea lua vina tabelei.
- După Codex: ecranul spune din timp că prețul construcției se împarte pe șase luni, altfel nu aveai cum să ghicești câștigul.
- După Codex: Paula nu mai spune că se muncește mai mult când de fapt doar se câștigă mai puțin.
- Dacă browserul nu poate salva, ecranul o spune. Celelalte ecrane încă nu o fac.

### Ce rămâne slab

- O cerere care pleacă la ora din schiță dovedește puțin. Textul spune acum doar atât, dar regula acceptă și o schiță greșită.
- A fost verificat în browser la 1280×720, 768 și 375 px, nu pe un telefon adevărat.
- Nu se știe încă dacă schița e plăcută de făcut. Asta arată doar jocul.
