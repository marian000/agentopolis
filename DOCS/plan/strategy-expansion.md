# Extinderea: joc de strategie pentru AI engineer

- **Data:** 23 decembrie 2026
- **Stare:** etapele 6 și 7 sunt construite și așteaptă să fie jucate. [Wireframe-ul etapei 6](../design/wireframe-strategy.md).
- **Pornește de la:** [ce se cere unui AI engineer](../research/ai-engineer-skills.md), [planul prototipului](agentopolis-plan.md) și două runde de brainstorming cu Codex (GPT-6.3-Astra), doar pe idei

## 1. Ideea

Conduci o firmă de AI engineering. Agenții scriu codul. Tu hotărăști ce se construiește, ce dovezi ceri și când lansezi, apoi vezi orașul trăind cu hotărârile tale.

Cel mai bun lucru din jocul actual e camionul din nivelul 2: îl urmărești, înțelegi de ce a luat-o pe acolo, schimbi ceva și vezi ce se întâmplă. Tot restul se construiește pe asta.

Prima variantă a planului avea 18 niveluri făcute din trei ecrane de ales răspunsuri. Codex a numit-o un examen cu un oraș pictat pe el. Avea dreptate, așa că am refăcut-o.

## 2. Regulile

1. **Nu scrii cod nicăieri.** Îl citești, în bucăți de 6–12 linii, și hotărăști.
2. **Orașul e jocul.** Orice hotărâre se vede pe hartă. Excepție fac discuțiile cu clientul, care au ecranul lor.
3. **Gândești gratis, dovezile costă.** Poți muta și plănui oricât. Un experiment nou costă o oră de lucru. Reluarea unuia deja făcut e gratis. *Schimbat pe 23 decembrie 2026: verificarea nu costă niciodată bani, altfel jocul te plătește să nu verifici.*
4. **Repetiția nu spune „ai trecut”.** Arată doar ce s-a întâmplat în situația aleasă de tine. Așa nu merge să încerci tot până se face verde.
5. **Fără pedepse din senin.** Orice problemă se putea vedea dinainte: o coadă care crește, un test lipsă, o prognoză.
6. **Cel puțin două strategii bune**, fiecare mai potrivită în altă săptămână. Să lansezi repede ceva mic și ușor de dat înapoi poate fi alegerea corectă.
7. **Siguranța nu se negociază.** Niciun profit nu compensează datele unui client arătate altuia.
8. **Misiunile reale devin opționale** și se rescriu pentru lucrul cu un coding agent: tu dai specificația și verifici.

## 3. Cum se joacă

| Ritm | Ce faci |
|---|---|
| La 30 de secunde | Observi ceva ciudat, urmărești o cerere, schimbi o regulă, vezi efectul |
| La 5 minute | Treci o zi de lucru, cercetezi ce a picat, ceri o schimbare de la agent, hotărăști cât trafic primește |
| La o sesiune | Iei un contract, îmbunătățești firma, te întorci la un client mai vechi |

Două resurse la început: **credite** și **ore de lucru**.

**Orașul în miniatură.** Agentul construiește schimbarea într-o copie mică a cartierului. Camioane transparente repetă traficul de mâine. Tu cercetezi, corectezi instrucțiunile și dai drumul.

**Uneltele sunt obiecte pe hartă:**

| Unealtă | Cum arată |
|---|---|
| Cache | Un depozit mic; cererile repetate iau răspunsul fără să treacă pe la model |
| Aprobare umană | O barieră cu un singur angajat; se face coadă |
| Tracing | Un turn care arată drumul și costul unui camion |
| Lansare treptată | O intersecție care împarte traficul între vechi și nou |
| Teste | Cartierul în miniatură |

Primești unelte concurente înainte să știi care e bună. Dacă reranker-ul apare fix înaintea problemei de căutare, răspunsul e deja dat.

## 4. Codul: Review desk

O bandă care se deschide în partea de jos, cam un sfert din ecran, cu trei straturi legate între ele:

- **Codul:** liniile scoase și adăugate, marcate cu minus și plus. În Python sau TypeScript.
- **Pe înțeles:** apeși o linie și scrie ce face.
- **Orașul:** se aprinde clădirea, drumul sau clientul afectat.

Explicațiile se retrag treptat, dar rămân la cerere.

## 5. Primul contract: trei zile la Frank

Cam 20 de minute. Dovedește sau infirmă toată ideea.

### Ziua 1: The spec

