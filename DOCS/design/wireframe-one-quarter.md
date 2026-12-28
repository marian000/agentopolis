# Wireframe: un trimestru

- **Unde se vede:** artefactul comun [Agentopolis wireframes](https://claude.ai/artifact/TBBCVD3iqCWgs9ESmsMLwD), pagina „One quarter”. E privat.
- **Stare:** wireframe care se poate juca, 28 decembrie 2026. Ecranul e construit în joc, cu schimbările din [plan](../plan/one-quarter.md#10-ecranul-construit).
- **Planul:** [versiunea 10](../plan/one-quarter.md).

Toate cifrele sunt inventate pentru joc.

## Ecranele

| Ecranul | Ce faci |
|---|---|
| 1. Șase magazine și un cititor | Vezi bonul Norei și ce scrie cititorul, apoi îl pornești pe bonurile celorlalte magazine |
| 2. Regula care a salvat-o pe Nora | Walt numără cutii închise. În magazin sunt 4 cutii, iar cititorul scrie 800 |
| 3. Săptămâna 8: încă optsprezece | Alegi din nou: ce construiești, ce magazine pornesc, dacă vine Sam |
| 4. Unde s-au dus orele | Calendarul de 390 de ore, câte ore sunt deja date și două oferte de semnat |

Fiecare ecran are în spate același joc, deci oricare se poate juca până la capăt. „Another quarter” trece la următorul din șase trimestre alese de mână. Primele două încep la fel și se despart în săptămâna 8.

## Regulile

Fiecare bon trece acum prin cititor. Verdictul vine din comparația dintre ce scrie el și ce e în magazin. Fără numărul de bucăți din cutie, răspunsul e „nu știu”.

| Cifra | În plan | Acum |
|---|---:|---:|
| Setarea „cum numără magazinul ăsta” | 22 h | 30 h |
| Plata pe săptămână, de la un magazin | 28 $ | 24 $ |
| O oră de lucrări mărunte | 14 $ | 16 $ |

O întrebare rămasă deschisă din săptămâna trecută rupe contractul. La fel, după iunie, dacă ai nevoie de peste 30 de ore pe săptămână.

## Slăbiciunile din plan

Măsurat pe 72 de începuturi, cu trei urmări fiecare. „Cel mai bun în” numără și egalitățile.

| Obiceiul | Cel mai bun în | Pierde în medie | În plan |
|---|---:|---:|---:|
| Nu construiești nicio unealtă | 24 din 72 | 27% | 0, 42% |
| Construiești tot | 0 | 63% | 0, 54% |
| Doar magazinele ca Nora | 0 | 46% | 0, 59% |
| Setarea din prima | 28 | 12% | 22, 13% |
| Fără tabel | 29 | 15% | 7, 14% |
| Fără Sam | **48** | 4% | 44, 6% |
| Fără teste | **47** | 3% | nemăsurat |
| Iei toate magazinele | 30 | 19% | 41, 17% |
| Aștepți săptămâna 8, apoi construiești | 35 | 8% | 44, 4% |

- **Așteptarea nu mai e sigură.** Pierde de două ori mai mult decât înainte.
- **„Iei toate magazinele” câștigă în mai puțin de jumătate.**
- **Nerezolvat: Sam și testele.** Cine nu le folosește niciodată e printre cei mai buni în două trimestre din trei.
- **Din cauza întrebărilor, o treime din începuturi cer refuz.** La șase întrebări pe săptămână, un magazin mănâncă mai mult decât plătește. De aici vin și cele 24 de la „nicio unealtă”. E o lecție bună o dată, nu de 24 de ori.

Cele șase trimestre din wireframe au șase planuri bune diferite, când știi ce urmează. În al cincilea, planul bun e să refuzi magazinele.

## Ce a schimbat Codex

Două runde, doar pe idei. A citit regulile, textele și planul. Referințele au fost aceleași ca la plan.

| Observația | Acum |
|---|---|
| Trimestrul următor aducea bani și când ar fi cerut 34 de ore din 30 | Contractul se rupe, iar ecranul spune de câte ore ai nevoie |
| Restanțele se comparau cu munca din săptămâna curentă, deci Sam putea strica un contract fiindcă ajuta | Fiecare întrebare are vechime, iar cele vechi primesc răspuns întâi |
| Lipsea începutul: ce face cititorul la Nora | Primul lucru de pe ecran e bonul ei. Uneltele și calendarul apar după ce s-au aprins vitrinele |
| Se putea termina fără să deschizi un bon | Un fel de magazine pornește doar după ce i-ai deschis bonul |
| „Umple raftul de 200 de ori” era fals. Marfa e aceeași, greșeala e în unitate | În magazin 4 cutii, în calculator 800. Vine un client după 12 cutii, iar calculatorul spune că ajung |
| Verdictul rămânea roșu orice construiai | Bonul trece din nou prin cititor după fiecare alegere |
| Banii de după iunie se vedeau în timp ce alegeai | Se văd doar orele. Comparația cu planul cel mai bun a ieșit de tot |
| Ofertele erau decor | Semnezi una, întreagă sau mai mică, iar săptămânile de după se calculează, cu pornirea magazinelor cu tot |
| Clinicile nu aveau nicio dovadă | Scoase din wireframe |

## Ce am verificat

- 1.000 de partide la întâmplare prin funcțiile butoanelor, din toate cele patru ecrane: niciun blocaj, niciun text stricat, fiecare săptămână are exact 30 de ore, iar viitorul nu schimbă săptămânile 1–7.
- O partidă prin clicuri în Chrome, la trei mărimi: 1440×900, 1280×720 și 390 px lățime.
- La 1280×720, ecranele 2 și 3 se derulează puțin. La 390 px, paginile sunt lungi, dar nimic nu iese în lateral.

**Neverificat:** româna, un telefon adevărat și cum se simte la jucat. Textele sunt doar în engleză.

## De ținut minte la construit

- Sam și testele trebuie să conteze mai des.
- „AI privat” rămâne pe dinafară până are o dovadă în trimestru.
- Lipsesc încă ce aduci din versiunile 5–9, a șaptea întrebare a lui Sam și strada 3D.
- Pe telefon, butonul „Work until week 8” e la capătul unei pagini lungi.
- În planul din săptămâna 3, calendarul arată doar varianta „nu mai vine nimeni”. E voit: altfel ar spune viitorul.
