# Wireframe: Northline Freight, simulatorul FDE

- **Unde se vede:** artefactul comun [Agentopolis wireframes](https://claude.ai/artifact/TBBCVD3iqCWgs9ESmsMLwD), pagina „Northline Freight”. E privat.
- **Stare:** wireframe care se poate juca, 29 decembrie 2026. Jocul e construit după el, la `#/northline`. Regulile s-au schimbat față de wireframe: cifrele bune sunt în [plan](../plan/fde-simulator.md#17-ce-a-ieșit-din-reguli).
- **Planul:** [simulatorul FDE](../plan/fde-simulator.md), pasul F0.

Toate firmele, modelele și cifrele sunt inventate. Textul e în engleză.

## Ecranele

| Ecranul | Ce faci |
|---|---|
| 1. Luni: mâine ai întâlnire | Reiei o cerere adevărată, răspunzi altor doi clienți, alegi două dovezi din trei, compui promisiunea și spui ce te aștepți |
| 2. O cerere, de aproape | Compari răspunsul firmei cu ce s-a întâmplat, întrebi un om, contești răspunsul vechi |
| 3. Patru candidați | Alegi setul de test, rulezi modelele și regulile, deschizi locurile în care nu sunt de acord |
| 4. Demonstrația | Candidatul tău răspunde în fața lui Ellen și a lui Denise |
| 5. Ce îi spui lui Ellen | Alegi ce construiești, modelul, ce înseamnă „livrat” și două dovezi |
| 6. După zece săptămâni | Orele, urmările, ce te așteptai față de ce a ieșit, dosarul de copiat |

Fiecare ecran are în spate același joc, deci oricare se poate juca până la capăt. „Another Northline” schimbă cauza ascunsă și calendarul. Sunt două variante din cele patru cauze din plan.

## Regulile

- Ai 48 de ore până la demonstrație și încă 6 după ea. Orele date celorlalți clienți se scad de aici.
- O cerere studiată sau o întrebare costă o oră. Un test, o dovadă cerută mai târziu, numărarea unei săptămâni întregi, cele cincizeci de cereri nevăzute sau o promisiune schimbată costă trei. Fiecare om răspunde la cel mult patru întrebări.
- Scorul unui test se calculează din răspunsul modelului și din eticheta cazului. Etichetele pornesc ca răspunsurile vechi ale firmei, deci patru dintre ele sunt greșite.
- Regulile pentru „livrat” apar abia după ce ai văzut o nepotrivire. Un răspuns vechi se poate contesta doar dacă ceva de pe ecran îl contrazice.
- 24 de cereri sunt alese de biroul lui Ellen și au mai multe cazuri greșite decât o săptămână obișnuită. Proporția adevărată, 60 din 600, se află numărând.

Orele din [plan](../plan/fde-simulator.md#trei-rezultate-bune-diferite) (25, 30 și 35) sunt fără greșelile modelului. Cu ele, schițele salvează 26,7 ore și varianta combinată 31,7, cu Atlas. Lăsat să răspundă singur la 70%, AI-ul cere 290 de ore fără reparație și 310 cu ea, deci nu încape cinstit în 300.

## Ce iese din fiecare fel de a juca

Jucat cu roboți, prin aceleași reguli:

| Cum joci | Prima variantă | A doua variantă |
|---|---:|---:|
| Urmezi dovezile, apoi alegi ce încape în calendar | 31,7 h | 26,7 h |
| Doar reguli, cu reparația bună | 25,0 h | 25,0 h |
| Amândouă, fără să întrebi când se aprobă schimbarea | 31,7 h | 25,0 h, schițele nu ajung în lucru |
| Alegi un model bun fără să deschizi vreo cerere | 19,2 h, 50 de răspunsuri false | 19,2 h, 50 de răspunsuri false |
| Ghicești cauza | 19,2 h | 12,5 h |
| Îi dai lui Ellen cei 70% ceruți | 16,5 h, 84 de răspunsuri greșite | 16,5 h |

## Ce am verificat

Jucat prin clicuri până la capăt la 1280, 700 și 375 px, în ambele variante, fără erori și fără derulare laterală. Verificarea s-a făcut cu o copie locală a programului care desenează pagina.

## Ce rămâne slab

- **Cine deschide toate cererile ajunge la fel de bine ca cine urmează dovezile.** Orele îi taie doar ultimele teste. E aproape de primul semn de oprire din plan și trebuie rezolvat în F1.
- Alegerea dintre Atlas și Forge schimbă rezultatul cu mai puțin de o oră. E intenționat, dar poate părea că nu contează.
- „Stop după analiză” e notat după dovezi, nu după vreun motiv bun de oprire. În cele două variante nu există încă un caz în care oprirea e cea mai bună.
- Doar autorul poate spune dacă cercetatul captivează. Roboții nu se plictisesc.
