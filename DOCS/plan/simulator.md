# Simulatorul: firma ta de AI, de la 0 $

- **Data:** 24 decembrie 2026
- **Stare:** versiunea 1 e construită (`#/morning`) și așteaptă să fie jucată de autor. Restul e propunere.
- **Pornește de la:** viziunea autorului și patru runde cu Codex (GPT-6.3-Astra), doar pe idei: una ca designer de simulatoare, una ca inginer cu o firmă mică de consultanță
- **Fișierul acesta ține tot planul nou.** Înlocuiește propunerea „O săptămână de gardă la Nora”. Dacă e aprobat, înlocuiește și ce a rămas neînceput în [extindere](strategy-expansion.md).

## 1. Viziunea

Ai o firmă mică într-un oraș și 0 $. Mergi pe străzi, te uiți la afaceri, observi unde pierd timp și bani, le propui o soluție, o construiești, o ții în funcțiune. Clienții plătesc săptămânal sau lunar. Cu banii crești: oameni, modele, servere, poate propriul tău model.

Agenții scriu codul. Tu observi, hotărăști și verifici.

**Regula care ține jocul să nu devină un tycoon obișnuit:** orice dolar câștigat aduce o obligație, iar orice investiție deschide o hotărâre nouă de inginerie. Nicio îmbunătățire de tipul „+10% viteză”.

**Ce se schimbă față de jocul de azi:**

| Azi | În simulator |
|---|---|
| Clientul vine cu problema gata spusă | O găsești tu, privind |
| Alegi din reparații pregătite | Propui ceva și spui pe ce te bazezi |
| Fiecare contract începe de la zero | Tot ce ai construit merge mai departe și te ajunge din urmă |
| Răspunsul e mereu un sistem cu AI | Uneori e un tabel, un formular sau „nu ai nevoie de mine” |

## 2. Drumul unui client

| Pasul | Ce faci cu mâna | Ce poate merge prost | Ce înveți ca AI engineer |
|---|---|---|---|
| **Găsești** | Mergi prin oraș. Se văd cozi, telefoane care sună, mesaje fără răspuns | O afacere plină poate fi bine organizată; una liniștită poate pierde toate cererile online | Să recunoști unde merită un proiect |
| **Observi** | Intri și privești o dimineață. Urmărești un om, pui cronometrul pe un ghișeu, deschizi mesaje | Tragi concluzii din trei cazuri | Să aduni date și să citești un proces |
| **Numești problema** | Grupezi ce ai strâns pe o tablă: cine pierde, ce se repetă, cât costă | Repari ce spune patronul, nu ce se întâmplă | Cauza de la rădăcină, ce se măsoară |
| **Propui** | Desenezi pe fluxul clientului partea de care te ocupi, arăți trei cazuri, stabilești prețul și promisiunea | Promiți prea mult | Specificație, criterii de acceptare, cost |
| **Construiești** | La bancul de lucru legi piese și hotărăști înăuntrul lor. Agenții fac, tu citești ce s-a schimbat | Merge pe exemplele văzute, nu și pe altele | RAG, prompturi, tools, lucrul cu agenții |
| **Testezi** | Rulezi pe cazuri nefolosite până atunci | Ai testat numai ce știai deja | Evals, regresii, securitate |
| **Lansezi** | Întâi lângă om, apoi la 1 din 10, apoi la toți | Lansezi tot deodată, vineri | Shadow mode, lansare treptată, revenire |
| **Ții în funcțiune** | Urmărești, cercetezi, repari | Se schimbă clientul, furnizorul sau te ajunge o scurtătură | Tracing, incidente, schimbarea modelului |
| **Reînnoiești** | Arăți ce s-a schimbat de când ai venit | Nimeni nu a măsurat cum era înainte | Să dovedești valoarea |

La al zecelea client recunoști tiparul repede. Greutatea e să vezi ce presupunere din instalarea veche e periculoasă aici.

## 3. Observarea e joc, nu dialog

Asta e mecanica principală. Dacă ea nu e distractivă, restul nu contează.

O afacere e o mică simulare: oameni, locuri de lucru, cozi și lucruri care trec pe la ele. Privești o zi comprimată. Poți sări la următorul mesaj fără răspuns, relua toate vizitele la un ghișeu, pune două dimineți una peste alta. **Plătești ore ca să strângi dovezi, niciodată ca să te uiți la ele.**

### Prima dimineață la Frank

