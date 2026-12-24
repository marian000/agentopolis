# Wireframe: firma ta

- **Artifact:** https://claude.ai/artifact/TBBCVD3iqCWgs9ESmsMLwD, pagina „Your firm”
- **Stare:** aprobat pe 23 decembrie 2026. Nimic construit în joc.
- **Pentru:** [planul părții de business](../plan/business.md), etapa 9

Se poate juca. Din „Month 1” mergi până la raport cu hotărârile tale. Celelalte planșe pornesc dintr-o situație aleasă, ca să vezi direct luna respectivă.

## Planșele

| Planșă | Situația de pornire | Ce învață |
|---|---|---|
| Month 1 | Niciun client semnat, 100 de credite | Riscul prețului fix, orele ca limită |
| Month 2 | Toți trei semnați, nimic îmbunătățit | Nora plătește 350 și costă 500 |
| Month 3 | Toți trei, ore insuficiente | Schimbarea modelului, cu teste și fără |
| Report | Toți trei, un client pierdut | Marja pe client |

## Cum e făcut ecranul

- Harta arată banii. Modelul stă pe deal, clienții lângă drum. Un camion înseamnă cam 70 de credite plătite modelului.
- Eticheta fiecărui client spune „brings 80” sau „loses 150”. Steagul roșu apare la pierdere, deci culoarea nu e singurul semn.
- Stânga sus: ce se întâmplă și ce urmează. Dreapta sus: avertismentul sau rezultatul. Dreapta jos: cum citești harta.
- Banda de jos are un cartonaș pentru fiecare client, orele rămase și banii așteptați „if nothing breaks”.
- După ce rulezi luna, banda devine factura. Echipa se scade doar din coloana firmei.
- Avertismentele numesc problema, nu soluția.

## Verificat

- Banii și orele din wireframe se potrivesc cu simularea la toate cele 9.376 de planuri.
- 10.720 de stări ale ecranului, fără texte sau numere lipsă.
- Trei luni jucate prin clicuri până la raport, apoi repornire.
- Cele patru planșe, desenate la 1440×900 și 1280×720. Verificarea s-a făcut pe fișierele locale, nu pe pagina artifactului.

## De rezolvat la construire

- La 1280×720, în luna 3, etichetele desenate pe hartă ajung sub 13 pixeli. În joc sunt butoane HTML, cu mărime fixă.
- Camioanele stau pe loc. În joc circulă, iar plata clientului scade pe măsură ce pleacă.
- Apăsarea pe un client de pe hartă nu face nimic încă.
