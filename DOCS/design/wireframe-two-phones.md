# Wireframe: sună amândouă telefoanele

- **Unde se vede:** artefactul comun [Agentopolis wireframes](https://claude.ai/artifact/TBBCVD3iqCWgs9ESmsMLwD), pagina „Both phones ring”. E privat.
- **Stare:** wireframe care se poate juca, 28 decembrie 2026. În joc sunt doar regulile și testele, fără ecran.
- **Planul:** [versiunea 7](../plan/two-phones.md), cu regulile și prețurile.

Toate cifrele sunt inventate pentru joc.

## Ecranele

| Ecranul | Ce faci |
|---|---|
| 1. Vineri, 13:00 | Sună trei oameni. Deschizi cele cinci hârtii: un oaspete, hotelul, Frank, Nora, scrisoarea. Apoi alegi prima lucrare |
| 2. Un model mai rapid, iar oaspetele tot așteaptă | Urmărești un email și întrebi „ce era dacă mergea așa de la 12:35?” |
| 3. Luni | Vezi cât a costat vinerea și alegi ce rămâne |
| 4. Vinerea fără tine | Cele două vineri alături, banii și întrebarea de la final |

Fiecare ecran are în spate același joc, deci oricare se poate juca până la capăt. „Another Friday” trece la următoarea din cele 24.

Desenul e simplu, fără 3D. Se verifică dacă dovezile ajută la alegere, nu cum arată cartierul.

## Se merită să te uiți?

Asta era întrebarea cea mai importantă din plan. La început, cartonașele arătau din prima ora camionului, câte prețuri dă Frank și unde stau oaspeții. Nu mai aveai de ce să deschizi ceva. Acum le afli doar din hârtii.

| Cititorul | Cel mai bun plan făcut fără să te uiți pierde, în medie | Cel mai rău |
|---|---:|---:|
| Comun | 64 $ | 118 $ |
| Câte unul la fiecare | 84 $ | 148 $ |

Compararea e cu cel mai bun plan al celui care știe tot. Lungimea cozii se vede mereu, deci cine joacă de mai multe ori o poate recunoaște. Am păstrat-o așa: și asta se învață.

## Ce a schimbat Codex

A citit planul, regulile, textele și ecranele, doar pentru idei.

| Observația | Acum |
|---|---|
| Reluarea arăta 13:10 în loc de 13:11, deci 15 secunde păreau un minut | Un tabel cu durate: modelul 60 s față de 45 s, recepția 48 de minute față de 48 |
| „Sfârșitul e același” se spunea înainte să existe un sfârșit | Se compară doar ce s-a întâmplat până la ora de acum |
| Un singur oaspete explică, dar nu dovedește | Sub el stau toți oaspeții: câți au primit răspuns, câți au plecat |
| Primul email mergea deja din *prompt cache* | Primul îl umple, abia următorii câștigă |
| Emailul de la 13:00 era numărat de două ori | Intră doar în jumătatea de oră care începe atunci |
| Oaspeții plecau după 50 de minute, dar unii primeau răspuns mai târziu | Textul spune regula: pleacă cine e încă la coadă după 50 de minute |
| „Le spui când primesc răspuns” îi făcea să aștepte cinci ore fără motiv | Mesajul promite: „You will hear from us today” |
| „It stays” și „Put the fixed text first” erau neclare | „Works next Friday too” și „Reuse what the model reads each time” |
| Reparația mergea și cu fișierul nou, fără explicație | Scrie că a căutat coloana după nume și a găsit-o |

Sfatul lui pentru construire: niciun necaz și nicio lucrare în plus.

## Ce am verificat

- 2.400 de partide la întâmplare prin butoane, în toate cele 24 de vineri: niciun blocaj, niciun text stricat, nicio oră din viitor pe ecran. Sumele sunt cele din reguli.
- Primul client de ajutat rămâne Nora în 10 vineri, hotelul în 7, Frank în 7, cu 22 de planuri câștigătoare.
- Cele patru ecrane încap la 1440×900. Nu am verificat 1280×720 și nici româna: textele sunt doar în engleză.