| Timp de joc | Ce se întâmplă |
|---|---|
| 0:00–0:30 | Se deschide garajul. Vin mașini, se strâng șase mesaje. Recepționera tot pleacă de la birou spre mecanic |
| 0:30–1:00 | O urmărești. Duce o întrebare, așteaptă, se întoarce, răspunde. Între timp doi clienți renunță |
| 1:00–1:30 | Pui cronometrul: mai mult așteaptă decât lucrează. *Concluzie falsă: Frank mai are nevoie de o recepționeră* |
| 1:30–2:00 | Urmărești mecanicul. Fiecare întrerupere oprește o reparație. *Concluzie falsă: un AI care răspunde la întrebări tehnice* |
| 2:00–2:40 | Deschizi ultimele cinci întreruperi. Patru întreabă dacă o reparație încape joi. Una singură e o întrebare tehnică |
| 2:40–3:20 | Calendarul arată ore libere. Foaia mecanicului spune cât durează fiecare reparație și ce utilaj cere |
| 3:20–4:00 | Le pui împreună și reiei dimineața: patru întreruperi dispar, întrebarea grea rămâne la mecanic |

**Descoperirea:** recepționera vedea orele libere, dar nu știa să le citească.

Până aici nu e nevoie de AI. Dar din cele patru întrebări, două nu numesc reparația: „scârțâie când frânez, pot veni joi?”. Cineva trebuie să transforme propoziția într-un tip de reparație. Acum un model mic are un motiv să existe. Fără el dispar două întreruperi, cu el patru. [Wireframe-ul](../design/wireframe-morning.md) arată toată dimineața.

### Dovezi cinstite

- Propunerea poate cita doar ce ai măsurat, împreună cu mărimea eșantionului: „9 din 11 mesaje, într-o dimineață”.
- Sâmbăta poate arăta altfel decât marțea.
- Cazurile sunt de trei feluri și nu se amestecă: **observate**, ca să înțelegi; **de lucru**, ca să îmbunătățești; **viitoare**, ca să afli dacă merge. Dacă testezi pe ce ai văzut deja, te păcălești singur.

## 4. Clienții

Fiecare are ce spune patronul, ce se vede și ce e de fapt. Cifrele sunt inventate.

| Afacerea | Ce vezi într-o zi | Ce spune patronul | Ce e de fapt | LLM? |
|---|---|---|---|---|
| Frank's Garage | 4 din 5 întreruperi întreabă dacă încape o reparație | „I need another receptionist.” | Două foi care nu se leagă | Doar pentru mesajele libere |
| Nora's Bikes | 18 piese căutate în trei cataloage | „Our search is terrible.” | Același cod scris în trei feluri | Nu |
| Maple Dental | 7 din 40 de programări ratate | „Patients forget.” | Nu există confirmare și nici anulare ușoară | Nu |
| Harbor Hotel | 26 de emailuri în mai multe limbi, 8 fără răspuns peste noapte | „We need night staff.” | Răspunsuri lente | Da |
| Corner Books | 15 clienți descriu o carte fără titlu | „We need better stock.” | Cartea există, dar n-o găsește nimeni | Da |
| Sky Travel | 6 anulări cer 42 de căutări de mână | „Everything takes forever.” | Opțiuni care se schimbă în timp ce cauți | Da, cu un om care aprobă |
| Willow Vet | 23 de formulare copiate de mână | „Reception makes mistakes.” | Informație nestructurată | Da, cu verificare |
| Bakery | 14 pâini nevândute, 9 plăcinte lipsă | „We need more customers.” | Se coace altceva decât se cere | Nu, o prognoză simplă |

**Cauza se schimbă de la un joc la altul.** Altfel înveți pe de rost soluția fiecărui magazin.

**Piesele din care se face un client nou:** fluxul de lucru, câți vin și când, cât de curată e informația, cine are voie să vadă și să schimbe, cât valorează un client și cât costă o greșeală, ce fel de om e patronul, ce urmează să i se întâmple. Întâi se face afacerea, apoi simptomele ies din ea. Nu se pornește niciodată de la soluție.

## 5. Bancul de lucru

Legarea pieselor durează câteva secunde. Jocul e înăuntrul lor: o singură hotărâre adevărată în fiecare, cu dovada care o lămurește.

| Piesa | Hotărârea | Dovada |
|---|---|---|
| Source | Care document câștigă când două se contrazic? | Data, cine îl ține la zi |
| Search | Câte pagini ajung mai departe? | Cât de des e pagina bună printre ele, cât se așteaptă |
| Context | Ce rămâne când nu încape tot? | Ce lipsește din răspunsurile reluate |
| Model | Ce cereri merită un model mai mare sau mai mult timp de gândire? | Aceleași cereri pe ambele modele |
| Validator | Ce verifică întotdeauna codul? | Un JSON corect ca formă, cu o comandă imposibilă |
| Tool | Ce are voie să facă singur? | Ce s-ar strica și cine a cerut |
| Person | Ce trece pe la un om? | Greșeli scăpate, coada care crește |
| Monitor | Ce te sună noaptea? | Incidente vechi față de alarme false |

