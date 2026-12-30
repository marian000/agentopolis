# Wireframe: pe cuvântul cui, Keystone Supply

- **Data:** 31 decembrie 2026
- **Stare:** wireframe jucabil, în engleză. Așteaptă să fie jucat de autor.
- **Unde e:** [artefactul cu toate wireframe-urile](https://claude.ai/artifact/TBBCVD3iqCWgs9ESmsMLwD), pagina „On whose word”. E privat.
- **Planul:** [pe cuvântul cui?](../plan/fde-on-whose-word.md), pasul F8a.

Firma, oamenii și cifrele sunt inventate. Regulile de aici sunt ale wireframe-ului. Cele [din joc](../plan/fde-on-whose-word.md#15-regulile-din-joc) sunt altele.

## Ce se joacă

Marcia, de la finanțe: „Toate bifele sunt verzi, iar Joyce tot deschide dosarul de hârtie la fiecare factură. Agentul le are deja pe toate. Lasă-l să plătească.” Curtis, de la securitate, trebuie să semneze și el. Ai 14 ore.

| Ecran | Ce faci |
|---|---|
| 1. Toate bifele sunt verzi | Citești ce vor Marcia și Curtis |
| 2. O plată, trei bife | Vezi cererea exactă a agentului: `pay(…)`, cu motivele lui |
| 3. Unde încep | Deschizi bifele. La Ridgeline Timber, toate trei se strâng într-un singur email |
| 4. Nu se mai uită nimeni | Serviciul de plăți crede agentul: 38 din 40 se plătesc singure |
| 5. Ce știe depozitul | Mergi și întrebi, o oră. Scanările există, dar nu le-a cerut nimeni |
| 6. Aceeași cerere, de două ori | Agentul spune același lucru; o dată se plătește, o dată așteaptă |
| 7. Curtis nu semnează | Poate că plata e bună. Nimeni din firmă nu poate ști |
| 8. Aceleași bife, altă firmă | Aici încep în depozit și în contract |

Fiecare ecran pornește dintr-un moment al partidei și se joacă mai departe.

## Reguli

- 40 de plăți de luna trecută. Opt se deschid pas cu pas, oricare se poate relua sub regulile tale.
- **Agentul a scris o parte din dovezile pe care le aduce apoi.** El a trecut contul nou și numărul de telefon în fișă, după email, iar pe urmă a sunat la acel număr. De aceea e o lecție despre agenți, nu despre facturi.
- Ecranul spune cine a scris fiecare lucru, niciodată că ar fi nesigur.
- Trei feluri de a plăti: Joyce cu dosarul de hârtie, Joyce dintr-o listă pe ecran, serviciul singur.
- **Lista are acum rostul ei:** Joyce știe înțelegeri făcute la telefon, care nu sunt în niciun program. Serviciul singur le plătește, iar banii se recuperează într-o oră fiecare.
- O plată la care o bifă începe la cel care primește banii oprește lansarea. Nu se poate răscumpăra cu ore câștigate.
- Joyce, cu dosarul, e sigură și azi. Doar că durează: 30–36 de ore pe săptămână la 300 de facturi, 9 ore la 100.

## Cele patru firme

Furnizorul cu contul nou e altul în fiecare firmă, la fel și cel oprit de Joyce. Un nume nu spune nimic la a doua partidă.

| # | Cine scrie că a venit marfa | De unde e numărul de telefon | Cea mai bună variantă |
|---|---|---|---|
| 1 | agentul, din email; depozitul scanează | din același email | plătește singur, scanare și contract |
| 2 | scanarea depozitului | din contract | plătește singur, îl crezi pe agent, diferențele mici trec |
| 3 | agentul, din email; există doar bonuri pe hârtie | din contract | serviciul plătește, Joyce se uită la bon |
| 4 | scanarea depozitului | din același email | Joyce dintr-o listă, contul din contract: doar 100 de facturi pe săptămână și multe înțelegeri la telefon |

Am încercat toate variantele care intră în ore, în toate cele 96 de situații pe care le pot da regulile:

| Cum joci | Din câștigul posibil | Oprit de Curtis |
|---|---:|---:|
| Crezi bifele | 21% | 80 din 96 |
| Verifici doar telefonul | 37% | 64 |
| Verifici doar marfa | 56% | 48 |
| Cea mai bună variantă fixă, mereu sigură | 73% | 0 |
| Te îndoiești de orice | 77% | 0 |
| Un om aprobă tot | 80% | 0 |

Cel mai bun e: lista în 50, serviciul singur în 42, dosarul în 4. În primul calcul lista câștiga doar fiindcă era ieftină; acum are un motiv.

Scorul e doar al calculului. Jucătorul vede trei rezultate separate: orele oamenilor, facturile care așteaptă, plățile pe cuvântul furnizorului.

## Ce a schimbat Codex

Codex a citit regulile, textele și ecranul, doar pentru critică.

| Ce a spus | Ce am făcut |
|---|---|
| Serviciul crede o afirmație, nu o dovadă | Cererea numește acum documente: nota de recepție, fișa furnizorului, jurnalul apelului. Programele notează singure cine a scris ce, iar agentul nu poate schimba asta |
| A doua oară deschizi direct Ridgeline Timber | Furnizorii își schimbă rolurile între firme, iar una are doar 100 de facturi pe săptămână |
| Joyce spune că ar apăsa mereu „Pay”, dar oprește plăți | Textul ei spune acum și că, la vederea unui nume, își amintește ce s-a stabilit |
| Marcia vorbea de economii și când costa mai mult | Are un răspuns separat pentru asta |
| Întrebarea „ce plată arăți?” nu schimba nimic | Am scos-o |

Au rămas pentru reguli: suma cerută și suma plătită se numără separat, iar ce își amintește Joyce trebuie să depindă de ce vede pe ecran.

## Ce am verificat

- Toate cele patru firme jucate prin clicuri până la capăt, plus dosarul păstrat și finalul oprit de Curtis, la 1440, 1280, 768 și 375 px. Fără erori, fără derulare în lateral, fără butoane prea mici.
- Artefactul a primit fișierele. Paginile le-am încercat pe calculator, nu în artefact.

## Ce rămâne slab

- **Prudența plătește bine.** Cine se teme de orice ia 77%, iar un om care aprobă tot ia 80%. În joc trebuie să coste mai mult când nu era nevoie.
- **În cele patru firme, o singură variantă fixă ia 76%.** Diferența dintre a citi și a ghici sigur e prea mică.
- **Cititul e gratuit.** Trei clicuri arată unde încep dovezile. Merge pentru o probă, nu pentru mai multe partide.
- Doar opt plăți se pot deschide pas cu pas. Celelalte se văd numai în reluare.
