# Wireframe: o construiești de două ori?

- **Unde se vede:** artefactul comun [Agentopolis wireframes](https://claude.ai/artifact/TBBCVD3iqCWgs9ESmsMLwD), pagina „Build it twice?”. E privat.
- **Stare:** wireframe care se poate juca, 28 decembrie 2026. Construit și în joc, în aceeași zi.
- **Planul:** [versiunea 6](../plan/shared-piece.md).

Toate cifrele sunt inventate pentru joc.

## Ecranele

| Ecranul | Ce faci |
|---|---|
| 1. Desfaci cititorul | Agentul l-a împachetat pentru Frank. Verifici cutia: avizele Norei, parola ei, dreptul de a scrie în stoc. Apoi alegi: un cititor pentru amândoi sau o copie |
| 2. Săptămâna 2 | Nora cere cutii numărate la bucată. Încerci schimbarea pe avizele fiecăruia și hotărăști cine o primește |
| 3. Săptămâna 3 | Repararea de care are nevoie Frank vine la pachet cu ce ai ținut departe de el |
| 4. După șase săptămâni | Avizele de la final, ce s-a întâmplat în fiecare săptămână și banii |

Fiecare ecran are în spate același joc, deci oricare se poate juca până la capăt. „Play with other suppliers” trece la următorul sezon.

## Regulile

24 de ore pentru patru schimbări. O oră rămasă aduce 7 $. Fiecare client plătește 25 $ pe săptămână, șase săptămâni. Ultima schimbare trebuie să țină trei săptămâni, iar ecranul o spune înainte.

| Mișcarea | Costă |
|---|---:|
| Un cititor pentru amândoi, la început | 3 h |
| O copie pentru Frank, la început | 1 h |
| O regulă, aceeași la toți | 3 h |
| O setare pentru fiecare client | 5 h |
| O regulă veche devine setare | 2 h |
| Orice setare veche, testată din nou la o versiune nouă | 1 h |
| Doar repararea, fără restul versiunii | încă 3 h de fiecare schimbare |
| În copii separate: o schimbare la un client | 3 h |
| În copii separate: scoți o regulă de la un client | 1 h |

| Ce se poate strica | Pierdere |
|---|---:|
| O linie greșită pe care clientul o vede și o scrie de mână | 7 $ |
| O linie greșită care ajunge în stoc și se află târziu | 13 $ |
| Avizele Norei sau parola ei ajung la Frank | 40 $ fiecare |
| Cititorul scrie singur la Frank, iar un aviz e pătat | 30 $ |
| Frank aprobă el fiecare aviz | 3 $ pe săptămână |

## Cifrele

Sunt calculate din avize, nu scrise de mână. Am încercat toate planurile. Aici cititorul de la Frank doar propune și nimic de-al Norei nu ajunge la el.

| Obiceiul | Același angrosist | Meserii diferite | Diferența târzie |
|---|---:|---:|---:|
| **Cel mai bun plan** | **324 $** | **338 $** | **345 $** |
| Ții diferența departe, repari când doare | **324 $** | 249 $ | **345 $** |
| Copie de la început | 296 $ | **338 $** | 317 $ |
| Copie la prima diferență | 303 $ | 324 $ | **345 $** |
| Setare la orice diferență | 317 $ | 219 $, fără ore în ultima săptămână | 324 $ |
| Mereu la amândoi | 275 $ | 75 $ | 289 $ |
| Setare din orice | 219 $ | 219 $ | 261 $ |

- Niciun obicei nu câștigă peste tot. „Setare din orice” rămâne mereu fără ore.
- Dacă lași cititorul să scrie singur la Frank, cel mai bun plan aduce cu 12 $ mai puțin în fiecare sezon.
- În primul sezon, setarea făcută din prima e doar cu 7 $ sub cel mai bun plan. Rămâne așa: o oră plătită devreme ca să scapi de o lansare grea e o alegere cinstită.

## Ce a schimbat Codex

A citit regulile, textele și ecranele, doar pentru idei.

| Observația | Acum |
|---|---|
| Avizul pătat era o pedeapsă din senin | E un aviz care se vede din primul ecran, cu ce a citit cititorul și ce era corect |
| „Dai parola Norei la Frank?” era o întrebare de test | Agentul a pus-o deja în cutie. O găsești tu la verificare |
| Ultima săptămână ținea pe ascuns cât trei | Scrie „weeks 4 to 6”, pe ecran și pe buton |
| Frank cu o reparare în plus arăta tot „v2” | Arată „v2 + Comes later” |
| Setarea costa o oră fără motiv | „So we test every setting again before each later version” |
| Prea multe linii neschimbate | După o încercare se văd doar câmpurile schimbate. Restul sunt numărate într-un rând |
| Calculul nu încerca și scoaterea unei reguli | O încearcă. Cele mai bune planuri au rămas aceleași |

Sfatul lui pentru construire: niciun concept în plus.

## Ce am verificat

- 9.000 de partide la întâmplare prin butoane, câte 3.000 pe sezon: niciun blocaj și niciun text stricat.
- Cele mai bune trei planuri, jucate prin butoane, dau aceleași sume ca regulile.
- Cele patru ecrane încap la 1440×900.

## Ce a ieșit în joc

Regulile și cifrele sunt cele de mai sus. Testele încearcă toate planurile, iar sumele au ieșit la fel. Diferă ecranul:

- La fiecare client se văd liniile greșite, cele schimbate de încercare și cele despre schimbarea săptămânii. Restul stau în spatele unui rând, „Încă 4 linii corecte”.
- În copii separate, alegerile spun la cine ajunge schimbarea: Nu, Nora, Frank sau Amândoi.
- Aprobările lui Frank apar cu suma lor în fiecare săptămână. Altfel, o săptămână fără greșeli costa 3 $ fără explicație.
- Pe aviz, prețurile și bucățile rămân scrise la fel în română, fiindcă virgula face parte din problemă.
- La 1280×720 încap toate săptămânile, în ambele limbi, și când totul e greșit. Rezultatul de la final se derulează. La 375 px nimic nu iese pe lateral.

Indiciile vorbesc despre trei idei greșite: o versiune care strică ce mergea la celălalt, câte o setare pentru orice și o cerere lăsată nerezolvată. Testele arată că niciuna nu apare în cel mai bun plan din vreun sezon.
