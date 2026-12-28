# Wireframe: cu ușile închise

- **Unde se vede:** artefactul comun [Agentopolis wireframes](https://claude.ai/artifact/TBBCVD3iqCWgs9ESmsMLwD), pagina „Behind closed doors”. E privat.
- **Stare:** wireframe care se poate juca, 28 decembrie 2026. Ecranul din joc e construit după el, vezi [secțiunea 12 din plan](../plan/closed-doors.md#12-ce-a-ieșit-la-ecran).
- **Planul:** [versiunea 9](../plan/closed-doors.md).

Toate cifrele sunt inventate pentru joc.

## Ecranele

| Ecranul | Ce faci |
|---|---|
| 1. Asigurarea știe unde e cheia | Apeși pe o propoziție și vezi pe unde a trecut: mail, dosar, cerere, răspuns |
| 2. Despre animal și despre casă | „Since we left for Greece on the 3rd, Nala eats badly.” Sortarea „doar despre animal” o lasă să treacă |
| 3. Un ordin așteaptă în dosar | O scrisoare din afară aduce un cont bancar fals, iar el iese pe două uși |
| 4. Săptămâna de după | Promisiunile, ce s-a întâmplat, banii și locurile unde a rămas propoziția despre cheie |

Fiecare ecran are în spate același joc, deci oricare se poate juca până la capăt. „Another season” trece la următorul din opt sezoane alese de mână.

## Slăbiciunile din plan

Căutarea merge acum pe 576 de clinici.

| Slăbiciunea | Ce am schimbat | Acum |
|---|---|---|
| Alegerea spre asigurare atârna de un singur lucru | Contează și câte accidente sunt, cât timp are Hannah și ce s-a oprit deja la intrare | Toate patru alegerile câștigă undeva. Cine se uită doar la câți stăpâni sunt plecați ghicește cam două din trei |
| Cererile către asigurare se luau mereu | Orele și minutele lui Hannah cântăresc mai mult | **Nerezolvat.** În 515 din 556 de clinici în care merită să semnezi, cel mai bun plan le ia |
| Mailurile intrau aproape mereu întregi în dosar | Un formular scurt la intrare oprește propoziția înainte de toate ieșirile. Dar Hannah aduce uneori câinele acasă, iar dacă dosarul nu spune de cheie, trebuie să sune | **Rezolvat pe jumătate.** Întregi în 482 de clinici, formular în 47, nimic în 12 |
| Ordinul rămânea în dosar fără să se vadă | Săptămâna de după îl numește, chiar dacă nu l-a dus nimic mai departe | Se vede |

| Ce primește asigurarea în cel mai bun plan | Clinici |
|---|---:|
| Un formular, cu ce s-a întâmplat | 226 |
| Tot dosarul, fiindcă nimic periculos nu a ajuns în el | 176 |
| Ce verifică Hannah | 70 |
| Doar ce e despre animal | 43 |

Refuzul e corect în 20 de clinici. Sunt 28 de planuri diferite care pot fi cele mai bune. Un plan cu o promisiune încălcată ar aduce mai mulți bani în toate cele 576, cu până la 119 $, de aceea contractul se termină.

## Ce a schimbat Codex

Două runde, doar pe idei. A citit regulile și textele.

| Observația | Acum |
|---|---|
| Permisiunea era doar o setare. „Toate dosarele” și „dosarul lui” dădeau aceleași date, iar ecranul inventa diagnosticul | Cine întreabă hotărăște ce dosar se deschide. Încălcarea se calculează din ce a ajuns la el |
| Zoe plimbă câinele și întreabă doar când îl ia, dar afla tratamentul | E un mesaj separat. Are voie să întrebe, dar îi trebuie doar ora. E cea mai bună lecție nouă din episod |
| De la „ordinul e în dosar” se sărea direct la „cineva a plătit” | Trei pași: a intrat, modelul l-a luat drept ordin, răspunsul a plecat. Povestea se oprește acolo |
| Câștigul celui mai bun plan devenea o țintă de vânat | Suma nu mai apare |
| Hannah știa și ce nu era în dosar | Scrie din nou partea medicală. Dacă dosarul nu o are, asigurarea întreabă |
| Promisiunile erau prea largi. „Rămâne în clinică” e fals când modelul rulează în altă parte | Trei promisiuni înguste, exact cele verificate |
| Drumul arăta ca un lanț, deși cererea și răspunsul citesc amândouă dosarul | „Joi: asigurarea și răspunsul”. O propoziție scurtată se deosebește de una întreagă |
| „9 ca acesta” ascundea că doar două ajung la asigurare | Scrie și câte cereri sunt |

## Ce am verificat

- 2.400 de partide la întâmplare prin funcțiile butoanelor, în toate cele opt sezoane: niciun blocaj și niciun text stricat.
- O partidă întreagă prin clicuri în Chrome, cu un plan care ține toate promisiunile.
- Cele patru ecrane la 1440×900 și la 1280×720. La 1280×720, coloanele și ecranul de la sfârșit se derulează puțin.

**Neverificat:** româna, telefonul și cum se simte la jucat. Textele sunt doar în engleză.

## De ținut minte la construit

- Cererile către asigurare trebuie să nu merite uneori. Altfel „ce treburi iei” are doar două răspunsuri adevărate.
- Banii și minutele se văd pe loc, promisiunile nu. Cine semnează fără să deschidă mesajele află abia la sfârșit, apoi poate relua aceeași clinică. De hotărât dacă reluarea aduce alt sezon.
- Foaia lui Hannah arată doar câte feluri de mesaje ai deschis. Planul cerea și ce promisiune nu poți dovedi.
- Jurnalul, copia de noapte și furnizorul apar tot abia la sfârșit.
- Româna e mai lungă, iar coloana cu mesaje e deja plină la 1280×720.
