# Misiunea 3: un chat care nu uită

Timp: 1–3 ore. Ține de nivelul 3, „Context window”.

## Ce construiești

Un chat în terminal, în TypeScript, care își numără tokenii și rezumă istoricul când trece de o limită aleasă de tine.

## Pași

1. Fă un chat simplu: citește un mesaj, trimite tot istoricul la model, afișează răspunsul.
2. După fiecare răspuns afișează câți tokeni au intrat și câți au ieșit. Ia numerele din răspunsul API-ului.
3. Alege o limită mică, de exemplu 1.500 de tokeni, ca să o atingi repede.
4. Când istoricul trece de limită, cere modelului să rezume mesajele vechi. Păstrează întregi system promptul și ultimele patru mesaje.
5. Scrie o conversație inventată de 15 mesaje. Pune un detaliu important în primul mesaj și întreabă de el în ultimul.
6. Rulează conversația de trei ori: cu tot istoricul, doar cu ultimele patru mesaje și cu rezumat.

## E gata când

- [ ] Chatul pornește cu o singură comandă, scrisă în README.
- [ ] README-ul are un tabel cu cele trei variante și coloanele: tokeni de intrare în total, cost, a ținut minte detaliul sau nu.
- [ ] README-ul arată un rezumat făcut de model și spune ce a pierdut.
- [ ] Codul este într-un repo, iar linkul este adăugat în joc.

## Reguli

- Cheia API stă într-o variabilă de mediu. Nu ajunge în cod, în repo sau în browser.
- Pune o limită de cheltuieli în contul furnizorului înainte de primul apel.
- Folosește doar date inventate.

## De discutat la interviu

- Ce informații nu ai lăsa niciodată pe mâna unui rezumat?
- De ce costă ultimul mesaj dintr-o conversație lungă mai mult decât primul?
- Dacă fereastra modelului e uriașă, mai are rost să alegi ce pui în ea?
