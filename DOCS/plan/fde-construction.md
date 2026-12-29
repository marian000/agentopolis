# F2, construcția: ce ai dat voie sistemului să facă?

- **Data:** 29 decembrie 2026
- **Stare:** construit, dar nejucat de autor. Are un [wireframe jucabil](../design/wireframe-fde-construction.md). Regulile sunt construite și testate (`src/sim/construction.ts`): vezi [secțiunea 14](#14-ce-a-ieșit-din-reguli). Ecranul: [secțiunea 15](#15-ecranul).
- **Se leagă de:** [simulatorul FDE](fde-simulator.md), pasul F2. Continuă după cele zece zile de la Northline (`#/northline`).
- **Cine a contribuit:** două runde cu Codex (`gpt-6.3-astra`), doar pe idei. A primit codul, planurile, [manualul FDE](https://github.com/lilyanAhmetoglu/fde-interview-handbook), [cursul Microsoft](https://github.com/microsoft/generative-ai-for-beginners) și sursele din [secțiunea 13](#13-pe-ce-ne-bazăm).

Toate cifrele, firmele și sistemele sunt inventate pentru joc.

## 1. Întrebarea

Agenții scriu în câteva ore ce cerea înainte săptămâni. Scrisul codului nu mai e partea grea. Întrebarea devine:

> **Ce ai dat voie sistemului să facă, și de unde știi că a făcut?**

Sunt două jumătăți, iar prima hotărăște cât de sigură e a doua:

1. **Comanda.** Agentul construiește ce ai cerut, nu ce ai vrut. Golurile le umple el.
2. **Scrierea în sistemul altcuiva.** Programul vechi nu răspunde la timp. S-a făcut schimbarea sau nu?

## 2. Clipa de ținut minte

Primul sistem merge: citește emailul și pregătește o schiță pentru Denise. Mark se uită peste umărul ei:

> „Ați scos deja adresa nouă din email. De ce o mai scrie Denise încă o dată?”

E o cerere firească și e **în afara contractului**. Până acum ai promis răspunsuri la emailuri. De aici, o greșeală nu mai e o frază proastă, ci un palet dus în altă parte.

Dacă accepți, vine dimineața în care programul de dispecerat nu răspunde. Trei liste stau una lângă alta și nu se potrivesc:

| Ce a încercat programul tău | Ce a notat dispeceratul | Ce a primit depozitul |
|---|---|---|
| 08:14 cere ridicare, fără răspuns | 08:14 ridicarea R-771 | R-771 |
| 08:15 cere din nou, primește „gata” | 08:15 ridicarea R-772 | R-772 |

Toate testele sunt verzi. **Un timeout nu spune că nu s-a făcut. Spune că nu știi.**

## 3. Partea întâi: comanda către agent

Pentru fiecare bucată compui o comandă de lucru:

- **Ce primește:** emailul și fișa transportului.
- **Ce dă:** o propunere, cu câmpurile schimbate.
- **Ce are voie:** pregătește, cere aprobare sau scrie singur.
- **Exemple care trebuie să iasă bine,** din cererile studiate la Northline.

Agentul întoarce un rezumat, o bucată de cod și **ce a presupus**: „Dacă lipsește data, o păstrez pe cea veche. Folosesc prima adresă din email.” Amândouă sună bine. Niciuna nu e neapărat corectă.

### Cum rămâne cinstit

- Presupunerile vin dintr-o listă mică, pe care jucătorul o poate vedea. Agentul o ia pe cea mai simplă care trece de exemplele tale.
- Se vede care presupunere se sprijină pe un singur exemplu.
- Când exemplele se contrazic, agentul întreabă. Nu alege pe ascuns.
- Ecranul spune că e o simplificare. Agenții adevărați nu aleg mereu varianta cea mai simplă.

**Cea mai bună întrebare din joc:** „Găsește-mi o cerere la care două variante, ambele cu testele trecute, ar face lucruri diferite.” Agentul o găsește. Care variantă are dreptate afli tu.

### Exemplele au trei stări

| Starea | Ce înseamnă | Cât costă |
|---|---|---|
| Citită | O poți folosi, dar nu știi sigur răspunsul bun | Nimic |
| Verificată | Denise sau un document a confirmat ce trebuia făcut | Timpul lui Denise. Cele confirmate în primele zece zile sunt gata |
| Pusă deoparte | Nefolosită la construcție, pentru proba de la sfârșit | Dacă o dai agentului, nu mai e dovadă |

Așa capătă valoare ce ai cercetat în F1, fără să fie răsplătit cine a deschis tot.

## 4. Partea a doua: scrierea în sistemul altcuiva

Programul vechi are patru obiceiuri. Pot fi mai multe deodată, deci nu există câte un răspuns pentru fiecare.

| Obiceiul | Cum îl vezi înainte să doară | Ce se întâmplă dacă nu l-ai văzut |
|---|---|---|
| Ține cont de numărul cererii, sau îl ignoră | Pe copia de test, trimiți de două ori aceeași ridicare, cu același număr: ies una sau două? | Două ridicări pentru același palet |
| Citirea rămâne în urmă | Schimbi o oră și compari ce arată imediat, după 30 de secunde și după cinci minute | Verifici, pare că nu s-a făcut, repeți |
| Mai lucrează cineva pe aceeași fișă | În istoricul de la Alan, Denise și un om de la depozit au schimbat aceeași fișă la 18 secunde distanță | Scrii peste o schimbare mai nouă |
| Depozitul e anunțat separat | Schimbi fișa și te uiți în coada depozitului | Fișa e corectă, iar paletul pleacă greșit |

Descrierea API-ului poate greși, dar numai cu un motiv care se poate găsi: la Northline rulează o versiune mai veche. O probă reușită arată ce s-a întâmplat atunci, nu o garanție.

**Ce hotărăști:**

- **Fără răspuns:** repeți, repeți cu același număr, citești întâi ce s-a scris sau dai la un om.
- **Când altcineva a schimbat fișa:** arunci propunerea, o refaci pe datele noi sau îi arăți lui Denise ambele versiuni. Verificarea în sine o propune agentul. E o practică bună, nu o alegere.
- **Depozitul:** aștepți confirmarea lui, sau sună Denise.

O dublură apare doar la operații care chiar creează ceva nou, cum e o ridicare. O adresă scrisă de două ori rămâne aceeași adresă.

## 5. Ce leagă jumătățile: aprobarea

| Aprobarea | Timp | Ce vede Denise |
|---|---:|---|
| Rapidă | 30 de secunde | Doar propunerea |
| Cu comparație | 90 de secunde | Emailul, fișa de acum și propunerea, alături |

La 400 de schimbări pe săptămână, a doua înseamnă zece ore. Când coada e prea lungă, Denise prinde mai puține greșeli. **Aprobarea nu e niciodată o garanție** și nu oprește o dublură care apare după ea.

Trei motive diferite să ceri un om, iar jocul le ține separat:

1. **Înțelegere:** a priceput sistemul mesajul?
2. **Drept:** are clientul acesta voie să ceară schimbarea?
3. **Urmare:** e destul de gravă încât să o aprobe cineva oricum?

O comandă bine scrisă rezolvă doar primul motiv. Fără separarea asta, jocul ar învăța că un sistem precis merită lăsat singur.

## 6. Ce rămâne din primele zece zile

Un singur motor pentru toate recomandările. Fiecare are o acțiune care se poate face de două ori sau greșit:

| Ce ai recomandat | Ore din F1 | Acțiunea grea din F2 |
|---|---:|---|
| Reguli | 70 | Trimiți clientului un singur răspuns, nu două |
| Schițe | 145 | Pui schița la conversația potrivită, fără să ștergi ce scria Denise |
| Amândouă | 225 | Fiecare cerere pe un singur drum |

Se păstrează modelul, înțelesul lui „livrat”, dovezile arătate, aprobările, promisiunea și avansul de ore. Cine a recomandat oprirea sau cei 70%, sau a avut totul blocat, primește un exemplu marcat clar ca exemplu.

**O reparație de făcut în F1.** Finalul de azi arată deja rezultatul după zece săptămâni și scade orele de construcție. F2 nu le poate scădea încă o dată. Când F2 intră în joc, finalul devine o **estimare**, iar F2 arată ce a ieșit de fapt.

## 7. A treia hotărâre: ce tai

Șase săptămâni înseamnă 180 de ore, plus avansul. Varianta cu amândouă cere 225, fără reparația lui „livrat”, ascunderea numelor sau așteptare.

| Ce livrezi | Ore | Ce amâni |
|---|---:|---|
| Întâi regulile | 70 | Tot ce folosește un model |
| Întâi schițele | 145 | Răspunsurile automate |
| Amândouă, pentru un singur fel de cereri | circa 165 | Restul cererilor |

Costul variantei înguste trebuie să iasă din bucăți, nu scris de mână. „Doar un depozit” nu economisește aproape nimic, dacă toate folosesc același program. Ce amâni apare în predare.

## 8. Tehnologiile din infografic

Niciun ecran de cumpărat tehnologii. O tehnologie intră doar când schimbă ce faci:

| Tehnologia | Hotărârea |
|---|---|
| REST API | Ce operații există, ce garantează, ce faci când se pierde răspunsul |
| Contul de serviciu | Citește, propune, schimbă sau anunță depozitul. Drepturile le dă Irene, cu un motiv, nu o bifă |
| PostgreSQL | Trebuie ținute minte operațiile neterminate, dacă programul repornește? |
| Găzduire, Docker | De unde se ajunge la API-ul intern, cu datele permise |
| Framework (LangGraph și altele) | Doar când lucrul trebuie să stea după o aprobare și să continue. Se începe cu apeluri directe |

FastAPI apare în documente. GraphQL, MCP și bazele de date vectoriale nu au aici o hotărâre adevărată. Ultimele așteaptă un client cu multe documente.

## 9. Primele trei minute

| Minutul | Ce faci |
|---|---|
| 0–1 | Deschizi NL-48225: „joi după-amiază, doar rampa 2”. Revezi cele cinci minute ale lui Denise și alegi unde se oprește sistemul |
| 1–2 | Dai agentului cererea, ce are voie și rezultatul așteptat. Schița apare în programul lui Denise. Verifici ce câmpuri s-au schimbat |
| 2–3 | Vine Mark cu întrebarea lui. Deschizi API-ul lui Alan și hotărăști: cercetezi extinderea sau rămâi la ce ai promis |

## 10. Granița cu F3

**F2 se termină cu o versiune arătată într-un mediu controlat,** care își revine dintr-o cădere simulată. La final spui:

- ce are voie să facă versiunea asta;
- ce două dovezi susțin dreptul ăsta;
- ce nu știi încă;
- când trebuie să se oprească singură.

Apoi cât te aștepți să economisească și cât ești de sigur. Primul client adevărat, folosirea, urmărirea și predarea sunt în F3.

## 11. Ce am verificat

Două calcule de probă, separate de joc. Cifrele se vor schimba.

**Comanda.** 36 de feluri de a înțelege aceeași sarcină și zece mesaje. Câte mesaje ies greșit:

| Exemple date | Alese la întâmplare, în medie | Cele mai bine alese |
|---:|---:|---:|
| 0 | 7,0 | 7 |
| 2 | 4,9 | 2 |
| 4 | 3,1 | 1 |
| 5 | 2,3 | 0 |

Contează **care**, mai mult decât câte.

**Scrierea,** legată cu golurile din comandă: 576 de situații.

| Ce am căutat | Ce a ieșit |
|---|---|
| Soluții diferite care pot fi cele mai bune | 34 |
| Cel mai bine e să refuzi extinderea | 180 din 576 |
| Fără răspuns, dintre cazurile acceptate | același număr 44%, dai la un om 26%, citești întâi 21%, nimic 8%, repeți orbește 0% |
| Comandă fără goluri | nicio aprobare pentru înțelegere |
| Goluri mici (4% greșite) | aprobare rapidă în 90 din 134 |
| Goluri mari (12% greșite) | mereu cu comparație |
| Cel mai bun obicei fix | 0,35 ore pe săptămână, față de 3,79 dacă te uiți înainte |

**Ce rămâne slab:**

- Un obicei fix e cel mai bun în 198 de situații, puțin peste o treime. În cele mai multe câștigă fiindcă nu încape în ore, deci e totuna cu refuzul. Trebuie văzut ca refuz în joc.
- Verificarea versiunii e în 77% din soluțiile bune. De aceea nu e o alegere.
- Dreptul clientului și mesajele cu urmări grave nu sunt încă în calcul.

## 12. Ordinea

- [ ] **F2a. [Wireframe](../design/wireframe-fde-construction.md), de 12–15 minute, cu o singură scriere, întreagă.** Făcut, de jucat. Mark cere extinderea; opt mesaje, patru deja verificate; dai exemple și vezi presupunerile; rulezi; un răspuns se pierde după ce s-a scris; citești cele trei liste; schimbi comanda sau revenirea și rulezi din nou; recomanzi o versiune restrânsă sau refuzi. Patru configurații ale programului vechi, un buget fix.
- [ ] **F2b. Regulile și testele,** cu tot ce vine din F1. [Construite](#14-ce-a-ieșit-din-reguli); se bifează după ce le joci pe un ecran.
- [ ] **F2c. Ecranul, salvarea, două limbi,** și finalul din F1 schimbat în estimare. [Construit](#15-ecranul), la `#/construction`; se bifează după ce îl joci.

**Nu intră în wireframe:** ce vine din F1, găzduirea, framework-urile, calendarul, toți oamenii firmei.

**Mă opresc dacă** jucătorii bifează toate exemplele și toate protecțiile pe care și le permit, fără să afle ce s-a întâmplat cu un singur transport.

**Semnul bun:** după căderea integrării, cineva se întoarce singur la prima lui comandă.

### Unde m-a corectat Codex

| Ce propuneam | Ce a rămas |
|---|---|
| Programul scrie în dispecerat, din prima | Nimeni nu l-a cerut. Vine ca ofertă a lui Mark, pe care o poți refuza |
| O adresă repetată trimite două camioane | Doar o operație care creează ceva nou se dublează |
| Câte un obicei al sistemului la fiecare joc | Mai multe deodată |
| Comandă bună, deci fără aprobare | Precizia nu înlocuiește dreptul și gravitatea |
| Verificarea versiunii, cumpărată cu ore | O propune agentul. Tu hotărăști ce se face la conflict |

### Prin ce diferă de ce avem

„Schimbarea altcuiva” întreabă dacă două schimbări bune se împacă. „O construiești de două ori?” întreabă ce se împarte între clienți. „Ieri mergea” caută de ce s-a stricat ceva pornit. Aici tu scrii comanda, tu dai drepturile și reconstruiești ce s-a întâmplat în trei sisteme care nu se potrivesc.

## 13. Pe ce ne bazăm

Citite ca rezumate de căutare, în afară de cele date lui Codex.

- [Cum verifici cererile agenților, GitHub](https://github.blog/ai-and-ml/generative-ai/agent-pull-requests-are-everywhere-heres-how-to-review-them/) și [Latent Space, despre verificarea intenției](https://www.latent.space/i/189703430/from-reviewing-code-to-reviewing-intent): greul se mută de la scris la verificat, iar criteriile se scriu înaintea codului. Multe surse vând unelte, deci cifrele lor nu le folosim.
- [Building effective agents, Anthropic](https://www.anthropic.com/engineering/building-effective-agents): începi cu apeluri directe și cu soluția cea mai simplă. Articolul spune că o parte din sfaturile despre unelte s-au învechit.
- [Akka, despre repetări](https://akka.io/guides/retry-without-repeating-side-effects) și [un studiu despre apeluri verificate](https://arxiv.org/pdf/2608.02645): un timeout lasă rezultatul necunoscut. Studiul e un preprint, cu medii simulate.

## 14. Ce a ieșit din reguli

Cifrele de aici le înlocuiesc pe cele de probă din secțiunea 11. Sunt inventate pentru joc. Regulile sunt în `src/sim/construction.ts`, probele în `src/sim/construction.test.ts`.

### Cum se joacă

1. **Alegi ce construiești întâi.** Tot, o variantă îngustă (răspunsuri plus schițe doar pentru schimbări), doar răspunsurile sau doar schițele. Orele vin din F1 și nu se scad de două ori.
2. **Verifici mesaje cu Denise,** cel mult patru, câte două ore. Cine a stat lângă ea în primele zece zile are deja două sigure în plus.
3. **Dai comanda:** exemplele, dacă programul scrie singur, ce face fără răspuns, ce face când altcineva a schimbat fișa, cum află depozitul și ce compară Denise. O bucată construită nu se plătește de două ori. Fiecare versiune nouă costă 6 ore.
4. **Cauți dovezi:** un contraexemplu (1 oră), patru probe pe copia de test (4 ore fiecare), un răspuns pierdut intenționat (4 ore), mesajele puse deoparte (2 ore). Ultimele două țin de o versiune și se pierd la următoarea.
5. **Recomanzi:** doar ce ai promis, schimbările simple sau toate schimbările, cu două hârtii arătate lui Irene. Dacă nu o convinge ce arată hârtiile, Denise compară fiecare rezervare.

Sunt 14 mesaje și 48 de feluri de a înțelege o comandă. Programul vechi are patru obiceiuri independente, deci 16 variante. Ce a presupus agentul nu e scris nicăieri: se calculează din exemple.

### Ce dovedesc testele

Măsurat pe 128 de începuturi, cu Atlas și Forge, cu schițe sau cu amândouă:

| Ce e cel mai bine | De câte ori |
|---|---:|
| Refuzi extinderea lui Mark | 46 |
| Scrie singur doar schimbările simple | 56 |
| Scrie singur toate schimbările | 26 |

- Cine se uită înainte ajunge la 37,1 ore pe săptămână, cât cel mai bun rezultat posibil, rotunjit. Cel mai rău pierde 1,8 ore, când nu-i ajung orele pentru probe.
- Cel mai bun obicei fix (refuzi mereu, cu mesajele verificate) face 34,0 și câștigă în 8% din situații.
- Prima versiune verde, lăsată să scrie tot, pierde 7,9 ore pe săptămână. Toate protecțiile la un loc fac doar 15.
- „Toate schimbările” câștigă doar pentru cine a stat lângă Denise în F1. Așa contează cercetarea de atunci.
- La clientul cu multe schimbări, varianta îngustă valorează cât întregul (diferență sub 2 ore) și lasă cu 60 de ore mai mult. La celălalt pierzi peste 4 ore.
- A repeta orbește nu e niciodată cel mai bun lucru când programul scrie singur.
- Cu Swift, care pierde detalii, nu merită să scrie singur.

### Ce s-a schimbat față de plan

- Așteptarea aprobării nu se mai scade când rămâi doar la reguli: ele nu cer aprobare.
- Ce a rămas blocat în F1 pornește dintr-un exemplu, pe care ecranul trebuie să-l numească exemplu.
- Dreptul clientului a intrat în calcul: un expeditor necunoscut cere o schimbare, iar comanda poate să nu spună nimic despre el.
- Două semne se citesc gratis din orice răspuns al copiei de test: versiunea API-ului și de când sunt datele. Celelalte două obiceiuri cer o probă.

### Ce rămâne slab

- „Citește întâi” și „același număr” sunt la fel de bune când merg amândouă. Diferă doar prin două ore.
- Când altcineva a schimbat fișa, „arată-i lui Denise” e aproape mereu cel mai bun pentru rezervări. Refacerea câștigă la schițe.
- Dacă scrierea întreruptă pornește din nou după o repornire a programului (baza de date din secțiunea 8) nu e în reguli.
- Jucătorul de probă care „se uită înainte” calculează perfect ce a aflat. Un om nu face asta, deci ecranul îi arată [o săptămână de probă](#15-ecranul) înainte să recomande.
- Regulile spun că echilibrul ține, nu că e și interesant. Semnul de oprire din secțiunea 12 îl poate judeca doar cine joacă.

## 15. Ecranul

Se joacă la `#/construction`. La capătul celor zece zile de la Northline apare un buton care duce acolo cu recomandarea ta. În oraș, ușa apare după ce ai terminat cele zece zile.

| Pagina | Ce faci |
|---|---|
| Săptămâna 3 | Alegi ce se construiește întâi și citești întrebarea lui Mark |
| Comandă | Citești mesajele, le verifici cu Denise, dai exemple și vezi ce a hotărât agentul din ele și ce e doar ideea lui |
| Copie de test | Pierzi un răspuns intenționat, încerci programul vechi, rulezi mesajele puse deoparte |
| Recomandare | Vezi o săptămână de probă, alegi ce are voie programul, două hârtii pentru Irene și la ce te aștepți |
| Prima săptămână din pilot | Câte ore a economisit, ce a mers prost, cine ce spune |

- **Săptămâna de probă nu trișează.** Ia drept bun tot ce nu a verificat nimeni și scrie dedesubt ce presupune. De aceea e de obicei prea optimistă. Devine exactă abia când ai verificat toate mesajele și toate obiceiurile, iar un test dovedește asta.
- **Salvarea ține o copie a celor zece zile.** Dacă joci din nou Northline, construcția începută rămâne cum era, până când mergi la construcție de la noul final. Finalul îți spune dacă o înlocuiește.
- **Exemplul e numit exemplu.** Cine nu a terminat Northline sau a recomandat ceva ce nu se poate construi preia planul altui inginer.
- **Finalul din F1 e acum o estimare** pentru sistemul terminat.

Nu are tur și nici indicii, ca restul simulatorului pentru adulți. Pe telefon e așezat pe o coloană și nu se mișcă lateral la 375 px; pe un telefon adevărat nu a fost încercat.
