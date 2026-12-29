# Wireframe: pilotul la Northline

- **Data:** 30 decembrie 2026
- **Stare:** wireframe jucabil, în engleză. Așteaptă să fie jucat de autor.
- **Unde e:** [artefactul cu toate wireframe-urile](https://claude.ai/artifact/TBBCVD3iqCWgs9ESmsMLwD), pagina „Northline: the pilot”. E privat.
- **Planul:** [pilotul](../plan/fde-pilot.md), pasul F3a.

Toate datele sunt inventate. Regulile de aici sunt ale wireframe-ului, nu ale jocului.

## Ce se joacă

Raportul spune 31 de ore economisite. Cauți cine plătește pentru ele, schimbi felul de lucru, lași Northline singur o zi și pleci. Ai 28 de ore.

| Ecran | Ce faci |
|---|---|
| 1. Raportul e verde | Mark vrea și tura de seară pe program, pentru tot |
| 2. Unsprezece minute pe care nu le numără nimeni | Urmărești un transport: ce a propus programul, ce a făcut un om, ce s-a întâmplat, cine a plătit |
| 3. Tura de seară ocolește programul | Faci aceeași cerere în două feluri, apoi numeri câte sunt așa |
| 4. Ce vor face altfel? | Cinci schimbări, fiecare cu munca ei săptămânală, și trei feluri de a trata tura de seară |
| 5. O zi fără tine | Trei întâmplări. Privești sau intervii |
| 6. La patru săptămâni după plecare | Orele adevărate, cine le plătește, o săptămână obișnuită și una de vârf |

Fiecare ecran pornește dintr-un moment al aceleiași partide și se joacă mai departe. „Another Northline” păstrează raportul, dar schimbă cine plătește pentru el.

## Reguli

- Un caz urmărit costă o oră, o numărătoare o oră, ziua de probă două. Poți număra numai după ce ai văzut un caz.
- După plecare, Denise are 2 ore pe săptămână pentru corecturi. Gail, dacă e de serviciu, are 5, și le consumă și întrebările, și corecturile, și serile.
- **Hârtia** arată o săptămână fără tine, dar ia drept bun tot ce n-ai numărat. Presupune și că oamenii au timp, până când o zi de probă cu același fel de lucru arată altceva.
- Ziua de probă folosește aceleași minute ca săptămâna. Gail poate rezolva dimineața și să nu mai aibă timp seara.
- Dacă intervii, nu afli ce ar fi făcut ei.
- „Cererile neobișnuite rămân la oameni” ia cu ele și cam un sfert din cele obișnuite.

Cele patru situații din spatele aceluiași raport:

| Situația | Corecturi pe săptămână | Seara e mai greu cu programul | Depozitele sună | Cel mai bun plan după ce ai cercetat tot |
|---|---:|---:|---:|---|
| 1 | 72 | 140 din 200 | 12 | tabla depozitelor în program |
| 2 | 8 | 16 din 200 | 100 | lista pentru depozite, Gail, toată seara |
| 3 | 48 | 16 din 200 | 12 | cererile neobișnuite la oameni, răspunsurile scrise, o seară cu tura |
| 4 | 48 | 140 din 200 | 100 | tabla depozitelor în program |

## Ce iese din fiecare fel de a juca

Ore adevărate pe săptămână, calculate prin aceleași reguli:

| Cum joci | 1 | 2 | 3 | 4 |
|---|---:|---:|---:|---:|
| Nu schimbi nimic | −5,9 | 11,6 | −5,0 | −5,7 |
| Ce cere Mark: toată seara, pentru tot | −33,8 | 12,8 | −18,0 | −29,5 |
| Pui doar un om de serviciu | −1,0 | 13,3 | 4,0 | −1,9 |
| Cel mai bun plan fix, fără cercetare | 16,4 | 15,4 | 23,5 | 8,3 |
| Cel mai bun plan după toată cercetarea | 18,5 | 29,2 | 23,5 | 13,9 |

Ultimul rând are numai 19 ore pentru schimbări, fiindcă cercetarea completă costă 9. Cu mai puțină cercetare, bine aleasă, se poate și mai mult: 21,0, 31,4, 23,5 și 18,2 sunt cele mai bune planuri cu toate cele 28 de ore.

## Ce a schimbat Codex

A citit regulile și textele, fără să scrie cod. Am corectat:

- Gail rezolva toate serile, oricât de puțin timp îi rămânea;
- ziua de probă nu ținea cont de timpul nimănui și putea să arate bine când săptămâna mergea prost;
- textele schimbărilor spuneau ce problemă dispare. Acum spun ce este schimbarea;
- un plan orb, cu tabla, lista și răspunsurile scrise, câștiga aproape peste tot. Am schimbat costurile;
- întrebările creșteau de două ori când creștea munca;
- o livrare greșită costa la fel, fie altă ușă, fie alt camion;
- Denise vorbea despre o marți pe care nimeni n-o jucase.

Din poze am mai găsit una: după ce numărai tot, hârtia arăta exact rezultatul final, deci ziua de probă nu mai spunea nimic. Acum presupune că oamenii au timp.

## Ce am verificat

Jucat prin clicuri la 1280, 768 și 375 px, fără erori și fără derulare laterală. Au fost jucate toate cele patru situații, cu cercetare, și una fără. Verificarea s-a făcut cu o copie locală a programului care desenează pagina, nu în artefact.

## Ce rămâne slab

- În situația 3, planul orb iese la fel de bine ca unul cercetat.
- În situațiile 1 și 4, după toată cercetarea, răspunsul e același: tabla. Diferența apare numai dacă alegi ce să nu cercetezi.
- După o zi de probă făcută cu felul de lucru final, hârtia arată din nou rezultatul exact. Rămâne necunoscută doar săptămâna de vârf.
- Cele trei întâmplări din ziua de probă sunt mereu aceleași. La a doua partidă le știi.
- „Verificarea făcută de două ori” și „depozitele fac singure schimbarea” din plan nu sunt aici.
- Recomandarea nu are încă „restrânge” și „oprește”.
