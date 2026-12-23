# Jocul în două limbi

- **Data:** 23 decembrie 2026
- **Hotărâre:** jocul se poate juca în engleză sau în română. Termenii de AI și programare rămân în engleză în ambele.

## Cum alegi limba

Butonul EN / RO e în oraș și pe primul ecran. La prima vizită, jocul pornește în limba browserului: română dacă browserul e în română, altfel engleză. Schimbarea limbii reîncarcă pagina. Progresul rămâne.

## Cum funcționează

Textul englezesc e cheia. Regulile, datele și testele rămân în engleză, iar traducerea se face o singură dată, când textul ajunge pe ecran.

1. `src/i18n/jsx-runtime.ts` înlocuiește funcția cu care React creează elementele. Fiecare text care ajunge într-un element HTML trece prin dicționar. Nicio componentă nu cere traducerea ei.
2. O propoziție cu părți îngroșate rămâne o singură propoziție: „Hours left: **4** of 8” are cheia `Hours left: {n0} of {n1}`. Așa ordinea cuvintelor poate fi alta în română.
3. `src/i18n/ro/` ține traducerile, pe zone ale jocului. `same.ts` ține termenii care rămân intenționat în engleză.
4. Cine joacă în engleză nu descarcă dicționarul românesc.

| Locul din cheie | Ce primește |
|---|---|
| `{0}` | Orice text, tradus și el |
| `{n0}` | Un număr sau o parte îngroșată |
| `{c0}` | Cod sau un nume, lăsat neschimbat |
| `{n0:credit\|credite}` | Forma potrivită cu numărul: 1 credit, 5 credite, 20 de credite |

## De ce nu o bibliotecă

O bibliotecă obișnuită cere câte un cod pentru fiecare text, în fiecare ecran și în fiecare test. Aici sunt aproape 1.900 de texte, multe compuse din reguli. Cu textul englezesc drept cheie, ecranele și testele existente au rămas cum erau. Prețul: dacă schimbi un text englezesc, trebuie schimbată și cheia lui.

## Ce păzește traducerea

- `src/i18n/ro.test.ts` citește textele din codul sursă și le caută în dicționar. Apoi joacă toate planurile și verifică fiecare poveste compusă. Un text nou fără traducere pică testul.
- Același test verifică locurile, diacriticele (ș și ț cu virgulă), ghilimelele și pluralele.
- În timpul dezvoltării, `window.untranslated` arată textele rămase în engleză pe ecran.

## Ce rămâne în engleză

- Termenii: token, prompt, context window, router, retry, cache, tracing, LLM judge și ceilalți din AI Codex. Explicația lor e în română.
- Codul Python.
- Modelul de jucărie din nivelul 1, care a citit numai text englezesc. Jocul spune asta.
- Calculele din nivelul 4, făcute pe textul englezesc. Și asta scrie pe ecran.
- Numele clienților.