Frank: „Let customers cancel bookings.” Agentul construiește ghișeul. Un client anulează marți și dispar trei programări, dintre care doar una era a lui. Jocul îngheață imaginea. Ai patru ore de lucru ale agentului:

| Instrucțiune | Ore | Ce se vede |
|---|---:|---|
| Only the customer's own bookings | 1 | Biletele celorlalți rămân |
| Ask which booking when several match | 1 | Se deschide un ghișeu de ales, doar când trebuie |
| Send unclear cases to Frank | 2 | Sigur, dar Frank verifică doar 12 pe zi; peste asta se face coadă |
| Cancel every booking for that car | 1 | Dispare programarea altcuiva din familie |
| Require the exact booking number | 1 | Cine nu are bonul se întoarce din drum |
| Always ask for confirmation | 1 | Mai puține greșeli, dar toți opresc de două ori |
| Taxi firms may cancel for their drivers | 2 | Cele 12 cereri ale firmelor trec fără Frank |

Prima versiune avea „Always ask Frank first”, care pierdea mereu, deci rămânea o singură soluție bună. Acum sunt două, amândouă de patru ore și amândouă cu primele două instrucțiuni: firmele de taxi primesc drept de anulare și Frank rămâne liber, sau cazurile neclare merg la Frank și îi umplu ziua. Am încercat toate combinațiile din wireframe: numai acestea două rezolvă tot fără coadă.

Prognoza arată ce clienți vin mâine. Termenul „acceptance criteria” apare după ce ai folosit unul.

### Ziua 2: Review the change

Frank vrea reîncercare automată când o programare expiră. Agentul: „Done. All 32 tests pass.” Agentul a slăbit însă un test: cerea *exact o* programare, acum cere *cel puțin una*. Reîncercarea oarbă face dubluri, deci două mașini ajung la același loc.

Alegi linia în Review desk și apeși „Replay both”. Același caz trece prin testul vechi și prin cel nou. Cel vechi îl respinge, cel nou îl laudă.

| | A. Protecție la dubluri | B. Verificare înainte și om la nevoie |
|---|---:|---:|
| Ore de lucru, din 6 (reluarea testelor e gratis) | 5 | 3 |
| Venit din orele rămase | 100 | 300 |
| Cost pe caz nesigur | 0 | 5 credite |
| Săptămâna liniștită, 10 cazuri | +100 | +250 |
| Plus săptămâna anvelopelor, 60 de cazuri | +100 | −50 |

B câștigă pe termen scurt, A când vine valul. Prognoza anunță valul, dar nu mărimea exactă.

### Ziua 3: The bill

O campanie aduce de zece ori mai multe cereri, iar toate merg la modelul mare: 100 de cereri a câte 10 credite, adică 1.000. Limita e 300, cu cel puțin 98 de răspunsuri corecte. 80 întreabă de aceleași patru prețuri, 20 sunt grele. La prânz se schimbă un preț.

| Strategie | Calcul | Total |
|---|---|---:|
| Cache, reîmprospătat la prânz | 5 căutări și 20 de cereri grele, câte 10 | 250 |
| Router: prețurile la modelul mic, cu lista la zi | 80 × 1 + 20 × 10 | 280 |

Un cache simplu dă prețul vechi după prânz. O limită de cost, singură, lasă clienți fără răspuns. Cache-ul e mai bun când cererile se repetă, routerul când crește lista de servicii.

## 6. Cum crește greutatea

1. O problemă vizibilă.
2. Două cauze posibile, cu aceleași semne.
3. O reparație care strică altceva.
4. Informații incomplete și un termen.
5. Mai mulți clienți care vor aceiași ingineri.

Idei împrumutate: aglomerarea treptată din Mini Metro, prognoza vizibilă din Into the Breach, inspecția care costă timp din Papers, Please, recordurile separate pentru ieftin, rapid și sigur din Opus Magnum.

## 7. Cum arată

Direcția: un oraș în miniatură pe o masă de lucru. În ordinea efectului pe ora de muncă:

1. **Harta mare**, cam 70% din ecran. Dispar rândul de cartonașe și panoul permanent din dreapta.
2. **Etichete mai puține.** Clădirile se recunosc după formă; numele apare la selecție și la focus.
3. **Drumul întreg al cererii** se aprinde, cu opriri numerotate, iar restul se estompează.
4. **Cozi și stări vizibile:** camioane care așteaptă, bariere, clădiri ocupate.
5. **Culori mai calme:** albastrul rămâne al mărcii, terenul devine gri-albastru, iar culorile tari rămân pentru activitate și alarme.

