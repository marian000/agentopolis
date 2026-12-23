# Misiunea 2: compară două modele

Timp: 1–3 ore. Ține de nivelul 2, „Model router”.

## Ce construiești

Un script în TypeScript care trimite aceleași 20 de întrebări la două modele, unul mic și unul mare, și compară răspunsurile, costul și timpul.

## Pași

1. Scrie 20 de întrebări inventate pentru un service auto: 14 ușoare (program, adresă) și 6 grele (diagnostic, două probleme deodată). Notează lângă fiecare ce trebuie să conțină un răspuns corect.
2. Trimite fiecare întrebare la ambele modele, cu același system prompt.
3. Pentru fiecare apel salvează: răspunsul, tokenii de intrare, tokenii de ieșire, costul și timpul.
4. Notează singur fiecare răspuns: corect sau greșit. Fă-o fără să te uiți ce model l-a scris.
5. Calculează ce s-ar fi întâmplat cu un router: întrebările ușoare la modelul mic, cele grele la modelul mare.

## E gata când

- [ ] Scriptul pornește cu o singură comandă, scrisă în README.
- [ ] README-ul are un tabel cu trei rânduri (doar mic, doar mare, router) și coloanele: răspunsuri corecte, cost, timp mediu.
- [ ] README-ul spune ce variantă ai alege pentru client și de ce.
- [ ] Codul este într-un repo, iar linkul este adăugat în joc.

## Reguli

- Cheia API stă într-o variabilă de mediu. Nu ajunge în cod, în repo sau în browser.
- Ia prețurile din pagina oficială a furnizorului și scrie data la care le-ai citit.
- Pune o limită de cheltuieli în contul furnizorului înainte de primul apel.
- Folosește doar date inventate.

## De discutat la interviu

- Ce se întâmplă dacă routerul greșește și trimite o întrebare grea la modelul mic?
- 20 de întrebări sunt destule ca să spui care model e mai bun?
- Când nu merită să adaugi un router?
