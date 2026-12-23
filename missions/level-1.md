# Misiunea 1: numără tokenii și schimbă temperatura

Timp: 1–3 ore. Ține de nivelul 1, „Inside the LLM”.

## Ce construiești

Un script mic în TypeScript, care face două lucruri:

1. Primește un text și afișează câți tokeni are.
2. Trimite același prompt de 5 ori la temperatură mică și de 5 ori la temperatură mare, apoi afișează răspunsurile unul sub altul.

Unele modele nu te lasă să schimbi temperatura. Verifică în documentația modelului tău. Dacă nu se poate, trimite același prompt de 10 ori și notează ce se schimbă.

## Pași

1. Numără tokenii pentru trei texte: o propoziție în engleză, aceeași propoziție în română și o bucată de cod. Folosește numărătoarea oferită de furnizorul modelului, nu o estimare după litere.
2. Alege un prompt scurt, de exemplu: „Mașina îmi vibrează la 90 km/h. Ce verific întâi? Răspunde într-o propoziție.”
3. Rulează cele 10 apeluri și salvează răspunsurile într-un fișier.
4. Scrie în README ce ai observat.

## E gata când

- [ ] Scriptul pornește cu o singură comandă, scrisă în README.
- [ ] README-ul are un tabel cu tokenii pentru cele trei texte.
- [ ] README-ul arată răspunsurile și spune, în 3–5 propoziții, ce s-a schimbat și de ce.
- [ ] Codul este într-un repo, iar linkul este adăugat în joc.

## Reguli

- Cheia API stă într-o variabilă de mediu. Nu ajunge în cod, în repo sau în browser.
- Pune o limită de cheltuieli în contul furnizorului înainte de primul apel.
- Folosește doar date inventate.

## De discutat la interviu

- De ce același text are alt număr de tokeni în română decât în engleză?
- Când vrei temperatură mică și când mare?
- De ce un răspuns poate suna sigur și totuși să fie greșit?
