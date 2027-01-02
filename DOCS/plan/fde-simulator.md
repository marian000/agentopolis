# Simulatorul FDE: un joc pentru adulți

- **Data:** 29 decembrie 2026
- **Stare:** propunere, cu un [wireframe care se poate juca](../design/wireframe-fde.md). Prima bucată e construită și se joacă la `#/northline`.
- **Pornește de la:** cererea autorului: un simulator pentru oameni care își încep cariera, în care te porți ca un *forward deployed engineer* (FDE), adică inginerul care intră la un client, adaptează și pune în funcțiune un produs în sistemele lui adevărate.
- **Cine a contribuit:** două runde cu Codex (`gpt-6.3-astra`), doar pe idei. A primit planurile, codul, [manualul FDE](https://github.com/lilyanAhmetoglu/fde-interview-handbook) (doar idei, licența nu ne lasă să copiem), [cursul Microsoft](https://github.com/microsoft/generative-ai-for-beginners), [OpenTTD](https://github.com/OpenTTD/OpenTTD) și [Unknown Horizons](https://github.com/unknown-horizons/unknown-horizons).

Toate cifrele, firmele și modelele sunt inventate pentru joc.

## 1. Pe scurt

**Întrebarea jocului:** poți intra într-o firmă pe care nu o cunoști, să afli ce merită rezolvat și să lași în urmă un sistem care merge fără tine?

- **Un client adânc, nu șase mici.** O firmă cu 240 de angajați, cinci oameni cu interese diferite, date cu adevărat murdare.
- **În centru stă o cerere reală care trece prin firmă.** Modelul e o piesă pe care o cercetezi, nu răspunsul.
- **Poți da înapoi.** Ce afli în săptămâna 4 poate strica ce ai scris în săptămâna 2. Întoarcerile sunt jocul.
- **Uneori reușita înseamnă mai puțin AI decât a cerut clientul,** cu dovezi atât de bune încât te cheamă din nou.

## 2. De ce jocul de azi nu e asta

| Azi | În simulatorul FDE |
|---|---|
| Clienții sunt magazine mici, cu un singur patron | Firme, cu oameni care știu bucăți diferite și pot bloca proiectul |
| „Model mic” sau „model mare” | Modele cu prețuri, timpi, loc de rulare și limite, comparate de tine pe cazuri alese de tine |
| Alegi dintr-o listă de soluții | Aduni dovezi și compui o promisiune din ele |
| Tur, indicii, „ai reușit” | Un coleg senior care îți pune întrebări despre munca ta |
| Personaje desenate, orășel colorat | Un spațiu de lucru: cereri, jurnale de sistem, tabele, documente |

Primul plan al [simulatorului](simulator.md) era mai aproape de cererea asta decât a ajuns orașul. Observarea muncii, urmărirea unei singure cereri și dovada valorii se recuperează de acolo.

## 3. Hotărârile

| Hotărârea | Ce vezi | Ce alegi | Ce urmează mai târziu |
|---|---|---|---|
| Iei clientul? | Buget, termen, acces nesigur | Analiză plătită, livrare fixă, propunere îngustă, refuz | Cine plătește munca neprevăzută |
| Care e problema? | Plângerea directorului și jurnalele | Ce proces îmbunătățești | Un sistem bun poate rata problema scumpă |
| Pe ce dai timpul de analiză? | Oameni care se contrazic, date incomplete | Privești un operator, ceri date, vorbești cu IT | Presupunerile neverificate intră în pilot |
| Ce înseamnă „merge”? | Situația de azi, etichete îndoielnice | Măsuri, praguri, ce rămâne pe dinafară | Clientul te ține de cuvânt |
| Ce soluție? | Cazuri reale, drepturi, rezultate | Reguli, căutare, model, om, sau o combinație | Alte greșeli, altă întreținere |
| Cât de adânc te legi? | Programul lor, limitele API-ului | Aplicație separată, schiță în programul lor, acțiune automată | Cine o folosește și cât de ușor dai înapoi |
| Ce primești de la agenți? | Schimbări, teste, efort | Accepți, ceri dovezi, simplifici | O scurtătură devine dependență |
| Lansezi? | Rezultatele pilotului, cazuri nelămurite | Extinzi, restrângi, mai observi, retragi | Muncă reală, greșeli, sprijin |
| Cui îl lași? | Cine are timp, ce se schimbă | Înveți o echipă, simplifici, rămâi tu | Prelungirea contractului sau părăsirea |

## 4. Cum cauți clienți

Ai deja o întâlnire mâine la Northline și două ocazii care cer un răspuns:

| Ocazia | Cum apare | Hotărârea |
|---|---|---|
| Northline Freight | Te contactează ei: grabă mare, cerere vagă | Ce promiți pentru demonstrație |
| O firmă de salarizare | Recomandarea unui fost coleg. Mică și clară | Îi ții o săptămână, ceri mostre sau refuzi |
| Un administrator de clădiri | **Îl cauți tu**, dintr-un anunț de achiziție. Buget frumos, acces neclar la date | Îl abordezi, propui analiză plătită sau treci mai departe |

În prima versiune se joacă până la capăt doar Northline, iar ecranul spune asta. Ce răspunzi celorlalți rămâne în calendar.

## 5. Primul client: Northline Freight

Transport regional: opt depozite, 240 de angajați. Zece săptămâni, 32.000 $, 30 de ore de inginerie pe săptămână.

> „Primim o mie de emailuri pe săptămână despre livrări. Vreau ca AI-ul să răspundă la 70% până la vârful de toamnă. Ne poți arăta ceva în două săptămâni?”

| Omul | Ce spune | Ce știe sau hotărăște |
|---|---|---|
| Ellen, director comercial | „Clienții așteaptă prea mult.” | Bugetul. Vede doar rapoarte adunate |
| Mark, șef de operațiuni | „Vrem mai puține emailuri.” | Oamenii, regulile, lansarea |
| Denise, dispecer cu experiență | „Programul de urmărire minte.” | Cum se lucrează de fapt |
| Alan, inginer de integrare | „Totul e în API.” | Accesul și limitele tehnice |
| Irene, securitate | „Arată-mi exact ce iese din rețea.” | Ce furnizori sunt permiși |

Nimeni nu e personajul rău. Fiecare are dreptate din locul lui.

| Cereri pe săptămână | Câte | Minute la fiecare |
|---|---:|---:|
| Urmărire obișnuită | 600 | 3 |
| Schimbări de livrare | 200 | 5 |
| Excepții și dispute | 200 | 6 |
| **Total** | **1.000** | **4.000 de minute, adică 66 h 40 min** |

180 dintre ele sunt oameni care scriu a doua oară, fiindcă primul răspuns a fost rapid și nefolositor.

### Clipa de ținut minte

Modelul scrie frumos: „Coletul a fost livrat ieri la 16:42.” Sistemul de urmărire confirmă. Testul tău îl trece drept corect. Apoi o vezi pe Denise deschizând încă o fișă: coletul a ajuns la un depozit de tranzit, iar clientul tot așteaptă.

**Modelul, sursa și testul sunt de acord. Clientul are dreptate.**

De aici poți contesta eticheta testului, afli ce înseamnă „livrat”, găsești cazurile la fel și schimbi recomandarea.

### Trei rezultate bune, diferite

| Rezultatul | Ore câștigate pe săptămână | Ore de construit | Limita |
|---|---:|---:|---|
| Reguli și evenimente corecte, 500 de cereri automate | 25 | 90 | Acoperă puțin |
| Schițe în programul lor, 900 de răspunsuri verificate de om | 30 | 165 | Depinde de oameni |
| Amândouă: 500 automate și 300 asistate | 35 | 245 | Întreținere și mai multe drepturi de cerut |

Ai 300 de ore cu totul, deci a treia lasă doar 55 pentru neprevăzut. Al patrulea rezultat cinstit: analiză plătită, apoi refuz, fiindcă datele nu pot fi obținute la timp.

## 6. Compararea modelelor

| Candidat | Preț la un milion de tokeni, intrare / ieșire | Timp obișnuit / p95 | Unde rulează |
|---|---:|---:|---|
| Swift 8 | 0,20 $ / 0,80 $ | 0,6 / 1,8 s | La furnizor |
| Atlas 35 | 1,50 $ / 6 $ | 1,4 / 4,8 s | Într-o regiune aprobată |
| Forge 14 | 180 $ pe săptămână | 1,1 / 8,0 s | În rețeaua clientului |
| Reguli și API, fără LLM | fără cost de model | 0,1 / 0,4 s | În rețeaua clientului |

*p95: din 100 de răspunsuri, 95 vin mai repede de atât.*

- **Tu alegi cazurile de test**, iar ecranul arată ce fel de cereri lipsesc.
- **Verifici etichetele.** Un răspuns vechi al firmei nu e automat corect.
- **Compari pe aceleași cereri** și deschizi locurile în care modelele nu sunt de acord.
- **44 din 50 față de 46 din 50 nu dovedește mare lucru.** Jocul arată cât poate fi noroc.
- **Un set rămâne nevăzut** până la hotărârea finală.
- **Contează costul unui caz rezolvat bine.** La 1.000 de cereri cu 2.000 de tokeni primiți și 300 scriși, Swift costă 0,64 $, iar Atlas 4,80 $. Patru ore în plus de verificat, la 25 $ ora, costă 100 $.
- **Scurgerea de date se arată separat.** Un cost mic nu o scuză.

Clasamentele publice sunt un indiciu cinstit de pornire. Dacă primul din clasament ar pierde mereu, ar fi doar alt răspuns de învățat pe de rost.

## 7. Alegi liber, fără să scrii

- **Întrebări:** alegi omul, cererea și intenția: „arată-mi ce s-a întâmplat”, „de unde vine informația?”, „ce faci când nu merge?”, „cine poate aproba?”. Aceeași întrebare dă alt răspuns la alt om. Timpul lor e limitat.
- **Promisiunea** se compune din ce ai descoperit: „Scădem *timpul de răspuns* la *cererile de urmărire* de la *3 minute* la *sub 1 minut*, iar *evenimentele neclare* trec pe la un om.” Poți promite și prea mult.
- **Jocul nu pune niciodată în listă o întrebare care dă de gol secretul**, dacă nu ai încă un motiv să o pui.

## 8. Colegul senior, în locul indiciilor

Cine începe are nevoie de ajutor, dar ca la job. Ruth aprobă recomandarea ta tehnică și pune întrebări despre ce ai făcut tu:

- La analiză: „Ai măsurat cât durează un răspuns. Ce se întâmplă cu cifra asta dacă omul scrie iar mâine, despre același colet?”
- La modele: „Ai 46 din 50 corecte. Înainte să apăr cifra în fața lui Ellen, vreau să știu cine a hotărât ce înseamnă corect.”
- Înainte de demonstrație: „Care parte din propunere o putem pune chiar în programul lor?”

Spune și când ai judecat bine. La sfârșit, retrospectiva pune față în față ce te așteptai și ce s-a întâmplat. Rezultatul e un document pe care îl poți salva, marcat clar ca muncă simulată.

### Ajutor care scade

| Clientul | Cum e Ruth |
|---|---|
| Primul | Te întreabă ea, înainte de fiecare hotărâre mare |
| Al doilea | Răspunde doar dacă o chemi |
| Al treilea | Nu mai e. Aceeași greșeală ascunsă se întoarce în altă formă |

Așa se vede dacă ai învățat ceva sau doar ai urmat întrebările ei.

### Cât de bine te cunoști

La trei-patru hotărâri mari spui ce te aștepți și cât ești de sigur: „20 de ore pe săptămână, 80% sigur”. După mai mulți clienți, jocul îți arată tiparul: când ai spus 80%, de câte ori ai avut dreptate? O singură partidă nu ajunge pentru un verdict, iar ecranul spune asta. Previziunile se salvează de la prima bucată, ca să existe istoric.

### Dosarul clientului

După Northline poți lua cu tine datele inventate ale firmei: emailuri, evenimente de urmărire, descrierea API-ului, setul de test. Construiești soluția pe bune, cu agenții tăi și un model adevărat, apoi compari cu ce ți-a ieșit în joc.

- E opțional. Nimic din joc nu așteaptă după el.
- E singurul loc în care exersezi ce jocul nu poate: cod, integrare, rulare. Poate ajunge proiect de portofoliu, marcat ca exercițiu cu date inventate.
- De aceea datele Northline trebuie să țină și în afara jocului: numere de colet care se leagă între ele, ore care se potrivesc, etichete greșite acolo unde spune povestea.

## 9. Altfel la fiecare joc

| Cauza ascunsă | Semnul care se poate vedea |
|---|---|
| „Livrat” înseamnă ajuns la depozit | Dicționarul evenimentelor, codul locului, o scanare de după |
| O comandă cu mai multe colete, unul lipsește | Numere de colete diferite, bonuri separate |
| Date vechi: șoferul a anulat livrarea | Ora sincronizării, istoricul din aplicația lui |
| A semnat vecinul | Semnătura, codul destinației, registrul de primire |

Fiecare cere altă reparație. Se schimbă independent și trei lucruri: ce fel de cereri domină, cât durează accesul, dacă etichetele vechi au fost verificate. Cel mult 32 de combinații, din care scoatem ce nu are sens. Uneori problema e reală, dar prea rară ca să merite reparată. Altfel înveți doar „caută sursa stricată”.

## 10. Cum arată și cum vorbește

Un spațiu de lucru de inginer: litere sobre, tabele care se citesc ușor, ore, versiuni, grafice care spun ceva. Culoarea arată doar diferențe și stări. Fără desene cu fețe, stele, puncte sau ecrane de victorie. Oamenii vorbesc scurt și ca niște profesioniști.

**Regula care ne ferește de un simulator de birou plictisitor:** orice document conține o dovadă care poate schimba ce construiești, ce măsori sau ce promiți. Fără ședințe de umplutură și rapoarte săptămânale obligatorii.

## 11. Ce păstrăm

| Păstrăm | Schimbăm | Nu intră în modul acesta |
|---|---|---|
| Motorul din seed, salvarea, cele două limbi | Bancul de lucru din „Piesa greșită”: urmărirea unei cereri, piesă cu piesă | Ceasul în timp real |
| Reluarea acelorași cereri pe două versiuni | Aprobarea și sondajul din cartier devin reguli de lansare | Orașul decorativ |
| Verificarea schimbărilor făcute de agenți | AI Codex devine documentație tehnică | Indiciile și turul de azi |

Jocul de azi rămâne separat, ca parte de **bază**, și nu îl schimbăm. Cartierul 3D rămâne jucabil, dar nu îl mai extindem cât încercăm direcția asta. Regula „pe înțelesul unui copil de 14 ani” rămâne doar pentru partea de bază. Aici termenii se explică pentru adulți.

## 12. Prima bucată: zece zile de lucru, 20–25 de minute

| Minute | Ce faci |
|---|---|
| 0–4 | Triezi ocaziile, negociezi ce arăți la Northline |
| 4–9 | Privești munca și cercetezi cereri reale |
| 9–12 | Fixezi situația de azi, ținta și cum măsori |
| 12–20 | Compari trei modele și varianta fără LLM |
| 20–25 | Demonstrezi, dai de dovada care te contrazice, recomanzi pasul următor |

În primele trei minute ai deschis o cerere, ai reluat ce a făcut operatorul, ai ales două dovezi din trei care pot ajunge până mâine și ai trimis o promisiune. Fără text de introducere.

Două lucruri intră de acum, fiindcă mai târziu ar costa mult: previziunile se salvează, iar datele sunt destul de bune pentru dosarul de luat acasă.

**Întrebarea de la final:** „Ce îi spui lui Ellen mâine dimineață și care două dovezi i le arăți?”

**Mă opresc dacă:**

- deschizi toate documentele, rulezi tot și alegi cifra cea mai mare;
- poți recomanda bine fără să fi deschis o singură cerere;
- după prima partidă nu ai chef să afli de ce un model „mai slab” a mers mai bine pe un anumit fel de cereri.

## 13. Ordinea

- [ ] **F0. Wireframe jucabil** al celor zece zile, în aspectul nou: [făcut](../design/wireframe-fde.md), așteaptă să-l joci. Aici hotărăști dacă direcția e bună.
- [ ] **F1. Prima bucată:** reguli, teste, ecran, salvare, două limbi. Construită: [regulile](#17-ce-a-ieșit-din-reguli) și [ecranul](#18-ecranul), la `#/northline`. Așteaptă să o joci.
- [ ] **F2. Construcția:** agenți, integrare, drepturi, verificarea schimbărilor. Are [planul ei](fde-construction.md), un [wireframe](../design/wireframe-fde-construction.md) de jucat, [regulile](fde-construction.md#14-ce-a-ieșit-din-reguli) și [ecranul](fde-construction.md#15-ecranul), la `#/construction`. Se bifează după ce o joci.
- [ ] **F3. Pilotul în lucru real:** folosire, escaladare, predare. Are [planul lui](fde-pilot.md) și un [wireframe](../design/wireframe-fde-pilot.md) de jucat. [Regulile](fde-pilot.md#13-ce-a-ieșit-din-reguli) și [ecranul](fde-pilot.md#14-ecranul) sunt construite și se joacă la `#/pilot`. Autorul nu l-a jucat încă.
- [ ] **F4. Al doilea client**, care moștenește piesele, obligațiile și reputația de la primul. Are [planul lui](fde-second-client.md) și un [wireframe](../design/wireframe-fde-second-client.md) de jucat. E construit și se joacă la `#/brightwater`; autorul nu l-a jucat încă.
- [ ] **F5. Prima oră:** un client necunoscut, fără Ruth, la care afli singur unde se pierde timpul. Are [planul ei](fde-first-hour.md) și un [wireframe](../design/wireframe-fde-first-hour.md). E construită și se joacă la `#/redwood`; autorul nu a jucat-o încă.
- [ ] **F6. Cariera fără sfârșit.** Autorul a cerut-o înainte să le joace pe celelalte. Are [planul ei](fde-career.md), e construită, cu un oraș 3D, și se joacă la `#/career`; autorul nu a jucat-o încă.
- [x] **F7. Sistemul moștenit:** un client cu un sistem AI făcut de altcineva, care a plecat. Ce ai voie să scoți? Are [planul](fde-inherited-system.md) și un [wireframe jucabil](../design/wireframe-fde-inherited-system.md). E construit, la `#/summit`; autorul nu l-a jucat încă.
- [ ] **F8. Pe cuvântul cui?** Un agent care cere plăți: ce poate deduce din ce citește și cine i-a dat voie să acționeze. Are [planul](fde-on-whose-word.md) și un [wireframe jucabil](../design/wireframe-fde-on-whose-word.md). E construită și se joacă la `#/keystone`; autorul nu a jucat-o încă.
- [x] **F9. Ce înseamnă „corect”?** Doi oameni care știu meseria notează diferit același răspuns, iar clientul cere 95%. Are [planul](fde-what-counts-as-right.md) și un [wireframe jucabil](../design/wireframe-fde-what-counts-as-right.md). Este în joc (`#/westbridge`) și așteaptă să fie jucat.
- [x] **F10. La jumătatea drumului.** Un agent face mai mulți pași în programe diferite și se poate opri oriunde. Ce trebuie să rămână adevărat în fiecare clipă? Are [planul](fde-halfway.md) și un [wireframe jucabil](../design/wireframe-fde-halfway.md). Este în joc (`#/bluebird`) și așteaptă să fie jucat.
- [x] **F11. Noi am făcut asta?** Timpul a scăzut de când merge asistentul. De la el e? Are [planul](fde-was-it-us.md) și un [wireframe jucabil](../design/wireframe-fde-was-it-us.md). Este în joc (`#/harbor`) și așteaptă să fie jucat.
- [x] **F12. Cineva aprobă.** Un om aprobă tot ce propune agentul. Ce ar trebui să vadă ca să poată spune nu? Are [planul](fde-somebody-approves.md) și un [wireframe jucabil](../design/wireframe-fde-somebody-approves.md). Se joacă la `#/cedar`; autorul nu l-a jucat încă.
- [ ] **F13. Cazuri scurte.** Trei cazuri de zece minute, fiecare cu o metodă. Are [planul](fde-short-cases.md), iar primul caz, Fairview Title, are un [wireframe jucabil](../design/wireframe-fde-short-cases.md) și e construit, la `#/fairview`. Al doilea, Plicul Mariei, are [planul](fde-marias-envelope.md).

### Mai târziu

| Ideea | Ce exersezi | De ce nu acum |
|---|---|---|
| Același adevăr, trei oameni: directorul, inginerul, securitatea | Alegi ce spui fiecăruia fără să minți pe nimeni | Cere întâi o recomandare terminată |
| Proba de interviu: 45 de minute, o problemă vagă, un client nevăzut | Descompui o problemă sub presiune | Clienții există acum, dar seamănă mult cu Redwood Print |
| Comparație cu modele adevărate, cu cheltuială limitată | Vezi zgomotul real | Cheia API cere un server, iar jocul nu are |

**Ce nu adăugăm:** program de opt ore, ședințe de umplutură, stres artificial. Arată a realism, dar nu învață nimic.

**Cum aflăm dacă e realist:** doi-trei oameni care lucrează ca FDE joacă cele 25 de minute și spun unde ar fi făcut altfel. Părerea lor cântărește mai mult decât a mea sau a lui Codex.

## 14. Unde ne-am contrazis

| Eu | Codex | Ce a rămas |
|---|---|---|
| Unsprezece etape, una după alta | Asta e un raport de proiect, nu un joc | Te poți întoarce oricând |
| Birou cu email, calendar, documente, jurnal | Șapte locuri pentru aceeași informație | Un singur spațiu de lucru, în jurul cererii deschise |
| Justifici fiecare hotărâre | Obositor | Jocul reține singur; previziuni de trei-patru ori |
| Căutarea clienților și compararea modelelor intră din prima | Le lăsa pe planul doi | Intră amândouă, fiindcă autorul le-a cerut |
| Trei clienți, din care unul merge | Alegere falsă, se simte imediat | Ai deja întâlnirea; ceilalți ocupă timpul tău |
| Primul din clasament e o capcană | Alt răspuns de învățat pe de rost | Clasamentul e un indiciu cinstit |

**Cea mai tare obiecție a lui:** un singur autor poate ajunge să scrie enorm de multă ficțiune convingătoare pentru foarte puțină inginerie de jucat. A doua industrie aproape dublează munca. De aceea bancul de lucru se face întâi, iar firma din jurul lui rămâne subțire până când cercetatul e captivant singur.

## 15. Ce nu poate învăța

Poate exersa descompunerea unei probleme vagi, evaluarea, diagnosticul, compromisurile și apărarea unei recomandări. Nu dovedește că știi să scrii Python pentru producție, să lansezi în cloud, să securizezi o integrare sau să conduci o discuție grea față în față. Jocul spune asta deschis, iar proiectele tale reale rămân necesare.

## 16. Pe ce ne bazăm

Sursele despre meserie sunt mai ales articole, ghiduri de interviu și o discuție publicată de o firmă. Nu am găsit o descriere oficială completă a postului.

- [Studiul ZenML](https://www.zenml.io/llmops-database/forward-deployed-engineering-for-enterprise-llm-adoption.md): evaluările se fac cu etichete de la utilizatori; o implementare de voce într-o firmă de telecomunicații a cerut cam șase luni; pericolul e ca munca să rămână legată de oamenii tăi.
- [Ghidul de pe DEV](https://dev.to/truongpx396/the-forward-deployed-engineer-playbook-23d9), sinteză a altor surse: în primele zile afli cum se lucrează de fapt, demonstrația pe date reale vine în circa două săptămâni, iar proiectele cad din lipsa unui susținător în firmă și a unui responsabil după predare.
- [Despre interviuri](https://www.tryexponent.com/blog/decomposition-interview): se cere să descompui o problemă vagă. Citit doar ca rezultat de căutare.
- [Manualul FDE](../research/fde-handbook.md), analizat pe 24 decembrie 2026.

## 17. Ce a ieșit din reguli

Construite pe 29 decembrie 2026, în `src/sim/northline.ts`, cu teste în `src/sim/northline.test.ts`. Unde cifrele diferă de cele de mai sus, acestea sunt cele bune.

### 48 de firme Northline

| Ce se schimbă | Variante |
|---|---|
| De ce minte statusul „livrat” | cele patru cauze din secțiunea 9 |
| Cât de des | 10% din întrebările de urmărire, sau 1% |
| Ce cer clienții | 800 de urmăriri, 100 de schimbări, 100 de excepții; sau 500, 400, 100 |
| Cât durează aprobarea | deloc; 90 de ore; blocat până după vârful de toamnă |

Sunt 48, nu cel mult 32 cum scria planul: blocajul a adăugat cazul în care e cinstit să te oprești. „Etichetele vechi au fost verificate?” a fost înlocuit cu „cât de des”, fiindcă schimba doar drumul, nu și recomandarea.

Niciun caz nu e marcat ca înșelător în date. Codul citește scanările o dată ca API-ul și o dată ca un client care așteaptă, iar diferența e problema.

### Cea mai bună recomandare diferă

| Situația | Recomandarea |
|---|---|
| Fără așteptare | Reguli și schițe împreună |
| Aprobare lentă, multe urmăriri | Doar regulile, care nu cer aprobare |
| Aprobare lentă, multe schimbări | Schițe verificate de om |
| Aprobare lentă, status fals rar | Amândouă, fără reparație: 20 de ore pentru câteva cazuri nu mai încap |
| Totul blocat | Oprește-te după analiză |

- **Atlas e mai bun la excepții, Forge la schimbări,** fiindcă pricepe prescurtările din transport. Swift nu câștigă nicăieri. Forge costă acum 30 $ pe săptămână, nu 180 $: rulează pe un server pe care firma îl are deja.
- **Costul modelului se scade** din orele câștigate, la 25 $ ora.
- **Regula cu semnătura are un preț:** oprește și colete ajunse cu bine, pentru care nu a semnat nimeni.

### Timpul strânge acum

- O comparație costă 3 ore. Cine deschide tot nu mai apucă ultimele teste.
- **Jumătate din orele libere dinainte de demonstrație intră în construcție.** Cercetatul peste măsură se plătește.
- Fără o dovadă că răspunsurile vor fi adevărate, Mark cere o verificare de 40 de ore. O recomandare care încalcă promisiunea făcută lui Ellen costă încă 20.

### Feluri de a juca, pe toate cele 48

| Cum joci | De câte ori e cea mai bună | Ore pe săptămână, în medie |
|---|---:|---:|
| Urmezi dovezile | 48 | 25,1 |
| Deschizi tot, apoi hotărăști bine | 40 | 24,2 |
| Nu întrebi cine aprobă | 18 | 22,6 |
| Mereu amândouă, cu Atlas | 7 | 21,9 |
| Mereu doar reguli | 4 | 17,7 |
| Cea mai mare cifră, nicio cerere deschisă | 1 | 17,1 |
| Îi dai lui Ellen cei 70% | 0 | 0 |

Mereu „oprește-te” e bun în 16 cazuri, exact cele blocate, și salvează zero ore în rest.

**Ce rămâne slab:** cine deschide tot, dar judecă bine, ajunge la aceeași cifră în 40 de cazuri din 48, doar cu mai puține ore de rezervă. Ce le răspunzi celorlalți doi clienți costă ore și nu aduce încă nimic; asta vine cu al doilea client.

## 18. Ecranul

Construit pe 29 decembrie 2026, la `#/northline`. Se deschide și din ecranul orașului, de la „Northline Freight”. Are aspectul din wireframe, engleză și română, și salvarea lui.

- **Se salvează pașii și alegerile neterminate.** După o reîncărcare continui de unde ai rămas.
- **„Cât de bine te cunoști” numără doar prima încercare** la fiecare variantă. Când o joci din nou știi deja răspunsul.
- **Ruth reacționează** la ce ai promis, la ce ai testat și la planul ales. Întreabă, nu dă soluția.
- **Dosarul clientului se copiază la sfârșit,** în engleză: emailurile, scanările și un fel de a construi sistemul.

### Drumul „AI Agent Developer în 4 luni”

Autorul a trimis un infografic cu o listă de tehnologii de învățat. Ce face jocul cu ele:

| Tema | Unde e acum |
|---|---|
| Compararea modelelor, prompt, tool calling, RAG, mai mulți agenți | În niveluri și joburi. Modelele au nume inventate |
| Memorie, REST API, MCP | Parțial: contextul la nivelul 3, un asistent care ține minte clienții în „Schimbarea altcuiva”, tracking API la Northline, MCP doar explicat în AI Codex |
| FastAPI, Docker, lansare în cloud, PostgreSQL | Doar FastAPI apare, în dosarul clientului. Locul lor e F2, ca hotărâri de construcție |
| Baze de date vectoriale (Pinecone, ChromaDB, FAISS) | Căutarea se joacă, produsele nu sunt comparate. Se potrivesc la un client cu multe documente |
| LangChain, LangGraph, LlamaIndex | Lipsesc. În F2 pot fi întrebarea „cu framework sau fără?” |
| Python, JavaScript, Git | Jocul cere doar citit de cod. Se exersează în proiectele reale |
