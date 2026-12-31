# F9, ce înseamnă „corect”?

- **Data:** 31 decembrie 2026
- **Stare:** plan, cu un [wireframe jucabil](../design/wireframe-fde-what-counts-as-right.md). [Regulile](#15-regulile-din-joc) și [ecranul](#16-ecranul-din-joc) sunt construite, la `#/westbridge`.
- **Se leagă de:** [simulatorul FDE](fde-simulator.md). Vine după [Pe cuvântul cui?](fde-on-whose-word.md).
- **Cine a contribuit:** două runde cu Codex (`gpt-6.3-astra`), doar pe idei. A primit planurile, regulile din cod, [manualul FDE](https://github.com/lilyanAhmetoglu/fde-interview-handbook), [cursul Microsoft](https://github.com/microsoft/generative-ai-for-beginners), [OpenTTD](https://github.com/OpenTTD/OpenTTD) și [Unknown Horizons](https://github.com/unknown-horizons/unknown-horizons).

Firma, oamenii și cifrele sunt inventate pentru joc.

## 1. Întrebarea

Clientul cere „95% corect”. Nimeni nu a scris vreodată ce înseamnă corect.

> **Ce ar trebui să fie adevărat ca să spui că răspunsul ăsta e greșit?**

Până acum căutai adevărul, apoi măsurai. Aici adevărul lipsește în parte: oamenii care știu cel mai bine meseria dau note diferite aceluiași răspuns. Un inginer nu poate hotărî singur cine are dreptate, dar poate arăta exact ce e de hotărât și cât schimbă.

## 2. De ce asta și nu altceva

| Varianta | De ce nu acum |
|---|---|
| Nimic nou: autorul joacă, apoi reparăm | Codex o pune iar pe primul loc. Vezi [riscurile](#11-riscuri) |
| Modelul e scos din uz de furnizor | Situație bună, dar riscă să fie iar reluarea de la Summit |
| Corecturi care se adună până se contrazic | Prea aproape de „It worked yesterday” |
| Un agent care se oprește la jumătate și reia | Construcția are deja repetarea unei acțiuni. Restul cere mult cod nou |
| Același adevăr, spus la trei oameni | Bun ca final al unui client existent |

## 3. Clientul: Westbridge Furniture

Mobilă livrată acasă. Vreo 400 de cereri pe săptămână despre retururi și lucruri venite stricate. Trei versiuni ale unui asistent au fost deja notate pe 40 de cazuri vechi. Cea mai bună are 37 din 40.

| Omul | Ce spune | Ce știe |
|---|---|---|
| Loretta, relații cu clienții | „Am promis 95%. Avem 37 din 40. Pornim?” | Ce a promis și cui |
| Harriet, tura de zi | „Răspunsul ăsta e greșit.” | Ce acceptă clienții |
| Vince, tura de noapte | „Răspunsul ăsta e bun.” | Ce se întâmplă când nu e nimeni de întrebat |
| Owen, finanțe | Nu te caută el | Ce are voie firma să promită |

## 4. Clipa de ținut minte

Schimbi un singur rând din definiția lui „corect”. Câteva răspunsuri roșii devin verzi, câteva verzi devin roșii. Versiunea de pe primul loc coboară pe ultimul.

**Modelul nu s-a schimbat. S-a schimbat întrebarea.**

Versiunea cu 37 din 40 semăna cel mai bine cu omul care scrisese răspunsurile vechi, cu tot cu obiceiurile lui.

În altă firmă, vechea notă era bună, iar prima din clasament rămâne prima.

## 5. Ce faci cu mâinile

Mișcarea nouă: **alegi cuvintele care despart două păreri și le faci regulă.**

1. **Deschizi un răspuns al asistentului** notat de Harriet cu „greșit” și de Vince cu „bun”.
2. **Alegi cuvintele** pe care se despart, de exemplu „îți dăm banii înapoi”. Se aprind imediat celelalte răspunsuri care spun același lucru, și cu alte cuvinte. Unele sunt la alt fel de cereri. Ce alegi hotărăște ce se renotează.
3. **Cauți de ce nu sunt de acord.** Costă ore și nu ajung pentru tot.
4. **Scrii regula,** alegând: e bun numai așa; sunt bune amândouă; trebuia întâi o întrebare; încă nu știm. Toate cele trei versiuni se renotează pe loc.
5. **Alegi versiunea,** apoi, separat, **ce fel de cereri rămân la oameni.** Sunt două hotărâri diferite.
6. **Proba pe cazuri nevăzute,** o singură dată, înainte de lansare.

## 6. Același dezacord, cauze diferite

Dacă fiecare subiect ar avea sertarul lui („poza înseamnă ora la care a venit”), a doua partidă ar fi o listă de bifat. De aceea același dezacord poate avea altă cauză în altă firmă:

> Asistentul promite un scaun nou. Harriet: bun. Vince: trebuia să ceară o poză.

| De ce nu sunt de acord | Unde se vede | Ce faci |
|---|---|---|
| Harriet a văzut o poză venită mai târziu, pe care asistentul nu o avea | Ora la care a fost urcată | Întrebarea era răspunsul bun |
| Poza era deja acolo și Vince nu a observat-o | Cererea, așa cum a ajuns la asistent | Corectezi nota |
| Peste o anumită sumă trebuie cineva care să se uite | Ce a plătit Owen luna trecută | Regula depinde de sumă |
| Sunt bune amândouă, iar Vince e mai prudent decât trebuie | Cazuri închise în amândouă felurile, cu clienți mulțumiți | Accepți amândouă |

Se mai schimbă de la o firmă la alta:

- **Ce nu a hotărât nimeni.** La 34 de zile, cu o regulă de 30, unul spune da și altul nu. Nicio hârtie nu răspunde. Poate hotărî doar Owen, iar asta costă ore.
- **Greșeala comună.** Harriet și Vince pot fi de acord și să greșească amândoi. Cine deschide doar dezacordurile nu o vede.
- **Care promisiune costă mult.** Un dezacord rar poate fi cel scump. Sumele se văd înainte să-ți împarți orele.
- **Ce nu contează pentru alegere.** Unele dezacorduri schimbă nota tuturor versiunilor la fel. Le poți lămuri degeaba.
- **Cât de des apare fiecare fel de cerere.**

Trei lucruri nu se amestecă pe ecran: **ce a trimis** Harriet unui client, **ce acceptă** Harriet ca răspuns bun și **ce are voie** firma.

## 7. Ce vezi la final

Trei rezultate separate, neadunate:

1. **Răspunsuri bune** în luna următoare.
2. **Promisiuni pe care firma nu le poate ține.**
3. **Muncă rămasă la oameni,** cu tot cu întrebările puse degeaba. O poză cerută fără rost costă și ea.

Lângă ele stau nota veche și nota nouă ale aceleiași versiuni.

**Nu poți câștiga aranjând regula.** Luna se calculează după ce e permis de fapt, pe cazuri pe care nu le-ai văzut. O definiție îndoită ca să iasă pe primul loc versiunea preferată se vede acolo.

Ultima întrebare: **„Clientul cere 95% corect. Ce îl întrebi înainte să măsori?”**

## 8. Ce spune jocul deschis

- **37 din 40 înseamnă 92,5%.** Cu încă un răspuns bun ai fi la 95%. Nici una, nici alta nu dovedește cum merge în fiecare zi: 40 de cazuri sunt puține.
- **Când doi oameni sunt de acord, nu înseamnă că au dreptate.**
- **Cele 40 devin cazuri de lucru** în clipa în care schimbi regula uitându-te la note. De aceea există un al doilea set, pe care îl deschizi o singură dată.
- Un răspuns vechi trimis unui client nu e o notă.
- În realitate, renotarea nu e instantanee: o face un om sau un model care trebuie și el verificat. Aici a fost simplificat.

Loretta le spune pe scurt, în raportul ei. Fără lecție de statistică.

## 9. Ce am verificat

Două calcule de probă, aruncate după aceea. Al doilea are 576 de firme, cercetare care costă, o greșeală comună și sume care diferă. 100% înseamnă cea mai bună variantă pentru cine știe totul.

| Cum joci | În medie | În cele mai grele 10% |
|---|---:|---:|
| Crezi notele vechi | 24% | pierzi |
| Trimiți toate dezacordurile la oameni | 44% | 25% |
| Cel mai bun plan fix | 66% | — |
| Lămurești cele mai dese 2 dezacorduri | 79% | 53% |
| Lămurești cele mai dese 3 dezacorduri | 84% | 59% |
| Lămurești 2 și verifici și un caz în care erau de acord | 86% | 73% |
| Cele mai bune 3 cercetări, știute după aceea | 96% | 84% |

- **Clasamentul chiar se răstoarnă.** În primul calcul, versiunea aleasă de notele vechi pierde în 60 din 96 de firme. În 36 rămâne bună.
- **Fiecare versiune e undeva cea mai bună:** 311, 187 și 78 de firme.
- **„Lămurește ce e mai des” era o scurtătură.** Lua 87% în primul calcul, cu două dezacorduri. Codex a cerut să măsor și firmele grele, nu doar media. Acum ia 79%.

**Ce rămâne slab:**

- **Trei cercetări alese o dată pentru totdeauna iau 84%.** Trebuie coborât la reguli, cel mai simplu prin cauze care se amestecă, ca în secțiunea 6. Calculul are încă un subiect pentru fiecare cauză.
- „Des, scump și diferit între versiuni” nu alege mai bine decât „des” (85% față de 84%). Ori calculul e prea sărac, ori sfatul nu ajută. Se verifică înainte să devină indiciu.
- Calculul presupune că alegi cuvintele potrivite. Mișcarea cea nouă nu e măsurată deloc.
- Calculul nu are proba pe cazuri nevăzute.

## 10. Prin ce diferă de ce avem

| Cel mai apropiat | Ce făceai acolo | Ce e nou aici |
|---|---|---|
| [Northline](fde-simulator.md) | Aflai dacă un răspuns e adevărat | Schimbi definiția după care se judecă toate |
| Corner Books | Verificai dacă judecătorul e de încredere | Judecătorii sunt buni, dar nu judecă același lucru |
| [Brightwater](fde-second-client.md) | O hârtie hotăra | Uneori nicio hârtie nu hotărăște |
| [Pilotul](fde-pilot.md) | Raportul verde ascundea muncă | Raportul e cinstit, dar răspunde la altă întrebare |

În primele două minute: doi oameni notează diferit **același** răspuns, alegi trei cuvinte, se aprind alte cinci răspunsuri și clasamentul se schimbă.

## 11. Riscuri

- **Sunt opt părți FDE construite și niciuna jucată de autor.** Codex spune „planificați acum, construiți după ce joacă”. Wireframe-ul e ieftin; regulile și ecranul nu.
- **Poate deveni un exercițiu de școală:** „ghicește categoria dezacordului”. E obiecția cea mai tare. Răspunsul e secțiunea 6, iar wireframe-ul trebuie să arate dacă ajunge.
- Răsturnarea clasamentului surprinde o singură dată. A doua partidă trebuie să trăiască din cauze, nu din surpriză.
- Alegerea cuvintelor poate fi decor, dacă aceleași cazuri se renotează orice ai alege.

## 12. Prima bucată

Un wireframe de 12 minute: trei dispute, dintre care una e greșeala comună, două versiuni ale asistentului, a doua probă pe cazuri nevăzute. Apoi o a doua firmă, unde același dezacord are altă cauză și nota veche era bună.

Fără semnături de strâns, fără pagină de lansare, fără tabel de bani.

**Mă opresc dacă:**

- citești dezacordul și știi deja ce ai de făcut, fără să cercetezi;
- „accept amândouă” sau „la oameni cu ele” iese aproape mereu bine;
- regula schimbă nota, dar rareori versiunea aleasă;
- nu poți spune de ce un răspuns verde a devenit roșu;
- a doua firmă nu mai are nimic de oferit.

## 13. Ordinea

- [ ] **Autorul joacă** măcar două din părțile de până acum. Poate schimba planul ăsta cu totul.
- [x] **F9a. Wireframe jucabil,** în artefactul comun. Ce a rămas slab e notat în [document](../design/wireframe-fde-what-counts-as-right.md).
- [x] **F9b. Regulile și testele.** Vezi [secțiunea 15](#15-regulile-din-joc).
- [x] **F9c. Ecranul, salvarea, două limbi.**

**Ce trebuie să dovedească testele:** același dezacord cere hotărâri diferite în firme diferite; tot ce hotărăște se poate vedea înainte; o regulă îndoită nu câștigă niciodată; notele vechi sunt uneori bune; niciun obicei și nicio ordine fixă de cercetat nu e cea mai bună în mai mult de o treime din firme; întrebările puse degeaba costă; alegerea altor cuvinte renotează alte cazuri; niciun text nu spune cine are dreptate înainte să se deschidă dovada.

## 14. Unde m-a corectat Codex

| Ce propuneam | Ce a rămas |
|---|---|
| Sortezi dezacordurile pe patru cauze | Scrii ce trebuie să fie un răspuns bun. Cauza o afli, nu o alegi dintr-o listă |
| Fiecare subiect cu cauza lui | Același dezacord, cauze diferite |
| Compari ce au răspuns doi oameni | Doi oameni notează același răspuns al asistentului |
| Deschizi doar dezacordurile | Există și greșeli pe care le fac amândoi |
| 91% din 40 de cazuri | Nu există: 40 de cazuri dau 36 sau 37 |
| Definiția alegea și versiunea, și ce rămâne la oameni | Două hotărâri separate |
| Loretta semnează doar cu un nume sub fiecare regulă | Scos: altă listă de bifat. Un om poate spune ce s-a întâmplat, nu și ce are voie firma |
| Media pe toate firmele | Și cele mai grele 10% |

## 15. Regulile din joc

`sim/westbridge.ts`, scrise pe 31 decembrie 2026. Unde diferă de secțiunile de mai sus, asta e varianta bună.

**480 de firme**, fiecare cu 40 de cazuri vechi, 40 noi și o săptămână de 400 de cereri. Ai 3 ore și jumătate.

| Ce se schimbă | Se vede |
|---|---|
| Când e bun un răspuns, la fiecare din cele patru subiecte: mereu, doar cu poză sau din stoc, doar sub 500 $, niciodată, amândouă bune | doar din cazurile vechi pe care le deschizi |
| Ce nu a hotărât nimeni (cel mult un subiect) | deschizi un caz: „nu a spus nimeni nimic”. Apoi întrebi pe Owen |
| Cât de des vine fiecare fel de cerere și cât costă o promisiune greșită | gratuit |
| Ce obiceiuri au versiunile B și C | gratuit, din răspunsurile lor |

Subiectele: piesă nouă sau întâi o poză; livrarea dată înapoi sau nu; retur după 30 de zile; o zi promisă sau nu.

**Ce s-a schimbat după wireframe:**

- **Alegi ce caz vechi deschizi,** la jumătate de oră bucata. Înainte, un tabel de opt rânduri dădea cauza. Un scaun ieftin fără poză și o canapea scumpă cu poză spun mult împreună; două cazuri la fel nu spun aproape nimic.
- **Al patrulea subiect,** returul după 30 de zile.
- **„Nu a hotărât nimeni” există.** Owen hotărăște doar ce e nehotărât. La restul spune că e hotărât deja, iar ora s-a dus.
- **Oamenii nu sunt un adăpost.** Harriet și Vince răspund mai departe ca înainte până scrii regula.
- **Versiunile diferă de la o firmă la alta.** Un subiect la care toate fac la fel nu te ajută să alegi versiunea.
- A are 37 din 40, ca în plan, nu 38.
- La final spui câte răspunsuri din 100 vor fi bune. Se compară cu ce a fost.

0% înseamnă să rămână totul ca azi, 100% cea mai bună variantă pentru cine știe tot:

| Cum joci | În medie | În cele mai grele 10% |
|---|---:|---:|
| Alegi ce e des și scump, și cazuri care spun ceva | 92% | 67% |
| Alegi doar ce e des, cu aceleași cazuri | 88% | 48% |
| Alegi ce e des și scump, dar deschizi primele cazuri din listă | 85% | 45% |
| Mereu aceeași ordine de subiecte | 83% | 30% |
| Aceeași ordine și primele cazuri | 76% | 15% |
| Cel mai bun plan fix, cu tot cu reguli scrise (30.000 încercate) | 48% | — |
| Crezi notele vechi | 24% | 12% |

A rămâne prima după regula adevărată în 147 din 480 de firme. Fiecare versiune e cea mai bună în cam o treime.

**Primele trei firme sunt alese:** în prima, A cade de la 37 la 18; în a doua, A merită; în a treia, subiectul care contează nu l-a hotărât nimeni.

**Ce a prins Codex în reguli:**

| Ce a spus | Ce am făcut |
|---|---|
| Roboții din teste vedeau săptămâna care vine, cu tot cu greșelile ei | Hotărăsc pe altă săptămână, de probă. Au pierdut un punct |
| Puteai ghici ce va hotărî Owen și ieșea bine | Ce promiți fără hotărârea lui se socotește greșit, chiar dacă ar fi spus da |
| Aceeași bifă însemna „are poză” și „e pe stoc” | Două fapte separate |
| „Amândouă bune” peste tot face toate notele verzi | Rămâne posibil, dar nu schimbă nimic în săptămână, iar finalul arată regulile contrazise de un caz deschis. Are test |
| Cazurile noi fără regulă primeau note inventate | Rămân nenotate și se numără separat |
| „Planul fix” era încercat doar fără reguli | Toate cele 625 de seturi de reguli, cu toate cele 48 de planuri |

**Ce rămâne slab:**

- Jucătorul de 92% socotește perfect. Măsoară regulile, nu un om.
- Un caz „din noroc” spune singur că a fost noroc.
- Un subiect se lămurește cu trei cazuri bine alese. În realitate, trei cazuri nu ajung.
- Mișcarea cu alesul cuvintelor nu e măsurată nici acum. Testele arată doar că fiecare alegere renotează alte răspunsuri.

**Pentru ecran:** trebuie spus gratuit cât costă fiecare promisiune greșită; un răspuns nou fără regulă nu e nici verde, nici roșu.

## 16. Ecranul din joc

Două pagini, **Răspunsurile** și **Patruzeci de cazuri noi**, apoi finalul.

- **Răspunsurile.** Sus stau scorurile celor trei versiuni. Rămân la vedere și pe telefon, ca să vezi pe loc ce face o regulă cu ele. Ordinea lor nu sare, doar prima e marcată. Dedesubt sunt cele 40 de pătrate, cererea, răspunsul împărțit în vorbe care se apasă și ce ar trimite Harriet și Vince. Vorbele apăsate deschid regulile, cazurile vechi (30 de minute fiecare) și drumul la Owen (o oră).
- **Patruzeci de cazuri noi.** O singură notare, apoi versiunea, ce rămâne la oameni și procentul pe care i-l spui Lorettei. Un răspuns fără regulă nu are notă: tabelul scrie „7 din 27”, nu „7 din 40”.
- **Finalul.** Răspunsurile corecte, promisiunile greșite și cererile rămase la oameni nu se adună. Aceeași versiune apare cu patru scoruri, unul sub altul.

Diferențe față de wireframe:

- Cazurile vechi se deschid unul câte unul, la alegere, cu poza, stocul și prețul la vedere.
- Prețul unei promisiuni greșite se vede gratuit la fiecare fel de cerere.
- Obiceiurile versiunilor diferă între firme, deci descrierea lor spune doar de unde au învățat.

**Ce a prins Codex pe ecran** (doar critică), toate reparate: nu puteai prezice sub 40%, deși se poate ajunge la 0%; finalul lăuda regulile pentru oameni și când nu le urmase nimeni; un fel de cerere notat pe jumătate apărea ca nenotat; „un caz deschis te contrazice” apărea și când te contrazicea doar Owen; Harriet și Vince nu acceptă orice răspuns cu o zi, doar nu obiectează la zi; 94,75% se rotunjea la 95%. Procentele de la final se rotunjesc acum în jos.

Salvarea ține pașii și alegerile începute, sub cheia `agentopolis-westbridge`. Ușa din oraș apare după Keystone, iar finalul de la Keystone trimite aici.

Jucat prin clicuri automate, de la început la sfârșit, la 1440, 1280, 768 și 375 px. Nu l-a jucat încă un om.
