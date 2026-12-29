# Tutorialul și indiciile

- **Data:** 24 decembrie 2026
- **Stare:** construite la toate cele șase niveluri, la cele cinci contracte și la proba de depanare, apoi la joburile de pe drum și la primul cartier, unde indiciile [urmează momentul](first-district.md#ce-a-ieșit-la-d4). Se bifează după ce autorul le joacă. Lipsesc de la Frank, de la criză, de la negociere și de la firmă.

## Ideea

Sunt două feluri de blocaj, deci două ajutoare:

| Blocajul | Ajutorul | Ce nu face |
|---|---|---|
| „Nu știu unde să apăs” | **Turul ecranului**, din butonul „?” | Nu spune ce să alegi |
| „Știu unde, dar nu știu ce” | **Indiciile**, din „Dă-mi un indiciu” | Nu spun soluția |

## Turul

- Patru sau cinci pași. Fiecare încadrează un element real de pe ecran și are cel mult patru propoziții scurte.
- Elementul rămâne activ. Când jucătorul face ce scrie (apasă pe o linie, trimite un mesaj, trage un drum), turul trece singur mai departe. Poate apăsa și „Înainte”.
- Pornește singur o dată pentru fiecare fel de ecran. Cele cinci contracte au același ecran, deci un singur tur.
- Se închide cu „Sari peste tur”, cu Escape, când ceri un indiciu sau când pornești planul. Se reia din „?”.
- Cine a jucat deja un ecran, într-o versiune mai veche, nu mai primește turul singur.

## Indiciile

Trei trepte, deschise pe rând:

1. **Unde să te uiți.** „Pune alături răspunsurile calendarului pentru miercuri și sâmbătă.”
2. **Ce să te întrebi.** „Ce îi spune programului `next_page: 2`?”
3. **O idee care pică.** „Nu e cea mai bună idee: Mergi mai departe fără oră.”

Regulile lor:

- Sunt gratuite. Rezultatul arată doar „Indicii folosite: 2”, ca să poți încerca și fără.
- A treia treaptă vorbește despre ideea greșită pe care o folosește jucătorul chiar atunci, dacă are una. Altfel, despre cea mai tentantă.
- Alegerea se face o singură dată. Altfel, cineva ar putea schimba planul și ar afla din indiciu dacă e bun.
- Numărul rămâne până când jucătorul rezolvă și o ia de la capăt. O zi proastă nu îl șterge.
- La nivelurile 3–5, după ce ai trecut, prima schimbare începe o încercare nouă, cu indiciile de la zero.
- Nivelul 6 are două seturi, pentru că Frank se răzgândește la jumătate. Raportul arată suma lor.
- Nivelul 1 nu arată numărul: se explorează, nu se rezolvă cu un plan mai bun.

## Ce dovedesc testele

`src/levels/help.test.ts` încearcă toate planurile, toate reparațiile și toate setările nivelurilor 3–6:

- a treia treaptă nu exclude niciodată o alegere dintr-un plan cel mai bun, nici acum, nici mai târziu, nicio reparație dintr-un program care merge și nicio setare care trece un nivel;
- niciun indiciu nu numește o alegere din soluție;
- cele trei idei excluse la nivelul 2 chiar nu trec, nici cu instrucțiuni clare;
- fiecare pas al turului arată spre un element care există pe ecran.

## Ce rămâne de aflat jucând

- Ajută turul sau enervează?
- E a doua treaptă prea aproape de răspuns?
- Trebuie și la Frank, la criză, la negociere și la firmă?
