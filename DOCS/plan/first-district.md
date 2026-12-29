# Primul cartier jucabil

- **Data:** 29 decembrie 2026
- **Stare:** plan, cu un [wireframe jucabil](../design/wireframe-first-week.md) al primei săptămâni cu motorul scris și testat și cu un ecran plat care se joacă, la `#/district`. Varianta 3D are [planul ei](district-3d.md), iar toți pașii ei sunt construiți. E pasul D din [orașul fără sfârșit](endless-city.md).
- **Pornește de la:** cererea autorului: un mod ca în Anno, în care pornești de la zero și crești firma cât ai chef. Patru runde cu Codex (`gpt-6.3-astra`), doar pe idei și critică, și un calcul de probă în care joacă roboți.
- **Surse de idei:** [fde-interview-handbook](https://github.com/lilyanAhmetoglu/fde-interview-handbook), [generative-ai-for-beginners](https://github.com/microsoft/generative-ai-for-beginners). Ca jocuri: [Unknown Horizons](https://github.com/unknown-horizons/unknown-horizons), [OpenTTD](https://github.com/OpenTTD/OpenTTD).

Toate cifrele sunt inventate pentru joc.

## 1. Pe scurt

Ai un apartament, un laptop, 0 $ și 30 de ore pe săptămână. Pe stradă sunt șase firme. Construiești sisteme pentru ele, iar sistemele lucrează mai departe, sub ochii tăi.

**Două motoare țin jocul în mișcare:**

1. **Dovezile cumpără libertate.** La început verifici tot ce scrie sistemul. Cu fiecare verificare bună ai o dovadă și poți verifica mai puțin. Orele câștigate sunt creșterea ta.
2. **Ce refolosești te crește și te expune.** Cititorul Norei merge și la brutărie, cu mult mai puțină muncă. Când furnizorul lor comun schimbă bonul, se strică amândouă.

Primul motor nu e predat de niciun episod de până acum. Al doilea e de la „O construiești de două ori?”, dar aici nu se termină după șase săptămâni.

## 2. Momentul de ținut minte

Lucrezi la hotel. Sam prinde un bon ciudat la Nora: furnizorul a schimbat ordinea coloanelor. Te uiți pe stradă și vezi că și brutăria are același furnizor. Livrarea ei vine peste două ore. Îi oprești cititorul la timp.

**Ai oprit necazul de mâine cu dovada de azi.** Asta face un inginer de AI. Momentul vine mai târziu în prima oră, după ce îl ai pe Sam, nu în primele zece minute. Dacă jocul nu îl produce, planul a greșit.

## 3. Aprobarea și sondajul nu sunt același lucru

Codex a corectat aici prima mea formă, care avea o singură setare „cât verifici”. La fiecare client alegi două lucruri:

| | Ce face | Ce prinde | Ce nu prinde |
|---|---|---|---|
| **Aprobare**, înainte să plece | Un om se uită la toate, la cele nesigure sau la niciuna | Greșeala nu ajunge la client | Dacă sunt aprobate doar cele nesigure, trec greșelile de care sistemul e sigur |
| **Sondaj**, după ce a plecat | Un om deschide câteva, la întâmplare | Și greșelile de care sistemul e sigur | Pe cele deja plecate nu le mai oprește |

Exemplu, la 50 de cereri pe săptămână, câte șase minute:

| Alegerea | Verificări | Ore |
|---|---:|---:|
| Aprobi tot | 50 | 5 |
| Aprobi cele 10 nesigure | 10 | 1 |
| Aprobi cele 10 și deschizi încă 5 | 15 | 1,5 |

**Dovada e îngustă.** O sută de facturi obișnuite nu spun nimic despre retururile scrise de mână. De aceea se numără separat, pe client, fel de cerere și versiune. O versiune nouă pornește fără dovezi. Nu există nicăieri un „nivel de încredere în AI”.

**Unele lucruri cer aprobare mereu**, oricâte dovezi ai: ștergerea unui stoc, o programare mutată la clinică. O sută de propuneri bune nu dau dreptul la o acțiune fără întoarcere.

## 4. Când se strică ceva

1. **Afară se schimbă ceva:** un bon, o listă, o cerere nouă a unui client.
2. **Sistemul greșește mai des.** Uneori spune că nu e sigur. Alteori greșește sigur pe el.
3. **Afli** din aprobări, din sondaj sau de la client. Când afli de la client, pierzi plata pe o săptămână și o parte din răbdarea lui.
4. **Repari**, apoi **cauți și îndrepți ce a plecat greșit.** Cu cât ai aflat mai târziu, cu atât sunt mai multe.

Punctul 4 vine din calcul: fără el, sondajul nu se merita niciodată. E și adevărat. În munca reală, întrebarea „câți au fost atinși?” durează adesea mai mult decât reparația.

O reparație la o piesă comună merge la toți deodată, dar trebuie încercată la fiecare. Laboratorul de teste scurtează încercarea. O copie se repară singură, de fiecare dată.

## 5. Cartierul

| Firma | Sistemul | Ce are aparte |
|---|---|---|
| Piesele Norei | cititor de bonuri | Primul client, cel mai ușor |
| Brutăria | cititor de bonuri | Uneori același furnizor ca Nora |
| Frank | cititor de bonuri | Volum mare, stocul nu are voie să fie suprascris |
| Cabinetul dentar | recepție | Programările se pot muta înapoi |
| Hotelul | recepție | Cel mai plin, cu vârfuri |
| Clinica Hannei | recepție | Date private, unele răspunsuri cer mereu aprobare |

Librăria și agenția de turism sunt pe stradă, dar nu au nevoie de tine încă. Schița veche avea 12 firme și trei feluri. Codex a cerut mai puține și are dreptate: la șase, fiecare are chip.

**Verificările au termen în cursul zilei.** Nora are nevoie de livrare confirmată până la prânz, iar oaspeții hotelului așteaptă tot atunci. Tu ești într-un singur loc. Sam lucrează în paralel, deci valoarea lui nu sunt zece ore mai ieftine, ci promisiunile pe care un singur om nu le poate ține deodată.

**Ce poți ridica:** biroul cel mic, masa lui Sam (verifică și îndreaptă ce a plecat greșit) și laboratorul de teste. Inginerul și biroul de cartier ies din pasul D. Modelul, indexul și regulile stau în sistemul clientului, nu în clădiri.

**Reușita nu face clienți din nimic.** Un sistem bun îi dă firmei timp să servească mai multă lume, dacă lumea există. Când îi merge bine, Nora închiriază vitrina goală de alături, iar aceea poate fi al șaptelea client.

## 6. Timpul și hotărârile

- **O săptămână durează cam opt minute.** Pui pauză oricând. Există și x2 și x4.
- **Pasul din spate e de șase minute de lucru**, cât o verificare. Prima mea formă mergea din oră în oră, dar o coadă nu se poate arăta cinstit așa.
- Aceeași sămânță și aceleași comenzi dau același oraș, la orice viteză.
- **Pui treburile în ordine, nu dai clic la fiecare oră.** Masa ta ia mereu prima treabă din listă.
- **Jocul se oprește singur doar când e ceva de hotărât.** Săptămânile liniștite trec repede.

Cam la trei minute trebuie să se vadă ceva făcut de tine: prima comandă care pleacă fără tine, Sam care golește coada, brutăria care pornește cu piesa Norei, aceeași livrare ciudată la două magazine, vitrina închiriată de Nora.

Pe ecran stau mereu patru lucruri: banii, orele, coada de verificat și clienții.

## 7. Primele zece minute

Pentru cineva de 14 ani care nu a jucat povestea. Fără introducere; cuvântul nou vine după ce ai dat de problemă.

**Primul oraș are un început scris de mână:** o probă mică plătită, un furnizor comun la Nora și la brutărie, livrări la ore știute și un bon care se schimbă. Altfel promisiunea e falsă: într-un oraș tras la sorți, furnizorul comun poate lipsi, iar bonul se poate schimba peste o lună. Regulile de verificare rămân cele adevărate. Doar jucătorul hotărăște dacă greșeala scapă.

| Minutul | Ce se întâmplă |
|---|---|
| 0–1 | Se aprinde lumina acasă. Nora îți face cu mâna. Te duci la ea. |
| 1–2 | Deschizi un bon: trei cutii, șase plăcuțe. Vezi ce face ea de mână. |
| 2–3 | Iei o probă mică, plătită. Agenții construiesc, iar timpul fuge. |
| 3–4 | Verifici trei bonuri. Vine prima livrare adevărată. |
| 4–5 | Verificările se adună pe masă. Mai cere cineva ajutor. |
| 5–6 | Alegi să aprobi doar bonurile nesigure. Orele se eliberează pe loc, iar jocul arată câte dovezi ai: puține. E voie, dar e riscul tău. |
| 6–7 | Mergi la brutărie. Recunoști furnizorul Norei pe bon. |
| 7–8 | Folosești aceeași piesă sau faci alta. Le vezi pe amândouă pe stradă. |
| 8–9 | Vine un bon schimbat. Afli ce a prins sau ce a scăpat alegerea ta. |
| 9–10 | Aperi al doilea magazin. Primești banii. Vezi ce ar aduce Sam. |

## 8. De ce 3D

**Strada te lasă să observi un necaz înainte să deschizi un panou. Panoul te lasă să-l înțelegi.**

- Alegi un furnizor și se luminează toate firmele care depind de el.
- Îl alegi pe Sam și îi vezi coada.
- Atingi o livrare care așteaptă și se deschide chiar bonul ei.
- Când un sistem stă, la ușă se face rând. Când merge, strada se mișcă.

Tot ce se mișcă vine din simulare. Azi, în cartierul de probă, drumul cererii e doar o animație. La fel ca la „Sună amândouă telefoanele”, ecranul arată doar ce ai aflat deja: un necaz nevăzut nu e colorat pe hartă.

## 9. Ce a arătat calculul

Un model pe hârtie, fără ecran: șase firme, 160 de obiceiuri de joc, câte 300 de orașe, patru reglaje, jumătate de an și un an. Un oraș diferă prin cât de des se schimbă lucrurile, cât de des sistemul greșește sigur pe el, cât de pline sunt firmele și câți furnizori au.

**Prima formă a planului a căzut.** Un singur robot câștiga în 69% din orașe. În a doua, sondajul nu se merita niciodată, iar cine neglija clienții putea ieși primul. După trei reguli noi:

| Regula nouă | De ce |
|---|---|
| Greșelile plecate se caută și se îndreaptă de mână | Altfel nu contează când afli |
| Jumătate din banii de instalare vin după șase săptămâni bune | Altfel se merită să construiești și să pleci |
| Lucrările obișnuite sunt cel mult 12 ore pe săptămână | În schița veche, 30 de ore de mărunțișuri dădeau 210 $, iar trei clienți buni doar 225 $ |

| Ce am măsurat acum | Rezultat |
|---|---|
| Cel mai bun obicei | câștigă în 9–11% din orașe |
| Obiceiuri care câștigă măcar într-un oraș | 58–69 din 160 |
| Aprobi doar cele nesigure, în cele mai bune planuri | 48–56% |
| Cu sondaj, în cele mai bune planuri | 43–55% |
| Piesă comună, în cele mai bune planuri | 53–71%, după cât costă încercarea la fiecare |
| Laborator, în cele mai bune planuri | 22–37% |
| Doar lucrări obișnuite | 5–6% din valoarea celui mai bun plan |
| Neglijezi toți clienții | aproape de cel mai bun plan în 0–4% din orașe |

Codex a rulat modelul și a găsit greșeli în el: dovezile se numărau dublu, iar laboratorul scurta și reparația, nu doar încercarea. Cifrele de mai sus sunt de după corectare.

**Ce nu merge încă:**

- **Cu Sam ajungi mai departe doar în 3–8% din orașe.** Modelul numără orele pe săptămână, deci zece ore vineri după-amiază par la fel de bune ca zece ore la timp. Termenele din cursul zilei, din [secțiunea 5](#5-cartierul), ar trebui să schimbe asta. Se măsoară în motorul adevărat, înainte să-i schimbăm salariul.
- **Aprobarea tuturor cererilor câștigă rar**, în 1–9% din orașe. E bine ca obicei, dar la clinică trebuie să fie uneori răspunsul bun. Modelul nu știe încă de acțiuni fără întoarcere.
- **Cine ia banii, pleacă și semnează din nou cu același magazin** ajunge aproape de cel mai bun plan în 38–59% din orașe. Regula: un magazin plecat nu se mai întoarce, iar vecinii află.
- Modelul numără în săptămâni, dă același obicei tuturor clienților și nu are creșterea firmelor. Cifrele trebuie luate de la capăt în motorul adevărat.

### Ce a arătat motorul adevărat

Motorul e scris (29 decembrie 2026). Am jucat 160 de obiceiuri în câte 40 de orașe, jumătate de an fiecare. „Valoarea” unui oraș e banca plus opt săptămâni de venit.

| Ce am măsurat | Rezultat |
|---|---|
| Cel mai bun obicei | câștigă în 20% din orașe |
| Obiceiuri care câștigă măcar într-un oraș | 18 din 160 |
| Aprobi doar cele nesigure / după dovezi / toate, în cele mai bune planuri | 75% / 25% / 0% |
| Cu sondaj | 35% |
| Piesă comună | 85% |
| Cu Sam | 56% |
| Cu laborator | 55% |
| Doar lucrări obișnuite | 13% din valoarea celui mai bun plan |
| Neglijezi toți clienții | 26% |
| Pleci după a doua plată | 34% |
| Verifici doar când clientul e aproape să sune | 52% |
| Nu aperi al doilea magazin al aceluiași furnizor | 74% |
| Instalezi fără încercare | 86% |

Cel mai bun plan, la mijloc, în 20 de orașe (din 20 de obiceiuri):

| Săptămâna | Bancă | Venit pe săptămână | Clienți | Greșeli plecate |
|---|---|---|---|---|
| 8 | 2.845 $ | 315 $ | 6 | 72 |
| 26 | 11.562 $ | 531 $ | 7 | 351 |
| 52 | 25.153 $ | 562 $ | 7 | 875 |

Treisprezece săptămâni fără niciun client nou lasă un venit de 524 $; cine pleacă după plată rămâne cu 60 $. Cel mai bun obicei din săptămâna 8 mai e cel mai bun în săptămâna 26 doar în 5 orașe din 20.

**Sam se merită acum**, după ce termenele se numără la minut, stă patru ore pe zi și costă 90 $ pe săptămână. În prima măsurare nu se merita niciodată.

**Ce nu merge încă:**

- **Banii nu mai au pe ce se duce.** După o jumătate de an ai totul și 11.000 $ în bancă. În D2 trebuie ceva de cumpărat, sau cartierul al doilea.
- **Încercarea înainte de instalare contează prea puțin.** Fără ea ajungi aproape de cel mai bun plan în 65% din orașe.
- **Aprobarea tuturor cererilor nu e niciodată cel mai bun obicei.** Un mesaj privat așteaptă mereu un om, orice ai alege, așa că la clinică nu mai e nimic de hotărât.
- **Piesa comună câștigă prea des**, 85%.
- Roboții dau același obicei tuturor clienților. Un om nu face asta, deci cifrele spun ce nu merge, nu ce e distractiv.

### Ce s-a schimbat odată cu ecranul (D2)

Cifrele de mai sus sunt de dinainte. Am schimbat trei reguli și am măsurat din nou, cu 32 de planuri în 40 de orașe, jumătate de an fiecare. Sunt alte planuri decât cele 160 de mai sus, deci cifrele arată direcția, nu o comparație exactă.

| Regula | Ce am măsurat după ea |
|---|---|
| Potrivirea unui program la al doilea magazin cere 60% din muncă, nu 40% | piesa comună e în 68% din cele mai bune planuri (era în 85%) |
| Fiecare client poate rula pe modelul mare: înțelege mai multe cereri neclare, costă 0,15 $ de cerere, iar dovezile pornesc de la zero | e în 33% din cele mai bune planuri |
| Încercarea ține 36 de minute, nu o oră, și arată opt exemple, nu patru | fără încercare ajungi tot aproape de cel mai bun plan în 65% din orașe |

Cel mai bun plan câștigă în 23% din orașe, iar 12 planuri din 32 câștigă măcar undeva.

**Două probleme rămân:**

- **Banii tot nu au pe ce se duce.** După o jumătate de an ai cam 12.000 $. Modelul mare costă prea puțin ca să schimbe asta. Codex a propus o a doua tură de lucru, dar a spus și că pasul cinstit e un cartier nou.
- **Încercarea contează tot prea puțin.** Am încercat și ca o reparație să strice ceva mai des. Codex a respins ideea, pe drept: ar pedepsi doar pe cine sare peste încercare.

**La clinică** am probat ca mesajele private să asculte de alegerea ta. Atunci „aprob tot” devenea uneori planul bun, dar și scurtătura care lasă să plece mesaje private nevăzute putea ieși în câștig. Am dat regula înapoi: un mesaj privat așteaptă mereu un om.

### Ce a găsit Codex în motor

A citit codul o dată, după ce era scris. Am reparat:

- Încercarea la un client nou folosea cereri care nu veniseră încă. Acum folosește hârtiile din ultimele două zile. La Rosa nu a venit nimic până marți, deci prima versiune pornește cu zero exemple, iar jocul știe să o spună.
- O încercare fără niciun exemplu trecea la fel ca una bună. Acum se scrie pe câte exemple a fost făcută.
- Tu și Sam pierdeați minute pe cereri deja închise.
- Livrările din timpul unei opriri dispăreau. Acum rămân, ca făcute de mână.
- Îl puteai trimite pe Sam acasă vineri, înainte de plată. Acum e plătit pentru fiecare zi începută.
- Luai comanda Norei, plecai, și rămâneai cu programul. Acum un program trece la alt magazin doar după ce a mers undeva.
- Exemplele verificate se pierdeau după două săptămâni. Acum se păstrează 60 de fiecare client, iar greșelile rămân cel mai mult.
- Fiecare cerere ține minte când a plecat, cine s-a uitat și când s-a terminat, iar o veste arată cererea din spatele ei.
- O salvare stricată pe dinăuntru trecea drept bună. Acum orașul e încercat o zi înainte să fie primit.

## 10. Ce trebuie bine de la început

Acestea nu se pot adăuga mai târziu fără să stricăm orașele salvate:

- **Salvarea ține starea întreagă**, nu lista de mutări: cererile în așteptare și vechimea lor, versiunile instalate, dovezile, lucrul început, promisiunile, hazardul și versiunea regulilor. Salvarea și încărcarea se fac odată cu motorul. Mai multe locuri de salvat pot veni la urmă.
- **Fiecare cerere are un singur sfârșit** și poate fi deschisă. Orice cifră mare se desface până la ea.
- **Hazard separat** pentru fiecare firmă și săptămână, ca o hotărâre la Nora să nu schimbe oaspeții hotelului.
- **Orașul pornește de la zero.** Nu ia firma din poveste și nu îi schimbă banii. Are salvarea lui.

**Nu există „ai pierdut”.** Firma se poate micșora, iar lucrările obișnuite te țin pe linia de plutire. O firmă mică și liniștită e un rezultat bun, nu o greșeală.

## 11. Ce dovedesc testele

- Niciun obicei nu e cel mai bun în mai mult de o treime din orașe.
- Neglijarea și plecarea cu banii nu câștigă niciodată.
- Din orice stare există un drum înapoi la un venit pozitiv.
- Orice client pierdut a avut un semn pe care jucătorul îl putea vedea.
- Un oraș salvat și încărcat continuă identic cu unul neîntrerupt, la orice viteză.
- Se măsoară la săptămânile 8, 26 și 52, separat: banii, venitul care se repetă fără instalări noi, clienții păstrați, greșelile plecate și cea mai veche cerere fără răspuns.

## 12. Ordinea

- [ ] **D1a. Wireframe cu primele zece minute**, plat, care se poate juca. [E făcut](../design/wireframe-first-week.md); se bifează după ce îl joacă autorul.
- [ ] **D1b. Motorul și roboții**, fără ecran, cu salvare. Scris și testat; nu se vede încă nimic în joc.
- [ ] **D2. Cartierul întreg pe ecran plat**, cu motorul adevărat. Construit la `#/district`, în engleză și română, cu salvare proprie. Așteaptă să fie jucat.
- [ ] **D3. În cartierul 3D.** Are [planul lui](district-3d.md). Tot ce are un înțeles vine din motor, iar decorul rămâne decor. Merge și pe telefon.
- [ ] **D4. Turul, indiciile**, mai multe locuri de salvat și ușa din „Orașul tău”. Construite; [ce a ieșit](#ce-a-ieșit-la-d4). Se bifează după ce le joacă autorul.

D1a și D1b merg împreună. Codex a cerut asta: altfel putem echilibra frumos un joc care se dovedește plictisitor de jucat.

**Semnul de oprire, după D1a:** după zece minute, vrei să vezi săptămâna a doua? Dacă nu, schimbăm primele zece minute. Motorul e scris între timp, la cererea autorului, iar regulile lui se pot schimba fără să stricăm ceva, pentru că nu există încă orașe salvate.

Mai târziu: al doilea cartier, șefi de echipă, inginerul, modele retrase, clienți generați.

### Ce a ieșit la D4

- **Turul** are cinci pași: strada, hotărârea, biroul, jurnalul și ceasul. Pornește singur doar într-un oraș la primul minut. Ceasul stă pe loc cât citești turul sau un indiciu.
- **Indiciile urmează momentul**, pentru că un oraș fără sfârșit nu e o singură problemă. Sunt patru seturi de câte trei: primul client, ceva greșit, prea mult pe birou, creșterea. Când se schimbă momentul, indiciile se închid și o iau de la început.
- **Momentul vine doar din ce scrie deja în jurnal sau pe birou.** Altfel, cineva ar putea cere indicii ca să afle greșeli ascunse. Un test schimbă greșelile nevăzute și cere același set.
- **Al treilea indiciu exclude un obicei, nu o hotărâre de azi.** Obiceiurile excluse nu câștigă în niciunul dintre cele 12 orașe din teste: totul pleacă nevăzut, deschizi tot la nesfârșit, oprești tot, trăiești din muncă obișnuită, pleci după a doua plată, te uiți doar când clientul e gata să sune.
- **Trei locuri de salvat.** Primul are cheia veche, deci orașele de până acum rămân. Orașul curent se salvează înainte de plecare, iar dacă browserul nu mai are loc, rămâi unde ești.
- **Ușa** stă sub drum, pe ecranul „Orașul tău”, și arată săptămâna, clienții și banii. E deschisă oricând. Până termini primele patru săptămâni din poveste, spune că e mai ușor după ele.

Codex a cerut ca indiciile să nu devină o alarmă, să se golească la fiecare situație nouă, iar salvarea să vină înaintea schimbării orașului. A propus și ca al treilea indiciu să excludă o idee falsă, nu un obicei. Am păstrat obiceiul, pentru că se poate dovedi cu roboții, dar textul spune „de tot” și „la toate magazinele”.

## 13. Unde ne-am contrazis

| Eu | Codex | Ce a rămas |
|---|---|---|
| O setare: cât verifici | Aprobarea și sondajul sunt lucruri diferite | Codex |
| Un singur motor, dovezile | Devine rutină după ce afli cel mai ieftin nivel; trebuie și refolosirea | Codex |
| 12 firme, trei feluri | Șase firme, două feluri | Codex |
| Pas de o oră | Mai fin, altfel coada minte | Codex; am ales șase minute |
| Reușita aduce clienți | Reușita doar te lasă să servești cererea care există | Codex |
| Orice oraș e tras la sorți | Primul are un început scris, altfel primele zece minute nu ies | Codex |
| Sam se plătește prin ore mai ieftine | Prin termene pe care un om singur nu le poate ține | Codex, de măsurat |
| Întâi motorul | Motorul și primele zece minute, deodată | Codex |
| Greșelile plecate se îndreaptă de mână | Nu a apărut în discuție | Eu, din calcul |

## 14. Ce rămâne de lămurit

- **Cât din poveste repetă.** Nora și cititorul de bonuri apar în ambele. Cine a jucat capitolul 2 poate găsi primele zece minute prea ușoare.
- **Un telefon adevărat** nu a fost măsurat nici acum cu cartierul 3D.
