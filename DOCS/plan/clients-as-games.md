# Ceilalți clienți, jucați ca Northline

> Stare: construit, 2 ianuarie 2027; autorul nu l-a jucat. Cererea autorului: „fă la fel și pentru ceilalți clienți”. Urmează după `northline-game.md`.

Regulile, orele, salvările și testele rămân. Se schimbă doar prezentarea pentru zece ecrane: construcția, pilotul, Brightwater, Redwood, Summit, Keystone, Westbridge, Bluebird, Harbor și Cedar. Cariera are deja orașul ei.

## 1. Ce e comun

Un singur cadru (`ui/game/Shell.tsx`), același ca la Northline:

- scena 3D pe tot ecranul, bara cu locul, momentul și timpul rămas, orele care se duc;
- munca, într-un panou în dreapta; pe telefon, sub scenă;
- jos, Ruth (unde vorbește ea), paginile ca butoane și „vezi locul”;
- un clic pe un loc deschide pagina care se lucrează acolo, un clic pe un om deschide pagina unde îl poți întreba. Fiecare loc are și buton, deci merge cu tastatura și fără WebGL.

## 2. Scenele

Fiecare e un plan în `map/site/`, din aceleași piese. Nu știe nimic despre firmă: arată la fel în toate începuturile.

| Client | Locul | Ce îl face recognoscibil | Locuri | Oameni pe care poți apăsa |
|---|---|---|---|---|
| Construcția | depozitul Northline | deja făcut | dispecerat, bancul tău, sala | Denise, Alan, Irene |
| Pilotul | depozitul Northline | „ziua fără tine” arată tot depozitul | dispecerat, bancul tău, sala | Denise |
| Brightwater | biroul din fața celor două blocuri | două blocuri la fel, fiecare cu intrarea lui, și duba | mesajele, dosarul, duba, sala | Peter, Luis |
| Redwood | tipografia | două mașini de tipar la fel, rulouri de hârtie | căsuța de e-mail, masa de desen, mașinile | Greg, Paula |
| Summit | biroul de daune | schema sistemului, desenată pe perete | sistemul, bancul tău, serverul | Karen, Doug |
| Keystone | depozitul de materiale | cărămizi, scânduri, stivuitor oprit | ecranul agentului, serviciul de plăți, depozitul, masa | Joyce |
| Westbridge | magazinul de mobilă | trei camere mobilate | relația cu clienții, cazurile noi | Owen |
| Bluebird | biroul de lângă pistă | avion parcat | poarta, biroul | Ray |
| Harbor | etajul de răspunsuri, la port | patru echipe cu birouri identice | cifrele, etajul | Dana |
| Cedar | dispeceratul de electricitate | stâlpi și o stație | ecranul lui Eric, aprobările vechi, ecranul nou | Janet |

## 3. Ce nu are voie

- Scena nu spune un fapt, nu marchează o cerere și nu se schimbă după decizii. Oamenii și camioanele sunt acolo fiindcă un astfel de loc le are.
- Harbor: nimeni de pe etaj nu are semn că lucrează cu sau fără asistent. Cedar: casele nu se sting. Keystone: nu apare niciun hoț. Summit: niciun post nu e mai mare ca altul. Bluebird: niciun călător nu rămâne pe drum în scenă.
- Ce e de comparat rămâne unul lângă altul: cele trei scoruri la Westbridge, călătorii și linia timpului la Bluebird, orarul la Harbor.
- Ruth nu apare la Redwood. La Brightwater vorbește doar întrebată.
- Cele trei rezultate de la final nu se adună, nici în imagine.

## 4. Pași

1. Cadrul comun și Northline mutat pe el, fără schimbare vizibilă.
2. Piesele comune și nouă planuri, cu un test pentru toate.
3. Ecranele, pe rând, și textele în română.
4. Verificare: 1440, 1280×720 în ambele limbi, 768, 375, fără WebGL, o partidă la fiecare.

## 5. Ce a schimbat Codex

Planul a trecut pe la Codex înainte de construcție. Observația de bază: fiecare client moștenește limbajul vizual, dar problema lui hotărăște ce stă pe ecran.

- **Paginile de comparat primesc lățime.** Panoul se întinde peste scenă la regula de la Brightwater, schița de la Redwood, versiunea de la Summit, regulile de la Keystone, răspunsurile de la Westbridge, seara de la Bluebird, orarul de la Harbor și ecranul de la Cedar. Stilurile se uită la lățimea panoului (`@container`), nu la a ferestrei.
- **Brightwater:** două blocuri separate, la fel de mari, fără nimic care să le lege. O legătură ar fi spus că actele unuia țin și la celălalt.
- **Redwood:** mașinile nu arată dacă mai au loc. Fără stive care cresc, fără oameni care așteaptă.
- **Summit:** fără șase posturi la rând. Părțile sistemului sunt programe, nu angajați, deci stau într-o schemă pe perete.
- **Keystone:** fără scanere, avize semnate sau livrări care sosesc.
- **Bluebird:** avionul stă. Un avion care pleacă ar fi părut un termen-limită.
- **Harbor:** toate birourile la fel, toate ocupate.
- **Cedar:** nicio casă în scenă, nici luminată, nici stinsă.
- **Fără** panou universal de dovezi, plimbări obligatorii cu camera și oameni pe care apeși degeaba.
- **Ordinea:** Bluebird și Cedar primele, fiindcă sunt cele mai grele pentru cadru.

## 6. Ce am verificat

`map/site/sites.test.ts` ține toate scenele: locurile nu se suprapun, se văd de la prima privire pe ecran lat și îngust, nimeni nu trece printr-un birou și numărul de oameni nu se schimbă niciodată. Un verificator a jucat fiecare client prin apăsări la întâmplare, în ambele limbi, la mai multe mărimi de ecran, și a căutat texte ieșite din cadru, butoane prea mici și erori. Nu s-a măsurat viteza pe un telefon adevărat.
