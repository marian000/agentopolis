# Misiunea 4: un RAG care își arată sursa

Timp: 1–3 ore. Ține de nivelul 4, „RAG library”.

## Ce construiești

Un script care răspunde la întrebări din documentele unui service auto inventat, cu Supabase și pgvector. Arată sursa fiecărui răspuns și spune „nu știu” când nu găsește nimic.

## Pași

1. Scrie 5 documente scurte în Markdown: prețuri, program, garanție, o listă veche de prețuri și ceva fără legătură. Pune o dată în fiecare.
2. Taie-le pe secțiuni și păstrează titlul secțiunii în fiecare bucată.
3. Pornește extensia pgvector în Supabase. Fă un tabel cu: textul, sursa, data și embeddingul.
4. Calculează embeddingurile și salvează bucățile.
5. Pentru o întrebare: calculează embeddingul, ia cele mai apropiate 3 bucăți și trimite-le modelului. Cere-i să răspundă numai din ele și să numească sursa.
6. Scrie 10 întrebări de test. Două nu au răspuns în documente. Una are răspunsuri diferite în lista veche și în cea nouă.

## E gata când

- [ ] Indexarea și întrebarea pornesc cu câte o comandă, scrise în README.
- [ ] Fiecare răspuns arată din ce document și din ce secțiune vine.
- [ ] La cele două întrebări fără răspuns spune că nu știe.
- [ ] README-ul are un tabel cu cele 10 întrebări: bucățile găsite, răspunsul, corect sau greșit.
- [ ] Codul este într-un repo, iar linkul este adăugat în joc.

## Reguli

- Cheia API stă într-o variabilă de mediu. Nu ajunge în cod, în repo sau în browser.
- Pune o limită de cheltuieli în contul furnizorului înainte de primul apel.
- Folosește doar date inventate.
- Cheia de serviciu Supabase ocolește regulile de acces la date. Ține-o numai pe server, alături de cheia API.

## De discutat la interviu

- Un răspuns e greșit. Cum afli dacă a greșit căutarea sau modelul?
- Cum ai grijă ca prețurile vechi să nu mai apară?
- Când ai căuta după cuvinte exacte, în loc de embeddinguri?
