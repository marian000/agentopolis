# Wireframe și stil vizual

- **Artifact:** https://claude.ai/artifact/TBBCVD3iqCWgs9ESmsMLwD, pagina „The game and its levels”. Toate wireframe-urile stau acum în acest artifact, câte o pagină pentru fiecare.
- **Stare:** versiunea a doua, aprobată și construită pentru nivelurile 1 și 2 (23 decembrie 2026).

## Ce diferă în joc

- Nivelul 2 nu arată „client trust”. Nu exista nicio regulă în spatele lui.
- Panoul din dreapta ocupă toată înălțimea, ca harta și clădirile să încapă pe un laptop de 1280×720.
- Stelele: nivel trecut, misiune reală, plus una de curiozitate (nivelul 1: tai propriul text în tokeni; nivelul 2: îi pui clientului toate întrebările).
- Un cartier apare gri până când nivelul lui e trecut, cu „Closed: finish level N”.

## Ecranele

| Ecran | Ce face jucătorul | Ce învață |
|---|---|---|
| 1. The client | Îl întreabă pe Frank ce mesaje primește, ce vrea, cât plătește | Discovery |
| 2. Level 1: inside the LLM | Produce un răspuns token cu token, mută temperature, taie propriul text în tokeni | Token, predicție, temperature, halucinație |
| 3. Level 2: the city map | Adaugă modele, router și system prompt, pornește simularea | Calitate contra cost |
| 4. Trace one request | Urmărește o cerere pas cu pas și schimbă modelul | Tracing, probabilitate |
| 5. Level report | Vede stelele, comparația și misiunea reală | De ce a mers |
| 6. Level 3: the context window | Păstrează, rezumă sau scoate mesaje ca să încapă în 200 de tokeni | Context, uitare, informație inutilă |
| 7. Your city | Vede cele 6 cartiere | Progres |
| 8. AI Codex | Caută termeni | Vocabular |

A noua planșă este planul de lucru, în română.

## Stil

- Oraș izometric din forme simple, în culori pline. Fiecare loc are culoarea lui.
- Galben înseamnă cerere ușoară, roșu înseamnă cerere grea.
- Fonturi: Unbounded pentru titluri, Lexend pentru text.

| Loc | Culoare |
|---|---|
| Harta orașului | `#2B50F2` |
| Clientul | `#FFD02E` |
| Inside the LLM | `#CDB6FF` |
| Context window | `#FFA94D` |
| Trace | `#8FD3FF` |
| Raport | `#17A673` |
| Codex | `#FFE48A` |
| Text | `#12163A` |

## Reguli pentru text

- Engleză, cu termenul real ca nume și o explicație simplă dedesubt.
- O singură idee mare pe nivel.
- Indiciul spune ce problemă ai, nu soluția.
- Jocul spune mereu ce este simplificat.

## Ce ține jucătorul în joc

Reîncercare imediată, mesajul „So close!”, stele, cartiere noi, cartonașe de colecționat. Fără reclame, cufere sau pierderi dacă iei pauză, pentru că joacă și copii.

## Ce diferă de jocul final

- În wireframe clădirile au locuri fixe și drumurile sunt gata făcute. În etapa 2 le așază jucătorul.
- Tokenizerul și modelul din nivelul 1 sunt de jucărie, cu câteva cuvinte.
- Numai nivelul 2 se joacă pe hartă. Nivelurile 3–6 au câte un ecran cu alegeri, un test și un loc unde vezi de ce a mers sau nu. Clădirile lor apar în oraș după ce nivelul e trecut.
- Nivelul 3 are o fereastră de 250 de tokeni, nu 200, și trei întrebări la rând, ca să se vadă cum se umple.
- Nivelurile 4, 5 și 6 nu au planșă. Culorile lor: `#FFE48A`, `#BFE4FF`, `#FFC2B8`.
