# Wireframe: „Ieri mergea”

- **Artifact:** https://claude.ai/artifact/TBBCVD3iqCWgs9ESmsMLwD, pagina „It worked yesterday”
- **Stare:** aprobat și construit în joc pe 24 decembrie 2026 (`#/yesterday`). Cifrele din joc sunt în [simulator](../plan/simulator.md#cum-a-ieșit-versiunea-3).
- **Pentru:** versiunea 3 din [simulator](../plan/simulator.md), după ideile din [manualul FDE](../research/fde-handbook.md)

E săptămâna 5 a firmei tale. Nora sună: luna trecută sistemul era grozav, ieri a pierdut toată ziua. Tu nu ai schimbat nimic. Contractul spune „4 din cele 6 căutări de la vizită”, iar testul acela trece și acum.

Se poate juca de la „Look” până la săptămâna 12. Butoanele „Story 1, 2, 3” schimbă cauza și pornesc de la început. Celelalte trei planșe pornesc dintr-o situație aleasă.

## Planșele

| Planșă | Ce faci | Ce învață |
|---|---|---|
| Look | Plătești cu ore: privești omul (2 h), compari cererile cu ce a sosit (1 h), rulezi testul vechi (1 h) | Un test verde nu spune că sistemul mai ajută |
| Repair | Alegi una din patru reparații și citești ce a scris agentul, linie cu linie. O iei, o trimiți înapoi sau o refuzi | Verifici codul scris de un agent |
| Pilot | Scrii regula de pornire, apoi vezi 12 cereri noi. Regula nu se mai schimbă | Pilot, *shadow mode*, praguri fixate dinainte |
| Week 12 | Promisiunea, folosirea, munca bună, greșelile și minutele, una lângă alta | O promisiune ținută nu înseamnă un client câștigat |

## Trei cauze, același semn

În toate trei, doar 4 din 12 cereri au mers repede. Fiecare are un singur lucru nou în magazin, care se vede de la început.

| Povestea | Ce e nou în magazin | Cereri prin sistem | Piese greșite | Timp câștigat pe zi | Ce o repară |
|---|---|---:|---:|---:|---|
| 1 | Un ecran nou de comenzi | 4 din 12 | 0 | 20 min | Căutarea se mută în ecranul de comenzi |
| 2 | Un afiș: doi furnizori și-au unit cataloagele. La ușă, colete întoarse | 12 din 12 | 8 | pierde 100 min | Furnizorul și codul se caută împreună |
| 3 | O foaie cu o regulă nouă de verificare | 12 din 12 | 0 | 12 min | Se verifică doar comenzile neclare |

Când mergea bine, Nora câștiga 58 de minute pe zi. Ea păstrează un sistem care îi aduce cel puțin 30.

## Ce iese din fiecare hotărâre

| Ce faci | Săptămâna 12 | Bani, săptămânile 5–12 |
|---|---|---:|
| Reparația potrivită, citită | Nora rămâne, câștigă 52 de minute pe zi | 315–329 $ |
| Reparația potrivită, luată fără să o citești (poveștile 2 și 3) | Două piese greșite din 12, Nora pleacă | 62–76 $ |
| Altă reparație, cu o regulă slabă (poveștile 1 și 3) | Nimic nu se schimbă, Nora pleacă | 105–126 $ |
| Un model mai mare, cu o regulă slabă (poveștile 1 și 3) | Nu ajută la nicio cauză, Nora pleacă | 98–105 $ |
| Îl oprești | Nora nu mai plătește, dar te sună prima data viitoare | cât ai mai avut ore |

Banii sunt cei din verificarea automată, după o singură cercetare de o oră și un singur pilot. Orele rămase din cele 14 se plătesc ca munci mărunte, cu 7 $.

- **Agentul greșește la două din cele patru reparații**, iar greșeala se vede în cod. La potrivire, când lipsește furnizorul, ia primul din listă. La verificare, pune un prag de 500 $, iar cea mai scumpă comandă a fost de 140 $.
- **Mutarea și modelul mai mare sunt scrise curat.** Cine trimite înapoi orice pierde o oră de fiecare dată.
- **„Toate 12” e o regulă prea strictă:** în primul pilot, o piesă nu există în niciun catalog.
- **Regula slabă** („4 din 12”) lasă să pornească și un sistem care nu ajută. În povestea 2, cele opt piese greșite trec peste orice regulă, deci fără reparația potrivită nu pornește nimic.
- **Pornirea împotriva regulii nu se poate.** Ai cel mult două piloturi, cu cereri diferite.

## Verificat

- 1.539 de drumuri: trei cauze, patru reparații, fiecare linie trimisă înapoi, toate cele 27 de reguli. Numai reparația potrivită o păstrează pe Nora.
- Drumul cu a doua încercare: reparație greșită, regula spune nu, trimisă înapoi, al doilea pilot, pornire.
- Niciun text sau număr lipsă în toate stările încercate.
- Douăsprezece situații, desenate la 1440×900 și 1280×720. La 1280×720, „Repair” și „Week 12” se derulează puțin când textele sunt mai lungi.
- În artifact: povestea 1, jucată cu butoanele de la „Look” până în săptămâna 12. Poveștile 2 și 3 au fost încercate numai pe fișierele locale.

## Ce s-a schimbat în joc

- Sună și Frank, cu aceleași trei cauze pe înțelesul atelierului.
- Orele vin din contractele tale, nu sunt fixe.
- Cine oprește sistemul câștigă o vizită la un prieten al clientului, de 40 $.
- Butoanele „Story 1, 2, 3” au dispărut. Cauza se schimbă cu „Another call”.

Punctele de mai jos sunt cele scrise înainte de construcție. Primele trei s-au rezolvat astfel.

## Ce e simplificat și ce rămâne de hotărât

- Aici e numai Nora, cu programul care scrie codurile la fel. În joc sună clientul la care ai ceva pornit, deci Frank are nevoie de cauzele lui (tabelul din [manualul FDE](../research/fde-handbook.md)).
- Cele 14 ore sunt fixe. În joc trebuie să vină din contractul tău: cine a promis „sună oricând” are mai puține.
- Dacă îl oprești, câștigi cât cineva care pornește un sistem inutil fără greșeli. Diferența e doar că Nora te mai sună. În joc ar trebui să conteze la următorul client.
- Săptămâna 12 folosește aceleași 12 cereri ca pilotul. Un eșantion atât de mic poate ascunde o greșeală rară, iar ecranul o spune.