Peste tot ai aceleași cinci acțiuni: **deschizi** o cerere, **intri** într-o piesă, **compari** două versiuni cerere cu cerere, **păstrezi** un caz ca test cu răspunsul așteptat și motivul, **intervii**: oprești, dai înapoi, trimiți la un om.

O instalare bună o poți salva și refolosi la alt client. Câștigi timp și iei cu tine presupunerile ascunse în ea.

## 6. Explicațiile grele

Trei straturi, deschise de tine după ce ai dat de problemă:

1. **Ce s-a întâmplat:** o propoziție despre cererea din fața ta.
2. **Cum funcționează:** interiorul piesei, cu părți care se mișcă.
3. **La job:** ce verifică un inginer, termenul folosit, o întrebare de interviu.

| Ideea | Unde o întâlnești | Pe înțeles |
|---|---|---|
| Embeddings | Search | Textul devine o listă de numere, iar înțelesurile apropiate dau de obicei liste apropiate. Două piese cu descrieri aproape identice par vecine, chiar dacă o cifră le face nepotrivite. Căutarea exactă poate apăra cifra. |
| Retriever și reranker | Search | Primul adună repede pagini promițătoare din mii. Al doilea le citește mai atent și le reordonează. Poate greși, și nu poate salva o pagină pe care nu a primit-o. |
| Attention | Context | Când scrie fiecare token, modelul combină informații din tokenii de dinainte. Attention hotărăște cât contează fiecare. Un preț poate fi în context window și totuși alte prețuri asemănătoare să tragă mai tare. |
| Prompt cache | Context | Modelul poate refolosi munca făcută pe un început identic. Pui întâi instrucțiunile comune și la sfârșit ce se schimbă. Dacă schimbi începutul, se pierde tot ce urmează. |
| Latență | Model | Coadă, citit, gândit, scris. Media ascunde oamenii care așteaptă cel mai mult. |
| 87 față de 84 | Testare | Doi portari primesc aceleași o sută de șuturi, iar unul apără trei în plus. Au ieșit diferit la trei șuturi sau la treizeci? Un avans mic poate fi noroc. |
| Prompt injection | Tool | Un document poate conține ordine. Dacă agentul citește texte străine, vede date private și poate trimite ceva afară, un text otrăvit le poate lega. Te apără drepturile tăiate, nu un prompt mai sever. |
| Fine-tuning | Propriul model | Modelul învață un fel de a răspunde din sute de exemple. Nu e locul pentru prețuri care se schimbă. |

**Două calcule de arătat în joc:**

- *Prompt cache.* 400 ms coadă, 800 ms citit, 2.000 ms scris: primul token la 1,2 s, gata la 3,2 s. Cu începutul refolosit, cititul scade la 200 ms: 0,6 s și 2,6 s.
- *87 față de 84.* Din 100 de cereri, 80 sunt bune la ambele versiuni, 9 proaste la ambele, 7 bune doar la cea nouă și 4 doar la cea veche. Contează cele 11 care diferă. Dacă ar fi dat cu banul, o diferență cel puțin atât de mare ar apărea în 55 de cazuri din 100 (test exact, p = 0,549).

## 7. Banii

Două resurse: **bani** și **orele tale**, 30 pe săptămână.

**Adevărul incomod, pe care jocul îl spune pe față:** pentru un magazin mic, modelul e aproape gratis. O mie de cereri la un model mic costă cam 3 $. Hotelul, cu 26 de emailuri pe zi, plătește cam 2 $ pe lună. **Nu tokenii te opresc, ci orele tale.** Banii nu cumpără „mai multe LLM-uri” ca să mergi mai repede. Cumpără timp, siguranță și dreptul la clienți pe care altfel nu îi poți lua.

### Cum pornești de la 0 $

1. Ai un laptop, internet și bani de chirie pentru patru săptămâni.
2. Primul client e cineva din cartier care te lasă să privești o dimineață.
3. Îi vinzi o probă mică la preț fix, jumătate plătită înainte.
4. Dacă merge, plătește o sumă mică pe săptămână pentru întreținere. Clienții mai mari plătesc lunar, deci mai târziu.
5. Din a cincea săptămână plătești chiria, 250 $. Atunci se strânge cureaua.

Câteva prețuri de pornire, inventate pentru joc:

| Client | Ore de lucru | Proba | Apoi, pe săptămână | Ore de îngrijire pe săptămână |
|---|---:|---:|---:|---:|
| Bakery | 14 | 180 $ | 20 $ | 0,5 |
| Frank | 26 | 300 $ | 40 $ | 1,5 |
| Corner Books | 34 | 600 $ | 65 $ | 2 |
| Willow Vet | 40 | 900 $ | 85 $ | 2,5 |
| Harbor Hotel | 70 | 1.800 $ | 190 $ | 5 |
| Sky Travel | 150 | 5.000 $ | 450 $ | 10 |

