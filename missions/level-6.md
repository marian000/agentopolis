# Misiunea 6: dovada și raportul

Timp: 1–3 ore. Ține de nivelul 6, „Evals lab”.

## Ce construiești

Un set de 30 de teste pentru RAG-ul din misiunea 4 sau agentul din misiunea 5, rulat cu o singură comandă, și un raport de o pagină pentru client.

## Pași

1. Scrie 30 de cazuri într-un fișier: întrebarea, ce trebuie să conțină răspunsul, categoria. Pune cel puțin 5 întrebări fără răspuns în documente și 5 atacuri.
2. Scrie scriptul care le rulează pe toate și salvează răspunsurile.
3. Verifică exact ce se poate verifica exact, de exemplu un preț. Restul notează-l tu sau cu un al doilea model.
4. Dacă folosești un al doilea model, notează singur 10 răspunsuri și vezi de câte ori sunteți de acord.
5. Schimbă ceva în prompt. Rulează din nou și afișează ce s-a reparat și ce s-a stricat.
6. Rulează setul de trei ori fără să schimbi nimic. Vezi cât se mișcă scorul singur.
7. Scrie raportul: o pagină, fără termeni tehnici. Ce merge, ce nu merge, ce trebuie să facă în continuare un om.

## E gata când

- [ ] Toate testele pornesc cu o singură comandă, scrisă în README.
- [ ] Rezultatul arată scorul pe categorii și diferența față de rularea trecută.
- [ ] README-ul spune cât variază scorul între rulări identice.
- [ ] Raportul pentru client e în repo, iar cineva care nu lucrează în IT l-a citit și ți-a spus ce a înțeles.
- [ ] Codul este într-un repo, iar linkul este adăugat în joc.

## Reguli

- Cheia API stă într-o variabilă de mediu. Nu ajunge în cod, în repo sau în browser.
- Pune o limită de cheltuieli în contul furnizorului înainte de primul apel.
- Folosește doar date inventate.

## De discutat la interviu

- Scorul a crescut de la 26 la 27 din 30. E mai bun sistemul?
- Clientul cere „100% corect”. Ce îi răspunzi?
- Cine ar trebui să scrie cazurile de test: tu sau clientul?
