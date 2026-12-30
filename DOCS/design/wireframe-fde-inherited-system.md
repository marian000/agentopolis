# Wireframe: sistemul moștenit, Summit Home Warranty

- **Data:** 30 decembrie 2026
- **Stare:** wireframe jucabil, în engleză. Așteaptă să fie jucat de autor.
- **Unde e:** [artefactul cu toate wireframe-urile](https://claude.ai/artifact/TBBCVD3iqCWgs9ESmsMLwD), pagina „The inherited system”. E privat.
- **Planul:** [sistemul moștenit](../plan/fde-inherited-system.md), pasul F7b.

Firma, oamenii și cifrele sunt inventate. Regulile de aici sunt ale wireframe-ului. Cele din joc s-au schimbat: [ce și de ce](../plan/fde-inherited-system.md#15-regulile-din-joc).

## Ce se joacă

Karen, directoarea: „Merge. Costă mult, e lent și nimeni nu îndrăznește să umble la el. Fă-l mai ieftin.” Cine l-a construit a plecat și a lăsat o notă de trei rânduri. Ai 16 ore.

| Ecran | Ce faci |
|---|---|
| 1. Merge, și nimeni nu umblă la el | Citești cererea lui Karen și nota |
| 2. Urmărești o sumă | Cei 240 $ ai lui Priya trec prin șase părți |
| 3. Ce scrie partea cea mai scumpă | Cititorul de istoric copiază cinci câmpuri pe care nu le-a cerut nimeni |
| 4. Toate cele 40 de decizii sunt la fel | Un singur agent face totul. Factura scade de la 8.060 $ la 3.120 $ pe lună |
| 5. Prima dimineață | Linda deschide fișierul, iar plățile nu au număr de cont |
| 6. Cine ia ceva din el | Jurnalul spune cine citește, nu și de ce. Te duci să vezi, o oră de om |
| 7. Cum pornește | Câte cereri primește la început, când te întorci la cel vechi, cât ești de sigur |
| 8. Aceleași vorbe, alt sistem | Karen spune la fel, înăuntru e altceva |

Fiecare ecran pornește dintr-un moment al partidei și se joacă mai departe.

## Reguli

- 40 de cereri vechi. Opt se deschid de la început, iar în „Your version” se poate urmări oricare.
- Patru feluri de a împărți munca: specialiști pe rând, specialiști deodată, un singur agent, pași ficși. La primele trei, cererile ușoare pot merge separat prin pași ficși.
- Fiecare greșeală vine din ce a primit partea respectivă:
  - pașii ficși nu citesc scrisorile adăugate la contract și nici istoricul;
  - un singur agent pierde paginile vechi când dosarul e lung;
  - doi specialiști deodată nu-și pot spune ce să caute;
  - verificatorul fără dosar nu prinde nimic, iar cel cu dosar prinde tot, în afară de poze.
- Cititorul de istoric scrie cinci câmpuri la fiecare cerere. Dacă nu mai vede toate cererile, câmpurile rămân goale. O căutare simplă scrie un câmp, dar costă 3 ore și 30 $ pe săptămână.
- Reluarea compară decizii. Tabelul spune câte câmpuri s-au completat, nu și cine are nevoie de ele.
- Golurile se văd în prima dimineață. Deciziile greșite se văd abia după patru săptămâni, când le numără biroul lui Doug.
- Finalul are trei rezultate separate: factura și așteptarea, deciziile, munca altora.

## Cele șase situații

| # | Cine are nevoie de ceva | Răbdarea clientului | Cea mai bună variantă |
|---|---|---:|---|
| 1 | Linda, numărul de cont | 18 s | un agent, cele ușoare separat, un câmp păstrat |
| 2 | nimeni | 26 s | pași ficși și verificatorul |
| 3 | nimeni; Linda deschide fișierul din obișnuință | 18 s | specialiști deodată, cele ușoare separat |
| 4 | Doug, ultimul contact | 26 s | specialiști pe rând, cu o regulă în locul verificatorului. Partea scumpă rămâne |
| 5 | Linda, piesele înlocuite | 26 s | un agent, o regulă, un câmp păstrat |
| 6 | Doug, semnul „a doua oară” | 18 s | un agent, cele ușoare separat, un câmp păstrat |

Am încercat toate variantele care intră în ore, în toate cele 112 situații pe care le pot da regulile:

| Cum joci | Din câștigul posibil |
|---|---:|
| Nu te uiți cine citește | 32%; în 75 de situații oprești munca cuiva |
| Păstrezi mereu numărul de cont și semnul „a doua oară” | 61% |
| Cea mai bună variantă fixă | 62% |
| Lași mereu partea scumpă | 69% |

100% înseamnă cea mai bună variantă pentru cine știe tot. Scorul e doar al calculului, jucătorul nu vede un singur număr. În cele șase situații din wireframe, „păstrezi mereu aceleași două câmpuri” ia 90%, deci acolo se simte mai puțin decât în toate.

## Ce a schimbat Codex

A citit regulile, textele și ecranele, fără să scrie cod. Am corectat:

- numai două câmpuri contau vreodată, deci ajungea să le păstrezi mereu pe ele. Acum poate conta oricare din cinci;
- pașii ficși refuzau corect cereri pentru un istoric pe care nu-l citiseră;
- verificatorul cu dosar era mai ieftin decât cel fără;
- specialiștii deodată dădeau mereu aceleași decizii ca cei pe rând;
- 100 sau 500 de cereri la început schimba doar un număr. Acum schimbă câte ore de muncă de mână plătește cineva;
- greșelile cele mai interesante erau la cereri care nu se puteau deschide;
- factura nu se putea verifica;
- unele replici de la final nu se potriveau cu ce se întâmplase.

## Ce am verificat

Jucat prin clicuri la 1440, 1280, 768 și 375 px, în toate cele șase situații, de la început până la final: nicio eroare și nicio derulare laterală a paginii. Verificarea a folosit local programul care desenează artefactul, nu artefactul însuși.

## Ce rămâne slab

- Știi din primul ecran că trebuie să fie o capcană. A doua și a treia situație răspund la asta, dar numai cine joacă de mai multe ori le vede.
- O vizită costă o oră din 16, deci aproape nimic. Cine le face mereu pe amândouă nu pierde.
- Vizita spune direct ce câmp contează. În joc ar trebui să o vezi lucrând și să tragi tu concluzia.
- Luna de după pornire e calculată din proporția celor 40 de cereri vechi. Nu vine nimic nou.
- Întrebarea principală e pentru autor: după „toate cele 40 de decizii sunt la fel”, îți vine să mai cauți?
