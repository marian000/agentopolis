# Proba de depanare: „Find the line”

- **Data:** 23 decembrie 2026
- **Stare:** construită pe 23 decembrie 2026, la cererea autorului. Se bifează după ce o joacă. Ecranul: `#/debug`.
- **Locul în plan:** rândul „Python” din secțiunea 14 a [extinderii](strategy-expansion.md) și numărul 2 din [lista cu Codex](../research/codex-review-stage-7.md)
- **Discutat cu:** Codex (GPT-6.3-Astra), doar ca jucător și critic

## Ideea

Willow Vet, o clinică veterinară, are trei programe mici în Python, fiecare cu altă greșeală. Jucătorul nu scrie cod. Citește dovezile, apasă pe linia în care nu are încredere și alege una dintre reparațiile propuse de agenți.

1. **Ce știm:** eroarea, răspunsul API-ului, jurnalul.
2. **Programul:** fiecare linie spune ce face. Se pot schimba cel mult două linii, câte o reparație pe linie.
3. **Mesajele vechi** se retrimit gratuit. Jocul arată ce citește stăpânul și ce scrie în jurnal. Nu spune dacă e bine.
4. **Clinica se deschide:** opt mesaje, dintre care unele de un fel nou. Abia aici se vede lângă fiecare răspuns ce era adevărat.

O zi proastă costă 100 de credite și rămâne pe notă până când programul e reparat, chiar dacă jucătorul trece la alt program.

## Cele trei programe

| Program | Ce se vede | Cauza | Reparația care ține | Ce doar ascunde problema |
|---|---|---|---|---|
| It stops on Wednesday | `IndexError` la linia 5 | Linia 4 citește doar prima pagină din răspuns | Citește toate paginile și spune „nu mai avem loc” la listă goală | Doar „nu mai avem loc”, sau merge mai departe cu ora `None` |
| The visit that cannot happen | O programare pe 30 februarie, fără nicio eroare | Nimeni nu verifică forma și sensul răspunsului | Schema pentru formă și „e deschisă clinica în ziua aceea?” pentru sens | „Scrie doar date reale” în prompt: modelul inventează altă zi |
| Nobody complained | Dimineața toți citesc „nu mai avem loc” | `except` face din „niciun răspuns” o listă goală | Spune că nu știi și sună recepția; cu 5 secunde de așteptare, sună mai rar | Notează eroarea, dar minte în continuare |

## Punctele

| Cum se termină un mesaj | Credite |
|---|---:|
| Răspuns adevărat | 40 |
| Sună recepția | 20 |
| Programul se oprește, eroarea e în jurnal | −20 |
| Programul așteaptă la nesfârșit | −40 |
| Răspuns greșit | −60 |

Un răspuns greșit costă mai mult decât o oprire: nimeni nu află până când stăpânul ajunge la o ușă închisă.

Cele mai bune rezultate: 320, 260 și 300. La al treilea program merge și doar reparația cinstită, cu 260.

## Ce dovedesc testele

`levels/debug.test.ts` încearcă toate cele 14 variante ale fiecărui program: doar cauza reparată trece, reparațiile de suprafață dau răspunsuri greșite, iar repetiția nu judecă niciodată.

## Ce a găsit Codex și s-a schimbat

- „Notează eroarea” nu schimba nimic în jurnal. Acum eroarea apare acolo, iar stăpânul tot citește ceva greșit.
- „Așteaptă oricât” era arătat ca o oprire. Acum e un rezultat separat: fără răspuns și fără eroare.
- Schema promitea mereu o zi, dar un mesaj nu avea niciuna. Acum ziua e opțională.
- Ce face calendarul cu o pagină lipsă sau cu ora `None` e scris la clădirea lui.
- Jurnalul se vede după fiecare mesaj retrimis.
- Trecerea la alt program ștergea zilele proaste. Nu le mai șterge.

**Rămâne așa:** ghicind la întâmplare, Codex a calculat cam 17 încercări pentru toate trei. Zilele proaste fac ghicitul scump, nu imposibil.
