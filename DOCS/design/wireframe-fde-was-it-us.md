# Wireframe: noi am făcut asta? Harbor Appliances

- **Data:** 31 decembrie 2026
- **Stare:** wireframe jucabil, în engleză. Așteaptă să fie jucat de autor.
- **Unde e:** [artefactul cu toate wireframe-urile](https://claude.ai/artifact/TBBCVD3iqCWgs9ESmsMLwD), pagina „Was it us”. E privat.
- **Planul:** [noi am făcut asta?](../plan/fde-was-it-us.md), pasul F11a.

Firma, oamenii și cifrele sunt inventate. Regulile de aici sunt doar ale wireframe-ului.

## Ce se joacă

De când există asistentul, un răspuns ia 8 minute în loc de 10. Dana întreabă dacă semnează încă un an. Ai două săptămâni de probă și 2 ore pentru întrebări. Licența merită doar dacă scutește peste jumătate de minut la un răspuns.

| Ecran | Ce faci |
|---|---|
| 1. Do I sign? | Citești ce știe Dana: 864 de ore |
| 2. Pull the average apart | Desparți media pe feluri de cereri. Amândouă au devenit mai lente |
| 3. Who works without it? | Orarul e gol. Alegi cine lucrează fără asistent, om cu om |
| 4. Side by side in one team | Jumătate din fiecare echipă, fără. Vezi ce compari de fapt |
| 5. Teams in turns | Echipe întregi, pe rând |
| 6. The gap is too small | Colegii fără asistent folosesc ciornele celor care îl au |
| 7. The gap is too large | Răspunsurile cu ciornă trec în față, iar ceilalți pierd timp |
| 8. Forty other fortnights | Același orar, în alte 40 de perechi de săptămâni |

Fiecare ecran pornește dintr-un moment al partidei și se joacă mai departe.

## Reguli

- **Diferența iese din muncă.** Fiecare răspuns e lucrat de un om, cu timpul lui. Niciun rezultat nu e scris dinainte.
- Înainte de probă spui ce ar arăta orarul dacă asistentul n-ar face nimic.
- Apoi spui două lucruri separate pentru fiecare fel de cerere: ce arată proba și ce faci la anul. „Nu se poate spune” e un răspuns bun.
- La final sunt trei judecăți: comparația, propoziția pentru Dana și anul următor. Adevărul vine ultimul.
- Cele 40 de perechi de săptămâni arată dacă orarul era bun sau ai avut noroc.
- Ciornele vechi se învechesc. Contează cele noi, pe care un coleg le pune în aceeași zi la dispoziția echipei.

## Cele trei firme

| | Ce scutește asistentul | Ce încurcă | Ce orar merge |
|---|---|---|---|
| 1 | 1,7 minute la reclamații, aproape nimic la piese | Ciornele trec de la un coleg la altul | Echipe întregi |
| 2 | Aproape nimic | Ciornele trec în față; West primește oameni noi | Echipe pe rând, fără West |
| 3 | 1,5 minute la piese; la reclamații încurcă | Fiecare echipă are altceva, în fiecare săptămână | Amestecat, în aceeași echipă |

## Ce am verificat

În câte din 150 de perechi de săptămâni diferența arată direcția bună la amândouă felurile de cereri:

| Orar | Firma 1 | Firma 2 | Firma 3 |
|---|---:|---:|---:|
| Amestecat în echipă | 90% | 0% | 100% |
| Două echipe cu, două fără | 99% | 13% | 61% |
| Echipe pe rând | 100% | 100% | 67% |
| Echipe pe rând, fără West | 100% | 98% | 57% |
| O săptămână cu, una fără | 100% | 2% | 60% |

Orele câștigate într-un an, în medie din 60 de probe:

| Cum joci | Firma 1 | Firma 2 | Firma 3 |
|---|---:|---:|---:|
| Semnezi pentru tot | 650 | −780 | 0 |
| Oprești tot | 0 | 0 | 0 |
| Mereu amestecat | 867 | −780 | 867 |
| Mereu echipe pe rând | 1.040 | 0 | 564 |
| Întâi îl întrebi pe Luis, apoi alegi orarul | 1.040 | −6 | 867 |
| Cel mai bun posibil | 1.040 | 0 | 867 |

- Cine spune doar cât arată proba greșește foarte rar: 2 din 4.500 de propoziții.
- Trei partide întregi, jucate prin clicuri, la 1440, 1280, 768 și 375 px. Fără erori, fără derulare în lateral, fără butoane prea mici.
- Artefactul a primit fișierele. Paginile le-am încercat pe calculator, nu în artefact.

## Ce a schimbat Codex

| Ce a spus | Ce am făcut |
|---|---|
| Verdictul ține cont de diferențele dintre echipe, dar ecranul nu le arată | Luis spune cât pot face, iar ecranul le arată ca bandă mai palidă, înainte de întrebare |
| Cu un singur om fără asistent, nesiguranța ieșea aproape zero | Se calculează pe oameni, nu pe răspunsuri. Cu prea puțini, ecranul o spune |
| Ciornele dispar când o echipă întreagă rămâne fără asistent | June spune că cele vechi se învechesc și că vin altele zilnic |
| Costul probei nu număra tot | Se numără din munca simulată |
| Cu 3 ore întrebai pe toată lumea | Sunt 2 ore |

## Ce rămâne slab

- **„Echipe pe rând” e cel mai bun în două firme din trei.** La reguli trebuie firme în care pierde mai des.
- **Sunt doar trei firme, fiecare cu povestea ei.** Cine joacă a doua oară o recunoaște. Ce scutește asistentul trebuie tras la sorți separat de ce încurcă.
- Curățarea șabloanelor costă 60 de ore și nu aduce niciodată ore înapoi. Se vede doar că 41 de clienți primesc o promisiune greșită.
- Nu poți trage la sorți cine rămâne fără, deși planul o cere. „Every second” ține locul.
- Oamenii n-au vechime sau zile libere scrise pe orar. Știi de ele doar de la Luis.
- Pe telefon, orarul e lung: patru echipe una sub alta.
