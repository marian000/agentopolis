# F3, pilotul: cine face munca pe care n-o numără nimeni?

- **Data:** 30 decembrie 2026
- **Stare:** plan, cu un [wireframe care se poate juca](../design/wireframe-fde-pilot.md). [Regulile](#13-ce-a-ieșit-din-reguli) și [ecranul](#14-ecranul) sunt construite și se joacă la `#/pilot`. Autorul nu l-a jucat încă.
- **Se leagă de:** [simulatorul FDE](fde-simulator.md), pasul F3. Continuă după [construcția](fde-construction.md) (`#/construction`).
- **Cine a contribuit:** două runde cu Codex (`gpt-6.3-astra`), doar pe idei. A primit codul, planurile, [manualul FDE](https://github.com/lilyanAhmetoglu/fde-interview-handbook), [cursul Microsoft](https://github.com/microsoft/generative-ai-for-beginners), [studiul ZenML](https://www.zenml.io/llmops-database/forward-deployed-engineering-for-enterprise-llm-adoption.md) și [ghidul de pe DEV](https://dev.to/truongpx396/the-forward-deployed-engineer-playbook-23d9).

Toate cifrele, firmele și sistemele sunt inventate pentru joc.

## 1. Întrebarea

Pilotul merge. Raportul e verde. Dar cât timp ești tu acolo, lumea din jur ajută: Denise repară, tu răspunzi la întrebări, depozitele sună. Munca asta nu apare nicăieri.

> **Ce muncă nevăzută ține sistemul în picioare, și cine o face după ce pleci?**

O parte trebuie să dispară. O parte trebuie să aibă un om, cu timp și cu drept de decizie. O parte e bine să rămână exact cum e.

## 2. Clipa de ținut minte

Joi după-amiază. Mark vrea să intre și tura de seară. Raportul spune: **31 de ore economisite săptămâna asta.**

Deschizi un transport reușit. Răspuns corect, rezervare corectă, clientul nu s-a plâns. Apoi te uiți la aceeași oră în ziua lui Denise. A primit un mesaj de la un coleg, a sunat la depozit, a corectat rezervarea și i-a spus colegului ce să scrie. Unsprezece minute.

Cauți altele la fel. **Denise a muncit paisprezece ore ca sistemul tău să arate bine.** De luni se întoarce la treaba ei.

## 3. Semnele

Raportul numără cererile intrate în sistem și cele terminate. Cinci lucruri nu se văd în el, și pot fi mai multe deodată:

| Ce se întâmplă | Unde se vede |
|---|---|
| Denise repară pe tăcute | Rezervarea finală diferă de ce a propus programul |
| Tura de seară ocolește programul | Emailurile primite sunt mai multe decât cererile din sistem |
| Munca s-a mutat la depozite | Registrul lor de apeluri, nu al dispeceratului |
| Aceeași verificare se face de două ori | Două persoane au deschis aceeași fișă, la câteva minute |
| Întrebările vin la tine | Mesajele tale din ultima săptămână |

Aprobarea fără citit nu e a șasea cauză. Construcția o are deja: Denise observă mai puțin când are mult de comparat.

**Un transport se urmărește în patru rânduri:** ce a propus programul, ce a făcut omul, ce s-a întâmplat, cine a plătit minutele.

### Uneori ocolirea e corectă

Jocul nu spune nicăieri că tura de seară are dreptate. Alegi un transport de seară și îl refaci în ambele feluri:

| | De mână | Cu programul |
|---|---:|---:|
| Găsește transportul | 15 s | 5 s |
| Verifică depozitul | 25 s | 25 s |
| Corectează ce a propus programul | | 45 s |
| Trimite confirmarea | 20 s | 10 s |
| **Total** | **60 s** | **85 s** |

Omul de seară are deja tabla depozitului deschisă, iar programul citește datele de aseară. Apoi numeri: câte cereri de seară sunt așa? Poate 70%, poate 8%. **Un caz arată că se poate. Abia numărătoarea arată cât contează.**

## 4. Hotărârea: schimbi felul de lucru

Prima mea variantă avea cinci cauze și, la fiecare, patru butoane. Codex a numit-o corect un tabel de optimizat. Acum schimbi felul de lucru, iar semnele se recalculează toate din el:

| Schimbarea | Ce atinge | Ce lasă în urmă |
|---|---|---|
| Tabla depozitului, în program | Reparațiile lui Denise, tura de seară, apelurile la depozite | O legătură de care trebuie să aibă grijă Alan |
| Un om de serviciu, cu drept să aprobe | Cazurile care așteaptă seara, întrebările către tine | Timpul lui în fiecare săptămână și acordul șefului |
| Cererile grele rămân la oameni | Reparațiile | Mai puține ore economisite |
| Depozitele văd singure schimbările | Apelurile lor | O listă de ținut la zi |
| O singură verificare | Munca făcută de două ori | Dacă a doua chiar prindea ceva, greșelile ies pe ușă |
| Instrucțiuni pentru cazuri rare | Întrebările către tine | Se învechesc |
| Intră și tura de seară | Mai multe cereri | Tot ce e mai sus, înmulțit |

**„Lasă așa” e un răspuns bun** când Denise rezolvă în 90 de minute pe săptămână ce ar cere 60 de ore de programat.

Un om nu preia ceva doar fiindcă are minute libere. Trebuie să aibă acces, să se priceapă, să fie acolo la ora aceea, să poată hotărî și să fie de acord șeful lui. Lipsa oricăruia se vede în ziua de probă.

## 5. Ziua de probă: predarea pe dos

Înainte să pleci, Northline lucrează singură o zi, iar tu stai și privești. Poți interveni oricând, dar **fiecare intervenție rămâne scrisă**: aici firma nu se descurcă fără tine.

La 10:40 vine o excepție. Alan are acces, Denise înțelege transportul, și niciunul nu știe cine are voie să aprobe. Te uiți la ceas.

Asta înlocuiește ideea mea, să pleci cinci zile. „Concediul” face deja asta.

## 6. Patru opriri, 20–25 de minute

F1 și F2 folosesc toate cele 300 de ore, până în săptămâna 12. Pilotul e după ele. Ai orele rămase din construcție și încă 24, cât prevede contractul pentru sprijin.

| Săptămâna | Minute | Ce faci |
|---|---:|---|
| 13 | 5 | Citești raportul lui Mark și spui ce nu numără |
| 14 | 7 | Urmărești transporturi, numeri câte sunt la fel, schimbi felul de lucru |
| 15 | 6 | Ziua de probă. Repari ce s-a văzut, dacă mai ai ore |
| 16 | 5 | Recomanzi: lărgești, rămâi la fel, restrângi sau oprești. Spui cine răspunde de ce |

Apoi trec patru săptămâni fără tine, calculate cu aceleași reguli. Ca în F1 și F2, spui înainte la ce te aștepți și cât ești de sigur.

**Întrebarea de la final:** „Ce parte din ziua de luni mai depinde de cineva care îți face o favoare?”

## 7. Ce se calculează

Pentru fiecare cerere, cele patru rânduri din secțiunea 3. Din ele ies toate orele. Nimic nu e scris de mână.

- **Nu există un contor de încredere.** Cine a corectat șase din ultimele zece schimbări de adresă începe să le facă singur. Cine a văzut treizeci bune la rând le citește mai repede. Ecranul spune că e o presupunere a jocului, nu o lege despre oameni.
- **Nu se scade aceeași greșeală de două ori.** Săptămâna de la sfârșitul construcției scade deja timpul lui Denise și urmările greșelilor. Ce simulăm aici caz cu caz înlocuiește cifra de acolo.
- **O schimbare nu se plătește o singură dată.** Orice legătură nouă cere cuiva timp în fiecare săptămână.

## 8. Ce vine din construcție

Pilotul ține o copie înghețată, cum face construcția cu cele zece zile.

| Vine | La ce folosește |
|---|---|
| Ce ai construit, modelul și comanda către agent | Ce propune programul la fiecare cerere |
| Cum se poartă la un răspuns pierdut și cum află depozitul | Reparațiile și apelurile |
| Ce are voie să scrie singur, și ce a cerut Irene | Cât are Denise de comparat |
| Orele rămase | Orele pilotului. Până acum nu foloseau la nimic |
| La ce te așteptai | Se compară cu ce iese |

Dacă Irene s-a lăsat convinsă de hârtii, asta nu spune că dispecerii folosesc programul. Cine a construit doar răspunsurile primește întrebări despre răspunsuri, fără povestea cu rezervările. Cine nu a făcut construcția preia pilotul altui inginer, numit clar exemplu.

**Lămurit în reguli:** secțiunea 10 din planul construcției pune primul client adevărat în F3, dar finalul ei arată deja o săptămână din pilot. Săptămâna aceea rămâne punctul de pornire, iar F3 începe cu prima hotărâre de după ea.

## 9. Altfel la fiecare joc

Secretul „Denise repară” se știe după prima partidă. De aceea se schimbă independent **cât de des, cât de grav, cât costă altfel și cine are timp**:

- Denise repară 14 ore pe săptămână greșeli care se pot evita. Merită programat.
- Denise rezolvă în 90 de minute cazuri cu adevărat rare. Rămân la ea.
- Denise verifică șase ore ce a verificat deja altcineva. Se oprește una din verificări.

Cine a mai jucat știe unde să se uite. Nu știe ce va găsi.

## 10. Ce am verificat

Două calcule de probă, separate de joc. Cifrele se vor schimba.

**Primul, cu cinci cauze și patru butoane:** lărgirea la tura de seară era cea mai bună în 99,8% din situații. Nu era o hotărâre. A trebuit să fac cererile de seară mai grele și pregătirea lor mai scumpă.

**Al doilea, cu schimbări care se ating între ele,** pe 384 de începuturi:

| Ce am căutat | Ce a ieșit |
|---|---|
| Planuri diferite care pot fi cele mai bune | 45. Cel mai des întâlnit, în 8% din cazuri |
| Orele din raport, când nu schimbi nimic | 18,0 pe săptămână |
| Orele adevărate, când nu schimbi nimic | 5,5 |
| Cel mai bun plan | 15,4 |
| Lărgești și nu schimbi nimic | -3,0 |
| Cel mai bun obicei fix (depozitele văd singure, o singură verificare) | 9,1, cel mai bun în 6% din cazuri |

Fiecare schimbare apare în cel puțin 15% din planurile bune și niciuna în mai mult de 63%. Lărgirea e bună în 55%.

**Ce nu spune calculul:** cât costă să afli și dacă ziua de probă schimbă vreo hotărâre. Asta arată regulile.

## 11. Ordinea

- [ ] **F3a. Wireframe jucabil, 12–15 minute.** Trei semne: reparațiile lui Denise, tura de seară, depozitele. Ziua de probă are trei întâmplări. La sfârșit, o săptămână obișnuită fără tine și o zi de vârf. [Făcut](../design/wireframe-fde-pilot.md), cu o săptămână de vârf în loc de o zi. Se bifează după ce îl joci.
- [ ] **F3b. Regulile și testele,** cu tot ce vine din construcție. [Construite](#13-ce-a-ieșit-din-reguli); se bifează după ce le joci pe un ecran.
- [ ] **F3c. Ecranul, salvarea, două limbi.** [Construite](#14-ecranul), la `#/pilot`; se bifează după ce joci.

**Nu intră:** alte modele, framework-uri, angajări, personalități, configurarea raportului.

**Mă opresc dacă:**

- câștigi mereu deschizând calendarul celui mai ocupat om și punându-i un înlocuitor;
- cele patru săptămâni fără tine doar confirmă ce știai deja.

**Semnul bun:** cineva amână singur lărgirea, deși raportul e excelent, fiindcă poate spune a cui muncă îl face să arate așa.

## 12. Unde m-a corectat Codex

| Ce propuneam | Ce a rămas |
|---|---|
| De ce nu mai folosesc oamenii programul | Repeta „Ieri mergea”. Acum: a cui muncă ascunde raportul |
| Pleci cinci zile, ca probă | Repeta „Concediul”. Acum: ei lucrează, tu privești |
| Pentru fiecare cauză: lasă, repară, dă-i cuiva, scoate | Schimbi felul de lucru, iar cauzele se ating |
| Repari o dată și gata | Cineva are grijă de reparație și după aceea |
| Cine are minute libere preia | Are nevoie și de acces, pricepere, drept de decizie și acord |

Cel mai aproape de F3 e „Un trimestru”: ce se repetă la fiecare magazin. Acolo numeri munca ta. Aici numeri munca altora, pe care nu ți-o arată nimeni.

## 13. Ce a ieșit din reguli

Cifrele de aici le înlocuiesc pe cele de probă din secțiunea 10. Sunt inventate pentru joc. Regulile sunt în `src/sim/pilot.ts`, probele în `src/sim/pilot.test.ts`.

### Cum se joacă

1. **Urmărești transporturi** (o oră fiecare). Sunt șapte, câte unul pentru fiecare semn, și sunt aceleași în fiecare joc. Vezi cine a plătit minutele.
2. **Numeri** (o oră). Un caz îți spune că un lucru există, doar numărătoarea spune cât de des. Poți număra patru lucruri: reparațiile, apelurile depozitelor, cererile de seară și ce prinde a doua verificare.
3. **Schimbi felul de lucru.** Șapte schimbări, între 2 și 20 de ore. Tabla, lista și instrucțiunile cer apoi timp în fiecare săptămână. Mark o eliberează pe Gail, șefa de tură, doar după ce îi arăți un număr.
4. **Îi lași singuri o zi** (o oră). Se întâmplă trei lucruri, iar la fiecare privești sau intervii. Dacă intervii, nu afli ce ar fi făcut ei. Abia ziua asta arată câte întrebări vin la tine și dacă oamenii chiar au timp.
5. **Recomanzi:** lărgești, rămâi la fel, restrângi la jumătatea liniștită a depozitelor sau oprești. Trec patru săptămâni, ultima cu o dată și jumătate mai multe cereri.

Orele sunt 26 pentru sprijin plus cel mult 12 din ce a rămas la construcție. Opt lucruri ascunse, fiecare des sau rar, dau 256 de situații. Se pun peste orice construcție terminată.

### Ce dovedesc testele

Măsurat pe șapte construcții, fiecare cu toate cele 256 de situații. Orele sunt economisite pe săptămână.

| Cum joci | Media | Cel mai bun |
|---|---:|---:|
| Știi totul dinainte și plătești doar cercetarea | 21,8 | |
| Numeri, îi lași o zi singuri, apoi hotărăști | 21,5 | în 71% din cazuri |
| Numeri, fără ziua de probă | 21,1 | 53% |
| Te uiți doar la reparațiile lui Denise | 18,0 | 29% |
| Știi jocul pe de rost, dar nu te uiți la nimic | 14,8 | 21% |
| Oprești mereu | 0 | 14% |
| Construiești tabla și lărgești | 1,0 | 2% |
| Îi dai lui Gail munca lui Denise | -5,5 | niciodată |
| Nu schimbi nimic | -8,0 | niciodată |
| Faci ce cere Mark: lărgești | -31,3 | niciodată |

- Sunt 94 de planuri diferite care pot fi cele mai bune. Fiecare schimbare apare în 26–45% din ele.
- Ziua de probă schimbă planul în 40% din cazuri.
- Primul semn de oprire din secțiunea 11 nu apare: un înlocuitor pentru omul cel mai ocupat nu ajunge niciodată singur.
- Înainte de numărătoare, toate situațiile arată la fel. Singura diferență e cât cere Alan pentru tablă.
- Estimarea socotește drept zero ce n-a numărat nimeni, deci e prea optimistă. Devine exactă pentru o săptămână obișnuită după ce ai numărat și ai încercat felul acela de lucru.

### Ce s-a schimbat față de plan

- **Restrângerea are sens** fiindcă porțile și rampele se schimbă mai rar la jumătate dintre depozite.
- **Apelurile depozitelor nu se scad de două ori:** ce număra construcția ca pagubă devine aici apel.
- **Cine primește greșeli nereparate** scrie iar de mână. E singurul obicei al oamenilor din reguli, iar finalul spune că e o presupunere. „Citește mai repede după treizeci bune” nu a intrat.
- **Acordul șefului** e o condiție pentru Gail, nu o convorbire separată.

### Ce rămâne slab

- Ziua de probă aduce în medie doar 0,4 ore pe săptămână. Contează mai ales când te ferește de o greșeală: cea mai mare pierdere scade de la 8,4 la 4,1 ore.
- Oprirea e cea mai bună doar după o construcție proastă, unde prima versiune scrie totul singură. Restrângerea câștigă în 3% din cazuri.
- Când cererile neobișnuite sunt dese, „lasă-le la oameni” e bun în 84% din cazuri.
- Pentru cine a construit doar răspunsurile, regulile folosesc aceleași semne. Ecranul are pentru ele povești despre răspunsuri, nu despre rezervări.
- La ce te așteptai în construcție nu trece încă în pilot. Se compară doar așteptarea nouă.
- Jucătorul de probă calculează perfect. Al doilea semn de oprire, dacă cele patru săptămâni te surprind, îl poate judeca doar cine joacă.

## 14. Ecranul

Se joacă la `#/pilot`, în engleză și română. Începe cu raportul verde al lui Mark, apoi are patru pagini și un final.

| Pagina | Ce faci |
|---|---|
| Transporturi | Deschizi șapte transporturi, le urmărești, faci unul în ambele feluri, numeri |
| Felul de lucru | Alegi din șapte schimbări. Fiecare spune ce este și cine are grijă de ea, nu ce problemă rezolvă |
| O zi fără tine | Alegi cine folosește programul, apoi privești sau intervii la trei întâmplări |
| Recomandare | Vezi estimarea și ce presupune, alegi, spui la ce te aștepți |
| Final | Patru săptămâni, cu ce spune raportul lângă ce s-a economisit cu adevărat, și cine a plătit diferența |

- **Se ajunge** din finalul construcției sau din oraș, după ce construcția e gata. Fără o construcție terminată, pilotul e al altui inginer și ecranul o spune.
- **Salvarea** păstrează o copie a celor zece zile și a construcției. O construcție nouă nu schimbă pilotul început. Dacă îl înlocuiești, ești avertizat.
- **Doar primul final** al unei situații intră la socoteala așteptărilor, fiindcă a doua oară știi răspunsul.
- **`ro.test.ts`** joacă 256 de piloturi și cere traducerea fiecărui text.

Verificat prin clicuri la 1280×720, 768 și 375 px, fără erori și fără derulare laterală. Nu a fost încercat pe un telefon adevărat.