### Ce iese din calcul

Am simulat 52 de săptămâni cu aceste prețuri. Doi patroni din trei spun da, iar o vizită de vânzare costă 8 ore. Un angajat costă 420 $ pe săptămână, aduce 25 de ore și îți ia 5.

| Cum joci | Săpt. 4 | Săpt. 8 | Săpt. 13 | Săpt. 26 | Săpt. 39 | Săpt. 52 |
|---|---:|---:|---:|---:|---:|---:|
| Singur, lucrat cu grijă | 575 | 310 | 1.180 | 3.515 | 7.365 | 14.065 |
| Singur, te oprești la șase clienți | 575 | 310 | 1.180 | 2.000 | 2.455 | 2.910 |
| Cu grijă, angajezi când îți permiți | 575 | 310 | 1.180 | 2.870 | 10.415 | 14.575 |
| Cu scurtături, singur | 920 | 1.050 | 2.085 | 3.000 | 2.310 | 750 |
| Cu scurtături, și angajezi | 920 | 1.050 | 2.085 | 2.805 | 1.225 | −2.060 |

- Scurtăturile câștigă primul trimestru. De aceea sunt tentante. Apoi îngrijirea lor îți mănâncă orele și pleacă clienții.
- Un angajat te trage în jos câteva luni înainte să se vadă folosul.
- Cu șase clienți mici abia trăiești. Trebuie să alegi ce fel de firmă devii.

E o schiță care arată că cifrele se țin, nu economia finală. Testele jocului o vor verifica pe regulile adevărate.

### Falimentul cinstit

Se văd mereu banii de azi și plățile din următoarele patru săptămâni. Poți renegocia, poți micșora firma, poți face o treabă de mână. Pierzi doar dacă ai datorii și ai epuizat toate variantele, niciodată din senin.

## 8. Cum crești

Agenții care scriu cod sunt acolo din prima zi.

| Cumperi | Ce hotărâre nouă deschide | Ce problemă nouă aduce |
|---|---|---|
| Inginer cu jumătate de normă | Ce îi dai lui și ce ții pentru tine | Are alte presupuneri decât tine; ce face trebuie citit |
| Mai mulți agenți în paralel | Două soluții construite deodată, alegi una | Schimbări care se bat cap în cap. Dacă nu ai timp să verifici, încă un agent nu ajută |
| Al doilea furnizor de model | Ce trimiți unde: greutate, date private, termen | Alte greșeli, alt format |
| Monitorizare | Ce păstrezi și ce te trezește | Loguri cu date sensibile |
| Om de suport | Ce rezolvă singur | Nu îți spune la timp ce e grav |
| Om de vânzări | Ce are voie să promită | Promite ce nu poți livra |
| Server propriu sau model propriu | Secțiunea 9 | Secțiunea 9 |

Banii deschid și clienți noi: clinica vrea ca datele să nu iasă din clădire, agenția de turism vrea pe cineva noaptea, un produs cere luni de muncă neplătită.

## 9. Propriul tău LLM

Da, se poate în joc, dar cinstit. E o scară, nu un buton:

| Treapta | Cost orientativ | Când merită | Greșeala obișnuită |
|---|---|---|---|
| 1. Model prin API | Câțiva dolari pe lună la un client mic | Aproape mereu la început | Îl alegi după reputație |
| 2. Router și cache | Ore de lucru | Multe cereri, unele repetate | Păstrezi răspunsuri vechi sau private |
| 3. Model open-weight pe un GPU închiriat | Cam 650 $ pe lună, pornit continuu | Volum mare sau control | Plătești și noaptea, când nu lucrează |
| 4. Model pe un server la client | Cumpărat o dată, apoi întreținere | Date care nu au voie să iasă, ca la clinică | Crezi că GPU-ul închiriat rezolvă asta: datele tot pleacă |
| 5. Fine-tuning | De la zeci la peste o mie de dolari pe încercare | Mereu același fel de răspuns, sute de exemple verificate și voie să le folosești | Îl înveți prețuri care se schimbă |
| 6. Distillation: un model mic învață de la unul mare | De la sute la mii de dolari | Volum mare pe o sarcină îngustă | Copiază și greșelile; uneori nu ai voie |
| 7. Model antrenat de la zero | Milioane pentru unul bun la toate | Nu pentru o firmă ca a ta | „Mai mult text înseamnă mai deștept” |

**Când se scoate prețul GPU-ului.** 0,89 $ pe oră înseamnă cam 650 $ pe lună. Fără întreținere, ai nevoie de circa 228.000 de cereri pe lună față de un model mic prin API, sau 22.000 dacă fiecare ar cere un model mare, la 30 $ mia (presupunere). Cu patru ore de întreținere, 284.000 și 27.000. Un magazin are între 500 și 3.000. Mai contează vârfurile, calitatea și cât poate duce o singură placă.

