# Wireframe: construcția la Northline

- **Data:** 29 decembrie 2026
- **Stare:** wireframe jucabil, în engleză. Așteaptă să fie jucat de autor.
- **Unde e:** [artefactul cu toate wireframe-urile](https://claude.ai/artifact/TBBCVD3iqCWgs9ESmsMLwD), pagina „Northline: the construction”. E privat.
- **Planul:** [construcția](../plan/fde-construction.md), pasul F2a.

Toate datele sunt inventate. Regulile de aici sunt ale wireframe-ului, nu ale jocului.

## Ce se joacă

O singură scriere în programul clientului, urmărită de la cerere până la dovadă. Ai 40 de ore.

| Ecran | Ce faci |
|---|---|
| 1. Întrebarea lui Mark | Schița merge. De ce o mai scrie Denise încă o dată? Cercetezi sau refuzi |
| 2–3. Comanda | Opt mesaje. Alegi ce exemple primește agentul, ce are voie și ce face când nu vine răspunsul. Vezi programul și câte alegeri nu au niciun exemplu |
| 4. Copia de test | Pierzi un răspuns și compari ce s-a încercat, ce s-a notat și ce a primit depozitul. Încerci și programul clientului |
| 5. Recomandarea | Tot, doar cererile simple sau schițe. Două dovezi, câte ore aștepți, cât ești de sigur |
| 6. Săptămâna trecută, încă o dată | 100 de cereri, trecute prin versiunea ta pe copie |

Fiecare ecran pornește dintr-un moment al aceleiași partide și se joacă mai departe. „Another Northline” schimbă programul clientului, dar nu și documentul lui.

## Reguli

- Citești gratis mesajele și ce face versiunea ta cu ele. **Ce e corect știe Denise** și costă 2 ore de mesaj.
- Agentul ia cea mai simplă variantă din 48 care trece de exemple.
- O dovadă ține de o versiune. După o comandă nouă, proba cu răspunsul pierdut și cea cu mesajele oprite se șterg.
- Un mesaj văzut o dată de agent nu mai e dovadă, nici dacă îl scoți din comandă.
- 15 scrieri din 100 rămân fără răspuns. Denise are 90 de minute luni, câte zece de caz.

Cele patru programe ascunse în spatele aceluiași document:

| Programul | Același număr | Citești întâi | Cea mai bună cale |
|---|---|---|---|
| 1 | îl ignoră | lista e la zi | citești întâi, pentru tot |
| 2 | îl respectă | lista e de aseară | același număr, pentru tot |
| 3 | îl ignoră | lista e de aseară | dai la Denise, doar cererile simple |
| 4 | îl respectă | lista e la zi | amândouă merg, numărul costă mai puțin |

## Ce iese din fiecare fel de a juca

Ore pe săptămână în plus față de schițe, cu roboți, prin aceleași reguli:

| Cum joci | 1 | 2 | 3 | 4 |
|---|---:|---:|---:|---:|
| Prima versiune, pentru tot | −22,2 | −22,2 | −22,2 | −22,2 |
| Toate exemplele, crezi documentul | −1,2 | 4,0 | −1,2 | 4,0 |
| Toate exemplele, citești întâi | 4,0 | −1,2 | −1,2 | 4,0 |
| Toate exemplele, dai la Denise | −1,5 | −1,5 | −1,5 | −1,5 |
| Toate protecțiile | −3,4 | −3,4 | −3,4 | −3,4 |
| Doar cererile simple, dai la Denise | 1,5 | 1,5 | 1,5 | 1,5 |

## Ce a schimbat Codex

A citit regulile și textele. Am corectat:

- dovezile vechi rămâneau alese după o versiune nouă;
- un exemplu scos din comandă trecea drept nevăzut;
- răspunsurile pierdute se numărau și la cereri care nu scriau nimic;
- programul arătat trimitea la Denise și apoi rezerva oricum;
- „dai la Denise” era sigur în orice situație. Acum timpul ei e limitat;
- obiceiurile programului veneau mereu în aceeași pereche. Acum sunt independente;
- nu puteai spune că te aștepți la o pierdere.

## Ce am verificat

Jucat prin clicuri la 1280, 768 și 375 px, cu patru drumuri și două programe, fără erori și fără derulare laterală. Verificarea s-a făcut cu o copie locală a programului care desenează pagina, nu în artefact.

## Ce rămâne slab

- „Doar cererile simple, dai la Denise” iese pe plus peste tot, fără cercetare. Câștigă puțin, dar e un refugiu.
- Aprobarea lui Denise nu e niciodată cea mai bună dacă ai verificat mesajele. În plan are și alte motive (dreptul clientului, gravitatea), care aici lipsesc.
- Denise nu greșește niciodată când compară.
- Lista depozitului o repetă mereu pe cea a dispeceratului. Anunțul separat din plan nu e aici.
- Semnul de oprire din plan (bifezi tot, fără să afli ce s-a întâmplat) îl poate judeca doar cine joacă.