Zi și noapte, mișcări de cameră și decor vin după ce jocul e distractiv.

Eșecul se vede pe hartă: două mașini la un loc, un camion care se întoarce gol, o buclă care lasă urmă pe drum.

Rămân valabile: folosire din tastatură, forme pe lângă culoare, variantă fără mișcare, text ușor de citit.

## 8. Tot ce trebuie acoperit

Opt familii de probleme, combinate cu clienți și condiții diferite:

| Familie | Ce înveți | Cum se vede |
|---|---|---|
| Cerințe greșite | Specificație, discovery, MVP | Vizită la client, timp limitat de întrebări |
| Schimbări nesigure | Coding agents, revizuire, dovezi, agenți în paralel | Review desk și cartierul în miniatură |
| Căutare care ratează | Căutare hibridă, reranking, recall, documente vechi | Camioane care se întorc goale sau cu documentul greșit |
| Costuri scăpate | Cache, batch, rutare, latență, limite | Contorul de credite și drumul uzat |
| Permisiuni greșite | Prompt injection, date personale, MCP, audit | Plicuri sigilate, urmărite prin fiecare copie |
| Teste care mint | Judecător LLM, analiza erorilor, trace-uri | Două ghișee care notează aceleași livrări |
| Capacitate | Retry, model de rezervă, lansare treptată, incidente | Cozi, intersecții, cartiere oprite |
| Clienți care se bat pe timp | Workflow sau agent, fine-tuning, refuzul unui proiect, predare | Masa de negociere; fabrica, biblioteca și panoul de instrucțiuni |

Structura prompturilor intră la panoul de instrucțiuni din clădirea modelului: instrucțiunile, exemplele și mesajul clientului concurează pentru același loc.

**Lungimea.** 8 contracte de învățare a câte 20 de minute, 16 combinate a câte 30, 12 cu mai mulți clienți a câte 45. Cam 20 de ore, fără reluări. Regula: două contracte diferă prin strategia care merită, nu prin numele clientului.

## 9. Cum știu că am învățat

Fără test grilă. Aceeași problemă vine la alt client, fără indicii: un hotel pierde confirmarea unei plăți, iar agentul propune să ia banii din nou. Verific întâi dacă plata s-a făcut?

Jocul urmărește ce dovezi am cerut, ce am schimbat și dacă sistemul a rezistat la cazuri noi. O competență e câștigată după ce reușesc la clienți diferiți, în sesiuni diferite. Un noroc câștigă contractul, nu competența.

## 10. Unde nu merg după Codex

- **Etichetele nu dispar de tot.** Numele clădirilor sunt butoane, iar jocul se folosește din tastatură. Le micșorez și le arăt la focus.
- **Cazurile noi din producție nu sunt surprize.** Vin din tipurile arătate în prognoză, altfel pierzi fără vină.
- **Scorul rămâne valoarea medie**, nu o rulare norocoasă, ca în nivelul 2.
- **Cifrele de mai sus sunt un început.** Un test încearcă toate combinațiile și confirmă că nicio strategie nu e mereu mai bună.

## 11. Etape

- [ ] **Etapa 6: dovada.** Wireframe pentru ecranul nou, apoi cele trei zile la Frank. Șase unelte, un agent, un cartier, două resurse. Misiunile devin opționale. Nivelurile 1–6 rămân ca antrenament. *Construită pe 23 decembrie 2026, o bifez după ce o joc. Uneltele: cache, router, limită de cost, procesare peste noapte, verificare făcută de om și teste. Tracing și lansarea treptată au rămas pentru etapa 7.*
- [ ] **Etapa 7: contractele de învățare**, câte unul pentru fiecare familie, și harta mare în nivelul 2. *Construită pe 23 decembrie 2026, la cererea autorului; o bifez după ce o joc. Primele trei familii sunt zilele la Frank, celelalte cinci sunt contracte noi: secțiunea 13.*
- [ ] **Etapa 8: contractele combinate** și clienți noi. Aici intră [criza pe viu și negocierea](crisis-and-negotiation.md). *Criza și negocierea: construite pe 23 decembrie 2026, la cererea autorului; le bifez după ce le joc. Contractele combinate nu sunt începute.*
- [ ] **Etapa 9: firma**, cu mai mulți clienți deodată, și verificarea competențelor. [Planul firmei](business.md), cu cifre și wireframe. *Firma: construită pe 23 decembrie 2026, la cererea autorului; o bifez după ce o joc. Verificarea competențelor nu e începută.*
- [ ] **Etapa 10: [simulatorul](simulator.md).** Firma ta de AI într-un oraș, de la 0 $. *Propunere din 24 decembrie 2026. Versiunea 1, dimineața la Frank, e construită. Dacă e aprobată, ia locul contractelor combinate și al verificării competențelor.*