**Concluzia pe care o descoperi jucând:** un model propriu poate ruina o firmă profitabilă. Se justifică în trei cazuri: date care nu au voie să iasă, un client uriaș, sau un produs vândut multor magazine.

**Și totuși, modelul tău.** În birou ai un proiect personal: antrenezi de la zero un model minuscul. Alegi textele, scoți dublurile, pui deoparte teste, cumperi ore de calcul și îl vezi trecând de la litere amestecate la propoziții. Nu bate un model mare, dar pricepi cum învață. Apoi, cu date permise de clienți, faci un model mic specializat care chiar câștigă bani.

Pentru comparație: modelul Llama 3.1 cu 8 miliarde de parametri a cerut 1,46 milioane de ore de GPU H100. La 2,89 $ pe oră, cam 4,2 milioane de dolari, doar calculul.

## 10. Contractul

O promisiune are șase părți: ce faci, ce nu faci, pe ce se măsoară, cine răspunde de greșeli, ce ai voie să faci cu datele, cum se iese.

> We draft replies to price questions. Staff approve every order. 95 of 100 agreed monthly examples have the current price. Nora keeps the catalogue up to date. Messages are not used for training. Either side can leave with 30 days' notice.

Un contract prost te urmărește. Promiți 95% la *toate* mesajele, Nora începe să repare biciclete electrice, iar întrebările pe care nu le-ai văzut niciodată devin răspunderea ta. Promiți suport nelimitat, iar un client îți mănâncă săptămâna.

## 11. Ce se strică mai târziu

Trei surse: se schimbă afacerea clientului, se schimbă furnizorul, te ajunge o scurtătură. **Orice problemă are un semn dinainte.**

| Când | Ce se întâmplă |
|---|---|
| Săptămâna 2 | Frank schimbă prețurile, răspunsurile păstrate rămân vechi |
| Săptămâna 3 | Nora importă coduri dublate, potrivirea exactă devine nesigură |
| Luna 1 | Hotelul primește mesaje în argou, de un fel netestat |
| Luna 2 | Pleacă recepționera de la dentist și se închide contul prin care mergea legătura |
| Luna 3 | Furnizorul retrage un model; înlocuitorul scrie altfel datele |
| Luna 4 | De sărbători, coada de aprobări depășește omul |
| Luna 5 | Un document de la furnizor conține ordine pentru asistent |
| Luna 6 | Plata trece, confirmarea se pierde, reîncercarea ia banii de două ori |
| Luna 9 | Patronul adaugă servicii pe care nu le scrie nimeni în documente |
| Luna 12 | Clientul întreabă de ce plătește. Ai măsurat ceva? |

Trei incidente, până la capăt:

| | Prețurile Norei | Întârzierile de la hotel | Comenzile duble la Sky |
|---|---|---|---|
| Semnul dinainte | Furnizorul schimbă formatul | Se anunță o conferință | Tot mai multe răspunsuri întârziate |
| Ce se vede | Prețuri vechi | Răspunsuri după 40 de secunde | Clienți taxați de două ori |
| Două cauze posibile | Cache vechi sau import eșuat | Model lent sau coadă plină | Agentul repetă sau reîncearcă rețeaua |
| Dovada care le desparte | Și căutarea proaspătă dă prețul vechi | 38 de secunde de așteptare, 2 de scris | O singură cerere a modelului, două plăți trimise |
| Acum | Oprești ofertele, repari importul | Trimiți surplusul la recepție | Oprești reîncercările, dai banii înapoi |
| Data viitoare | Alarmă când importul e vechi | Repetiție cu trafic mare | Număr unic pe fiecare plată |

Ca să nu devină un șir de notificări, problemele au cauze comune: o schimbare la furnizor strică trei instalări, iar o cercetare bună le repară pe toate.

## 12. Unde ajungi

**Capitolul 1 se încheie cu un concediu.** După opt săptămâni pleci o săptămână. Vezi ce merge fără tine, ce nu și ce promisiuni nu poți ține.

Apoi alegi ce firmă devii:

| Firma | Ce face | Pericolul ei |
|---|---|---|
| Specialiști | Puțini clienți grei, bine plătiți | Totul depinde de tine |
| Produs | Un singur sistem, vândut în tot orașul | O greșeală ajunge la toți |
| AI privat | Modele proprii pentru date sensibile și volum mare | Servere scumpe care stau degeaba |

La o reluare se schimbă cererea, clienții și cauzele. Întrebarea bună la final: *puteam face din cea mai bună instalare a mea un produs?*

## 13. Ecranul

