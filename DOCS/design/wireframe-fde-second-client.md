# Wireframe: al doilea client, Brightwater Residential

- **Data:** 30 decembrie 2026
- **Stare:** wireframe jucabil, în engleză. Așteaptă să fie jucat de autor.
- **Unde e:** [artefactul cu toate wireframe-urile](https://claude.ai/artifact/TBBCVD3iqCWgs9ESmsMLwD), pagina „The second client”. E privat.
- **Planul:** [al doilea client](../plan/fde-second-client.md), pasul F4b.

Firmele, oamenii, clauzele și cifrele sunt inventate. Nu e sfat juridic, iar ecranul spune asta. Regulile de aici sunt ale wireframe-ului, nu ale jocului.

## Ce se joacă

O conductă curge în apartamentul de dedesubt, iar chiriașa întreabă dacă plătește iar. Programul clientului răspunde imediat și citează corect un act adițional, dar actul e al clădirii vecine. Tu hotărăști ce hârtii are voie să creadă programul și când pleacă un instalator.

| Ecran | Ce faci |
|---|---|
| 1. Un client nou | Alegi cum ai răspuns la anunțul lor cât erai la Northline |
| 2. Un citat corect, de la casa vecină | Deschizi hârtiile pe care le-a găsit programul și o întrebi pe Joan care hotărăște |
| 3. O hârtie cu un câmp gol | Vezi ce a făcut programul cu o hârtie fără semnătură |
| 4. Ce face o hârtie valabilă? | Compui regula: casa, data, semnătura, retragerea, ce faci cu un câmp gol, cum caută |
| 5. Regula adusă cu tine | Păstrezi regula de la Northline pentru vizite, sau alegi alta |
| 6. Un răspuns pe care îl refuză | Karen cere un răspuns pe care sistemul nu-l dă. Alegi unul și spui la ce te aștepți |
| 7. După patru săptămâni | Orele adevărate, patru feluri de mesaje pe care nu le-ai văzut, cine a plătit |

Fiecare ecran pornește dintr-un moment al aceleiași partide și se joacă mai departe. „Another Brightwater” începe cu același mesaj, dar poate hotărî altă hârtie.

## Reguli

- 12 hârtii, opt mesaje cunoscute și patru feluri de mesaje care apar abia la final.
- Fiecare criteriu dă „se potrivește”, „nu se potrivește” sau „nu se știe”. Dintre hârtiile rămase, programul o ia pe cea mai nouă.
- O întrebare pentru Joan, o comparație cu registrul și o oră lângă Luis costă câte o oră. O idee scoasă din regulă își dă orele înapoi. Numai legătura cu registrul rămâne plătită.
- Un răspuns corect luat dintr-o hârtie care nu e valabilă e noroc: Joan îl caută din nou, deci nu economisește nimic.
- Căutarea după sens aduce și hârtii care doar seamănă (robinete, când întrebarea e despre o conductă) și tot ratează un cuvânt neobișnuit („draught”).
- Prognoza ia drept bun tot ce n-ai verificat și scrie ce anume.
- Cine plătește nu întârzie niciodată o vizită.
- Deschiderea schimbă ce ai: 16 ore și îl cunoști pe Luis, 18 ore și nimic arătat, sau 12 ore și căutarea după sens deja plătită.

Cele patru situații din spatele aceluiași prim mesaj:

| Situația | Cele două case | Registrul | Luis, pe săptămână | Cel mai bun plan |
|---|---|---|---:|---|
| 1 | separate | la zi | 15 h | toate criteriile, golurile din registru, Luis sună |
| 2 | aceeași administrare | la zi | 3 h | casa și golurile din registru, regula de la Northline |
| 3 | separate | în urmă | 15 h | toate criteriile, golurile la Joan, Karen aprobă |
| 4 | separate | în urmă | 3 h | fără semnătură, golurile la Joan, regula de la Northline |

Regula de la Northline trimite pe cineva fără să întrebe un om, pentru că aici nu se schimbă nicio adresă. În situațiile 2 și 4 e cea mai bună alegere, în 1 și 3 nu.

## Ce iese din fiecare fel de a juca

Ore adevărate pe săptămână, din toate cele 480 de planuri încercate în fiecare situație:

| Cum joci | 1 | 2 | 3 | 4 |
|---|---:|---:|---:|---:|
| Nu schimbi nimic | −132,0 | −25,4 | −185,5 | −111,6 |
| Arunci tot ce are alt nume în titlu, Luis sună | −29,2 | −151,9 | −77,2 | −22,9 |
| Cea mai nouă hârtie valabilă, a oricărei case | −28,9 | −12,6 | −39,3 | −45,4 |
| Cauți și după sens, cu tot restul bifat și regula de la Northline | −3,8 | 21,9 | −132,2 | −26,3 |
| Cel mai bun plan fix, fără cercetare | 11,8 | 5,4 | 15,3 | 11,2 |
| Cel mai bun plan de cel mult 16 ore | 33,2 | 41,3 | 15,3 | 23,7 |

Am încercat și un jucător care nu verifică nimic și alege ce are prognoza cea mai mare. Hârtia îi promite 31–34 de ore, iar realitatea îi dă între −58 și −137.

## Ce a schimbat Codex

A citit regulile și textele, fără să scrie cod. Am corectat:

- un răspuns corect luat din hârtia greșită trecea drept bun;
- acordul dintre cele două case, care hotărăște situația 2, nu apărea la niciun mesaj. Acum vine cu fiecare;
- căutarea după sens găsea tot ce trebuia și nimic în plus;
- puteai afla gratis ce scrie în registru, legându-l și dezlegându-l;
- timpul lui Luis se consuma în ordinea mesajelor din listă, pe care nimeni n-o vedea;
- după „No”, căutarea celuilalt furnizor nu putea fi scoasă;
- prognoza spune acum câte mesaje sunt de feluri pe care nu le-ai văzut;
- trei texte spuneau prea mult sau ceva neadevărat;
- am scos comparația de la final cu un plan optim ascuns.

## Ce am verificat

Jucat prin clicuri la 1280, 768 și 375 px, în toate cele patru situații, cu cercetare și fără: nicio eroare și nicio derulare laterală. Verificarea s-a făcut cu o copie locală a programului care desenează pagina, nu în artefact.

## Ce rămâne slab

- În situația 3, un plan fix, fără cercetare, iese la fel de bine ca cel mai bun plan.
- Căutarea după sens nu e în niciun plan câștigător. La 12 hârtii poate fi corect, dar atunci e o alegere falsă.
- Poți ajunge la un rezultat bun întrebând-o doar pe Joan, fără să deschizi o hârtie. Planul spune că aici mă opresc, deci regulile adevărate trebuie să repare asta.
- Piesa moștenită e mereu aceeași. În joc trebuie să vină din ce ai construit la Northline.
- Situația 4 cere să nu verifici semnătura. E greu de aflat înainte de final.
- Mesajele și hârtiile sunt mereu aceleași. La a doua partidă le știi.
