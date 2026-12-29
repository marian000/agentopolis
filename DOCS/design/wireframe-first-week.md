# Wireframe: prima săptămână în oraș

- **Unde se vede:** artefactul comun [Agentopolis wireframes](https://claude.ai/artifact/TBBCVD3iqCWgs9ESmsMLwD), pagina „The first week”. E privat.
- **Stare:** wireframe plat care se poate juca, 29 decembrie 2026. Nu e construit în joc.
- **Planul:** [primul cartier jucabil](../plan/first-district.md), pasul D1a.

Toate cifrele sunt inventate pentru joc.

## Ecranele

| Ecranul | Ce faci |
|---|---|
| 1. Se aprinde o lumină | Pornești de la 0 $. Citești un bon al Norei, iei proba și verifici trei bonuri |
| 2. Masa se umple | Alegi ce bonuri te așteaptă de acum înainte: toate, doar cele nesigure sau niciunul |
| 3. Același bon, alături | Brutăria Rosei are același furnizor. Folosești cititorul Norei sau faci altul |
| 4. Coloana nouă | Joi, furnizorul schimbă bonul. Verificarea ta îl prinde sau îl scapă |
| 5. Vineri, 15:00 | Banii, orele și Frank, care deschide ușa |

Fiecare ecran duce mai departe până vineri. La viteza x1, săptămâna durează cam șapte minute, plus timpul de gândit. „Next event” sare la următorul lucru care se întâmplă.

## Regulile

- Un pas este de șase minute, o zi are șase ore. Ceasul se oprește la fiecare întrebare.
- Bonurile și orele livrărilor sunt scrise de mână. Ce scrie cititorul se calculează din bon și din versiune.
- **Versiunea 1** înmulțește primele două numere de pe rând, deci ia și 7 din „H7”. **Versiunea 2** ia primul număr de după nume. **Versiunea 3** caută coloana după titlu.
- Bonul nou are „Ordered” înainte de „Delivered”. Versiunea 2 greșește, sigură pe ea, doar unde au venit mai puține cutii decât s-au comandat. Restul ies bine din întâmplare.
- Greșeala rămasă la termen (Nora la prânz, Rosa la 14:00) aduce un telefon. Magazinul nu plătește săptămâna aceea, iar la a doua oară pleacă.
- Hotelul cere 16 ore și jumătate din timpul tău. Reparația le ia agenților două ore, iar camionul ajunge la Rosa la două ore după Nora.

## Ce iese din fiecare fel de a juca

Jucat cu roboți, cu hotelul acceptat:

| Cum joci | Bani vineri | Pe săptămână, de luni | Hotelul |
|---|---:|---:|---|
| Doar cele nesigure, mai deschizi trei plecate, o aperi pe Rosa | 391–405 $ | 150 $ | gata |
| La fel, dar nu te gândești la Rosa, cu cititorul comun | 380–386 $ | 150 $ | gata, un telefon |
| Verifici tot la Nora și doar cele nesigure la Rosa, pe care o aperi | 369 $ | 150 $ | gata, cu cititorul comun |
| Verifici tot, la amândouă | 237–260 $ | 90 $ | neterminat |
| Nu verifici nimic, câte un cititor pentru fiecare | 347–353 $ | 60 $ | gata, patru telefoane |

O singură săptămână nu poate arăta dacă jocul e echilibrat. Asta rămâne treaba motorului, la D1b.

## Ce a schimbat Codex

O rundă, doar pe idei, după ce a citit regulile și textele. Referințele au fost aceleași ca la plan.

| Observația | Acum |
|---|---|
| Greșeala cu H7 e explicată prea repede | Întâi ghicești ce două numere a înmulțit |
| Marți vin prea multe comenzi deodată | Lucrările obișnuite merg singure, iar prima alegere e clară: Rosa sau bonurile Norei |
| Hotărârea de joi se pierde, la x4 are șapte secunde | După ce afli de greșeală, timpul stă până apeși „Go on” |
| „Toate trei sunt bune” era fals: bonul pătat iese tot greșit | Textul spune că pe cel pătat trebuie să-l vadă cineva |
| Verificarea în plus apărea doar după un răspuns bun | Apare după orice răspuns |
| Oprești ambele cititoare și ești plătit degeaba | Bonurile scrise de mână se scad din plată, iar un cititor oprit nu mai aduce bani |
| Rosa aștepta uneori peste ora ei | Pleacă la 11:00 și revine a doua zi |
| Finalul era doar o listă de cifre | Frank arată un bon cu o notă de mână, pe care cititorul nu o vede |

## Ce nu știm încă

- **Întrebarea principală:** după vineri, vrei să vezi luni? Dacă nu, schimbăm săptămâna înainte să scriem motorul.
- Un om care greșește o verificare nu există aici: ce deschizi se îndreaptă mereu corect.
- „Deschide trei” ia bonuri la distanțe egale, nu la întâmplare.
- Cine a jucat capitolul 2 o știe deja pe Nora. Poate găsi luni prea ușoară.