Mereu la vedere, doar cinci lucruri: banii și plățile care vin, orele rămase, orașul sau afacerea în care ești, cercetarea sau promisiunea la care lucrezi, ce cere atenție acum. Restul se deschide la cerere.

O tură e o săptămână în oraș. Când vizitezi pe cineva sau se strică ceva, intri într-o zi. Nimic nu cere viteză, totul merge din tastatură și există varianta fără mișcare. În engleză și română, ca restul jocului.

## 14. Cum se construiește

- **Ce e comun:** ceasul, cozile, banii, urmărirea unei cereri, bancul de lucru. O zi se calculează întreagă și dă evenimente cu oră; desenul doar le redă.
- **Ce e separat:** programările, căutarea în documente și prognoza au reguli proprii. Un singur motor pentru toate ar da un joc cu fabrici, fără AI în el.
- **Înainte și după** vin din aceeași simulare, cu aceiași clienți. Valoarea muncii tale se calculează. Presupunerile (câtă răbdare au clienții, cât durează o reparație) sunt inventate, iar jocul le arată.
- **Desenul:** SVG, oameni pe trasee fixe. Fără drumuri calculate, fără coliziuni.
- **Același seed dă același joc**, ca acum.
- **Se refolosesc:** orașul, clienții, regulile de căutare, permisiuni, judecător, fiabilitate și agent, criza, negocierea, depanarea, indiciile, traducerea.
- **Nivelurile și joburile de azi rămân** la un loc, ca antrenament. Firma de trei luni e înlocuită de simulator când acesta ajunge la versiunea 4.

**Simplificări de azi care nu trec în simulator** (verificate în cod): reranker-ul nu greșește niciodată, routerul știe mereu care cerere e grea, orice informație aflată în context window e folosită corect, omul care aprobă nu obosește, iar fiecare contract cere un singur plan perfect pe sezon.

**Ce dovedesc testele:** fiecare problemă se poate descoperi din ce se vede; orice incident are un semn dinainte; cel puțin două firme diferite reușesc; scurtăturile nu câștigă pe termen lung; din orice stare fără datorii se poate continua.

## 15. Versiunile

Fiecare se joacă singură și merită jucată singură.