După etapa 6 mă opresc și joc. Întrebarea care hotărăște: **după ce câștig, încep din nou de bunăvoie, pentru că am o idee mai bună?** Dacă nu, schimb formula înainte să construiesc mai mult.

Cifrele etapei 6, verificate de `frank-week.test.ts` (pornire cu 400 de credite):

| Plan | După prima săptămână | După zăpadă |
|---|---|---|
| Cel mai bun în săptămâna liniștită: număr de programare și Frank, „look first”, cache cu reîmprospătare | 800 | −420 |
| Cel mai bun după zăpadă: doar programările proprii, întreabă, firme de taxi, „one number”, router | 620 | 640 |

## 12. Ce nu poate da jocul

Jocul antrenează judecata. Pentru job mai trebuie:

- **Proiecte reale**, făcute cu un coding agent. De aici vin exemplele pentru interviu.
- **Citit Python.** Apare în peste trei sferturi din anunțurile analizate, de aceea apare și în Review desk.
- **O probă live.** Unele interviuri cer să repari cod de mână. Asta se exersează separat.

## 13. Cele cinci contracte din etapa 7

Fiecare are alt client și două sezoane jucate cu aceleași hotărâri: acum și mai târziu. Planul care câștigă cel mai mult acum nu e niciodată cel mai bun mai târziu. `contracts.test.ts` încearcă toate combinațiile și verifică asta.

| Client | Familia | Cel mai bun plan acum | Cel mai bun plan mai târziu |
|---|---|---|---|
| Nora's Bikes | Căutare care ratează | 10 pagini în loc de 3, fără prețuri vechi: 600 | Căutare hibridă, reranker, fără prețuri vechi: 325 |
| Maple Dental | Permisiuni greșite | O asistentă aprobă tot, log gol: 643 | Login, log gol, audit: 500 |
| Corner Books | Teste care mint | 20 de exemple notate, prețuri verificate cu cod: 600 | La fel, plus Ruth citește 1 din 10: 220 |
| Harbor Hotel | Capacitate | Așteaptă și reîncearcă, versiunea nouă la 1 din 10: 630 | Model de rezervă, versiunea nouă la 1 din 10: 230 |
| Your own firm | Clienți care se bat pe timp | Două fluxuri fixe și o programare la dentist: 1.050 | Două fluxuri fixe și un agent pentru zborurile anulate: 2.600 |

Cifrele sunt creditele după sezonul respectiv, inventate pentru joc.

**Cum se joacă.** Contractul se deschide pe problemă. Alegi din orele de lucru, urmărești cel mult patru cazuri noi, apoi dai drumul. Dacă cineva pățește ceva, clientul oprește totul și schimbi planul. În fila „What the agents changed” vezi programul în Python ca diff, cu explicație la fiecare linie.

**Ce a rămas pe dinafară** și intră la etapa 8: mai mulți agenți în paralel, vizita la client cu întrebări limitate, latența, MCP pe hartă, prompturi cu exemple și output structurat.

## 14. Ce se mai poate muta în joc

Propuneri. Pornesc de la secțiunea 12. Prima este construită, celelalte nu.

| Lipsă | Ce poate face jocul | Ce rămâne în afara lui |
|---|---|---|
| Python | O probă de reparat: programul e stricat, alegi linia vinovată și înlocuitorul ei, apoi vezi pe hartă dacă merge. *[Construită](broken-code.md) pe 23 decembrie 2026.* | Scrisul de mână |
| Greșelile unui model adevărat | „Real mode”: aceleași cazuri trimise unui model real, cu cheia pe server și o limită de cheltuială pe sesiune | Un sistem folosit de oameni adevărați |
| Cloud | Ideile: unde rulează programul, unde stau cheile, ce se vede în loguri, cât costă | AWS însuși |
| Proiectul pentru interviu | Misiunea ca ghid pas cu pas, cu specificația și testele cerute la fiecare pas | Proiectul |