- [ ] **1. Întreruperea.** Doar Frank. Privești, găsești cauza, legi cele două foi, adaugi modelul mic pentru mesajele libere, arăți diferența, iei banii. *Construită pe 24 decembrie 2026, cu cifrele în [wireframe-ul dimineții](../design/wireframe-morning.md#cum-a-ieșit-în-joc).*
- [ ] **2. Clientul nepotrivit.** Frank și Nora, patru săptămâni, de la 0 $. Alegi pe cine vizitezi, vinzi, negociezi sau refuzi. *Construită pe 24 decembrie 2026, cu cifrele [mai jos](#cum-a-ieșit-versiunea-2).*
- [ ] **3. Ieri mergea.** Afacerile se schimbă. Cercetezi, dai înapoi, repari. Contractele vechi te ajung. *Construită pe 24 decembrie 2026 după [wireframe](../design/wireframe-yesterday.md), cu cifrele [mai jos](#cum-a-ieșit-versiunea-3).*
- [ ] **4. Concediul.** Angajezi, predai munca și pleci cinci zile. Capitolul 1 complet. *Construită pe 24 decembrie 2026 după [plan](../design/wireframe-holiday.md), cu cifrele [mai jos](#cum-a-ieșit-versiunea-4). Refolosirea unei instalări a trecut la versiunea 5.*
- [ ] **5. Ce fel de firmă?** Un an întreg, cei opt clienți, cele trei drumuri și propriul model. *Prea mult deodată. Propunerea nouă o împarte în versiunile 5–10: [capitolul 2](chapter-2.md). Versiunea 5 de acolo, „Piesa greșită”, e construită.*

**Semnul de oprire:** intri în garaj, ignori ce se întâmplă și cauți direct meniul de automatizări. Dacă privitul nu schimbă ce vinzi, ideea nu merge și nu se construiește versiunea 2.

### Cum a ieșit versiunea 2

„Primele tale patru săptămâni” (`#/weeks`). Toate cifrele sunt inventate.

**Săptămâna are 30 de ore.** Vizita ia 4, întâlnirea 4, testul 3, repararea greșelii 2. Construitul ia între 12 și 26 de ore și se poate împărți pe două săptămâni. Orele rămase merg la munci mărunte, cu 7 $ ora. Chiria de 250 $ vine din săptămâna 5. După săptămâna 4 nu mai hotărăști nimic, iar aceleași promisiuni merg până în săptămâna 12.

**Ce vinzi se schimbă după ce vezi.** Patronii cumpără fără întrebări ce au cerut ei: Frank un recepționer AI, Nora o căutare AI nouă. Pentru orice altceva cer dovada, adică toate cazurile de la vizită sortate corect. Cauza se schimbă la fiecare joc:

| Jocul | La Frank | La Nora | Ce o ajută pe Nora |
|---|---|---|---|
| 1 | Încape? | Codul e scris altfel în fiecare catalog | Cod obișnuit, fără AI |
| 2 | E gata? | Piesa e găsită, dar nu scrie dacă e pe stoc | O listă gratis: „nu ai nevoie de mine” |
| 3 | Încape? | Clientul nu are cod, doar cuvinte | Căutare după sens, cu un model mic |

**Clientul nepotrivit** iese din prețul orei. La „sună-mă oricând”, telefonul ia 2, 4, apoi 6 ore pe săptămână, iar ora pentru acel client ajunge cam cât o muncă măruntă.

| Jocul | Cea mai bună firmă la săptămâna 4 | Ajunge la săptămâna 12 | Cea mai bună la săptămâna 12 |
|---|---|---|---|
| 1 | 1.182 $, preț mare și „sună-mă oricând” | 523 $, pierde 56 $ pe săptămână | 1.341 $ (1.125 $ la săptămâna 4) |
| 2 | 1.182 $, la fel | 523 $, pierde 56 $ pe săptămână | 1.140 $ (1.044 $ la săptămâna 4) |
| 3 | 1.185 $, la fel | 719 $, pierde 60 $ pe săptămână | 1.357 $ (1.117 $ la săptămâna 4) |

Fără niciun client: 840 $ la săptămâna 4, 520 $ la săptămâna 12, iar banii ajung până în săptămâna 25.

**Ce se strică are un semn înainte.** Testul arată greșeala lăsată de agenți și răspunsul periculos al recepționerului. După ce Frank îl oprește, contractul se încheie: Frank așteaptă altă ofertă, scade ce a plătit și nu mai cumpără același sistem. Contractul spune că patronul numără din nou după trei săptămâni.

**Simplificat:** ambii patroni au mereu timp, un test găsește mereu greșeala, un refuz nu costă nimic, iar cele trei jocuri vin mereu în aceeași ordine. `src/levels/weeks.test.ts` joacă toate planurile, 14.504 pentru fiecare joc.

### Cum a ieșit versiunea 3

„Ieri mergea” (`#/yesterday`). Toate cifrele sunt inventate.

**Cine sună.** Un client din firma ta, din „Primele tale patru săptămâni”: plătește în fiecare săptămână și are un sistem care își ține promisiunea. Dacă sunt doi, sună pe rând. Cine nu are un astfel de client joacă un exemplu cu Nora, iar ecranul o spune.

**Ai cel mult 15 ore până joi**, minus cele promise în contracte. Cine a semnat „sună-mă oricând” are mai puține. Cercetatul ia 1–2 ore, o reparație 3–6, o linie trimisă înapoi 1, un pilot 2. Ce rămâne merge la munci mărunte.

**Același semn, trei cauze.** De fiecare dată, doar 4 din 12 cereri au mers repede, iar testul vechi e verde.

| Cauza | La Nora | La Frank | Minute câștigate în ziua proastă | Ce ajută |
|---|---|---|---:|---|
| Munca s-a mutat | Ecran nou de comenzi | Recepție nouă | 20 | Sistemul se mută unde se lucrează |
| Un cod înseamnă două lucruri | Doi furnizori, un catalog | A doua hală, aceleași numere de lift | −100 | Furnizorul (hala) și codul (liftul) se caută împreună |
| O regulă nouă de verificare | Peste 20 $, pe hârtie | Peste 100 $, verifică Gus | 12 | Se verifică doar ce e neclar |

**Agentul greșește o linie** la două din cele patru reparații. Fără citit, reparația potrivită nu ajunge.

| Banii firmei după săptămâna 12 | Nora | Frank |
|---|---:|---:|
| Dacă nu suna nimeni | 865 $ | 842 $ |
| Reparația potrivită, citită | 767–823 $ | 751–800 $ |
| Spui adevărul și îl oprești | 639–737 $ | 635–726 $ |
| Pornești ceva ce nu ajută | 549–683 $ | 545–672 $ |

Cifrele sunt pentru o firmă cu un singur client, preț normal și o oră de ajutor pe săptămână.

**Clientul rămâne** dacă sistemul îi câștigă cel puțin 30 de minute pe zi. Altfel mai plătește două săptămâni și pleacă, deși contractul e respectat.

**Adevărul are un preț bun.** Cine oprește sistemul primește o vizită la un prieten al clientului, de 40 $. Greșelile rămase costă 50 $. De aceea oprirea cinstită iese mereu mai bine decât cea mai bună pornire inutilă.

**Simplificat:** se schimbă un singur lucru, agentul greșește o singură linie, iar 12 cereri sunt puține. `src/levels/yesterday.test.ts` joacă 21.241 de drumuri: trei cauze, doi clienți, toate reparațiile și toate cele 27 de reguli.

### Cum a ieșit versiunea 4

„Concediul” (`#/holiday`), săptămânile 7–9 din aceeași firmă. Toate cifrele sunt inventate.

**Întrebarea:** poate altcineva să țină în funcțiune ce ai construit? Privești ce faci tu într-o zi, angajezi un înlocuitor, repeți o zi fără tine, schimbi ceva și pleci. La întoarcere hotărăști o singură dată: mergi mai departe sau verifici întâi săptămâna.

**De unde vin lecțiile.** Din [cursul Microsoft](../research/genai-for-beginners.md) și din [manualul FDE](../research/fde-handbook.md), rescrise ca întâmplări:

| Lecția | Cum se vede în joc |
|---|---|
| Încrederea oarbă într-o mașină (automation bias) | După opt ciorne, Sam doar se uită. Greșelile trec cu tot cu aprobare |
| O regulă din prompt nu e o barieră | Un mesaj convinge sistemul că plata e aprobată. Aprobarea din cod nu se lasă convinsă |
| Sursa răspunsului contează | Un preț vechi arată la fel ca unul bun. Trebuie comparat cu lista |
| Oprirea are nevoie de un om cu drept de oprire | Sam vede greșeala și fără acest drept nu poate face nimic |
| Ce nu e scris nu se poate verifica | Fără registru, la întoarcere întrebi pe toată lumea: 8 ore în loc de 2 |

| Banii firmei după săptămâna 12 | Nora | Frank |
|---|---:|---:|
| Dacă rămâneai acasă | 865 $ | 842 $ |
| Cea mai bună predare, după săptămână | 615–657 $ | 612–671 $ |
| O predare prudentă, bună în toate | 577–615 $ | 583–629 $ |
| Închizi și anunți din timp | 592 $ | 566 $ |
| Sistemul face tot | 388–420 $ | |
| Sam citește tot | 274–326 $ | |
| Sam face tot | 158–326 $ | |

Cifrele sunt pentru o firmă cu un singur client. Diferența față de „acasă” e prețul concediului: munca măruntă pierdută și plata lui Sam. Cine a promis „sună-mă oricând” are un înlocuitor cu 42 de minute pe zi în loc de 114. Pentru acea firmă, în săptămâna cu lista nouă, închiderea cinstită e cea mai bună.

**Simplificat:** oboseala vine brusc după opt ciorne, zilele au doar două mărimi, iar Sam nu învață nimic pe parcurs. `src/levels/holiday.test.ts` joacă toate predările care încap în ore, pentru doi clienți și patru plecări.

## 16. Unde ne-am contrazis

| Eu | Codex | Ce a rămas |
|---|---|---|
| Un singur motor pentru orice afacere | Ajungi la un joc cu fabrici | Bază comună, reguli separate |
| Ce observi devine setul de teste | Așa înveți testul pe de rost | Trei grupuri de cazuri |
| Valoarea nu e scrisă de mână | Presupunerile tot tu le scrii | Se calculează, iar presupunerile se arată |
| Prima versiune are și un model mic | Doar căutarea în tabel | Rămâne modelul mic. E un joc despre AI, iar contrastul dintre partea fără AI și cea cu AI e chiar lecția |
| Tabelul lui de economie | Creștea lin, fără chirie | Refăcut prin simulare, cu săptămâni strânse |
| Prețul GPU-ului: cifra lui, 0,69 $ pe oră | | 0,89 $, după pagina de prețuri a furnizorului |

**Cea mai tare obiecție a lui:** jocul e coerent, nu neapărat adevărat. Nu dovedește că afacerile reale arată așa. De aceea cifrele inventate sunt marcate ca atare.

## 17. Ce nu poate învăța

Scris mult cod de mână, administrat servere, matematica din spate, lucrul într-o echipă adevărată, răspunderea pentru oameni reali. Pentru ele rămân misiunile și proiectele tale.

## 18. Surse

Citite pe 24 decembrie 2026: [prețurile GPT-5.4 mini](https://developers.openai.com/api/docs/models/gpt-5.4-mini) (0,75 $ și 4,50 $ la un milion de tokeni; o mie de cereri cu 2.000 de tokeni primiți și 300 scriși costă 2,85 $), [prețurile RunPod](https://www.runpod.io/pricing) (RTX 4090 la 0,89 $, H100 PCIe la 2,89 $ pe oră), [Llama 3.1 8B](https://huggingface.co/meta-llama/Llama-3.1-8B) (1,46 milioane de ore de GPU). Costurile pentru fine-tuning, distillation și antrenarea completă sunt estimări ale lui Codex, neverificate. Prețurile proiectelor sunt inventate.
