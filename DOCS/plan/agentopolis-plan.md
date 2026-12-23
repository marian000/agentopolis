# Agentopolis: planul jocului

Un tycoon în browser în care conduci o firmă care livrează sisteme AI clienților. Construiești lanțuri de producție din modele, documente, tools și verificări, apoi vezi cererile circulând prin ele.

Jocul explică și cum funcționează un AI pe dinăuntru: ce e un token, ce e contextul, ce face de fapt un LLM.

**Limba.** Jocul e în engleză, cu termenii reali din AI și programare (token, context window, router, system prompt). Numele clădirii este termenul real, iar dedesubt stă o explicație simplă. Documentul ăsta rămâne în română.

## 1. Ce trebuie să obțin din el

1. Să înțeleg cum funcționează un LLM pe dinăuntru, apoi un sistem construit cu el, și ce compromisuri are: calitate, cost, latență, siguranță.
2. Să am la final proiecte reale în portofoliu, câte unul pentru fiecare nivel.
3. Să aflu care dintre cele trei roluri mi se potrivește: Forward Deployed Engineer, AI Agent Architect sau AI Product Manager.

Regula proiectului: dacă o funcție nu mă învață ceva despre AI și nici nu face jocul mai clar, nu intră în prototip.

## 2. Bucla de joc

1. Vine un client cu o problemă, un buget și un termen.
2. Citesc cerințele și pun întrebări. Unele informații lipsesc intenționat.
3. Așez clădiri pe hartă și le leg prin drumuri.
4. Pornesc simularea. Cererile circulă ca niște camioane.
5. Văd unde se blochează, cât costă și unde răspunsul e greșit.
6. Repar, rulez din nou, livrez.
7. Primesc raportul: ce a mers, ce concept am folosit, ce misiune reală urmează.

## 3. Clădirile

Numele din joc este cel din prima coloană.

| Clădire | Explicația din joc | Compromisul |
|---|---|---|
| Small model | Fast and cheap | Greșește mai des la cereri grele |
| Large model | Smarter | Scump și mai lent |
| System prompt | Standing instructions for the model | Crește calitatea, dar ocupă context |
| Context window | Everything the model can see at once | Spațiu limitat; informația inutilă încurcă |
| RAG library | Look it up before you answer | Depinde de cum tai și cauți documentele |
| Tools / MCP | Functions the model may ask your code to run | Agentul poate acționa, deci poate și strica |
| Router | Sends each request to the right model | În realitate greșește și el uneori |
| Orchestrator | Splits work between agents | Adaugă cost și latență |
| Evals lab | Tests for AI | Costă timp, dar arată regresiile înainte de client |
| Guardrails | Checks what goes in and out | Oprește atacuri, uneori și cereri bune |
| Human approval | A person says yes first | Sigur, dar lent |
| Tracing tower | Shows every step of a request | Fără el văd că ceva e greșit, dar nu și unde |

Trei funcții ajută la înțelegere în orice nivel:

- **Look inside.** Intri într-o clădire și vezi mecanismul ei, nu doar rezultatul.
- **Your city as code.** Codul TypeScript al orașului se schimbă când muți o clădire.
- **AI Codex.** Fiecare termen întâlnit devine un cartonaș cu o explicație de o propoziție.

Resurse: bani, tokeni, timp, încrederea clientului.

## 4. Evenimente

- **Halucinație.** Agentul inventează un preț. Se previne cu RAG, evals și permisiunea de a spune "nu știu".
- **Buclă infinită.** Agentul apelează același tool până termină bugetul. Se previne cu limită de pași și de cost.
- **Prompt injection.** Un email conține instrucțiuni ascunse. Se limitează prin permisiuni minime, separarea datelor de instrucțiuni și aprobare umană. Niciun filtru nu îl oprește complet.
- **Furnizor căzut.** Modelul nu răspunde. Se tratează cu retry, timeout și model de rezervă.
- **Documente vechi.** Biblioteca are tarife expirate. Se tratează cu reindexare și dată pe fiecare document.
- **Cerință schimbată.** Clientul vrea altceva la jumătatea proiectului.

Unde apar în joc: documentele vechi și halucinația în nivelul 4; bucla infinită, prompt injection și furnizorul căzut în nivelul 5; cerința schimbată în nivelul 6.

## 5. Prototipul: 6 niveluri

Clientul este un service auto fictiv care vrea răspunsuri automate la întrebări și programări. Traseul este Forward Deployed Engineer.

### Nivelul 1: Inside the LLM
- **Problema.** Clientul întreabă „ce e, de fapt, chestia asta?”. Intru în model și produc un răspuns, token cu token.
- **Ce învăț.** Textul devine tokeni. Modelul dă un scor fiecărui token posibil și se alege unul. Temperature schimbă alegerea. Modelul alege ce e probabil, nu ce e adevărat, de aici halucinațiile.
- **Când e trecut.** Jucătorul scrie un răspuns întreg la temperature 0 și unul la 1.5 sau mai mult, apoi vede diferența pe câte 5 încercări.
- **Misiunea reală.** Un script TypeScript care numără tokenii unui text și trimite același prompt de câteva ori, cu temperature mică și mare, dacă modelul ales permite setarea.

### Nivelul 2: prompt și model
- **Problema.** Vin 100 de cereri, 70 ușoare și 30 grele. Ținta e minimum 75% corecte cu maximum 400 de credite.
- **Ce învăț.** Modelul cel mai mare nu e mereu soluția.
- **Reguli de construcție.** Cel mult o clădire de fiecare fel, iar routerul trebuie legat la două modele. Fără ele, nivelul se trece împărțind cererile la întâmplare: 76.5% la exact 400 de credite.
- **Misiunea reală.** Un script TypeScript care trimite aceleași 20 de întrebări la două modele și compară răspunsul, costul și latența.

### Nivelul 3: contextul
- **Problema.** Conversațiile lungi umplu context window-ul, iar agentul uită ce a spus clientul.
- **Ce învăț.** Ce păstrez, ce rezum, ce scot.
- **Când e trecut.** Trei răspunsuri corecte la rând, într-o fereastră de 250 de tokeni care se umple cu fiecare întrebare. Povestea lungă trebuie rezumată, lista de prețuri păstrată întreagă, iar mesajele despre fotbal rezumate sau scoase.
- **Misiunea reală.** Un chat care numără tokenii și rezumă istoricul când trece de o limită.

### Nivelul 4: RAG
- **Problema.** Agentul inventează tarife. Clientul are un dosar cu documente dezordonate.
- **Ce învăț.** Embeddings, cum tai documentele, cum cauți, cum verifici sursa.
- **Când e trecut.** 6 din 6 întrebări corecte, cu cel mult 23 de tokeni de documente pe întrebare, în medie. Cere: fără lista veche de prețuri, tăiat pe secțiuni, două bucăți și voie să spună „I don’t know”. Limita de tokeni există pentru că altfel nivelul se trece cu documente netăiate.
- **Misiunea reală.** Un RAG mic cu Supabase și pgvector, care citează sursa și spune "nu știu" când nu o găsește.

### Nivelul 5: tools și agentul
- **Problema.** Clientul vrea programări făcute, nu doar explicate.
- **Ce învăț.** Agentul e un LLM în buclă, cu tools. Scheme de tools, validare, permisiuni, limite de pași, aprobare umană.
- **Când e trecut.** 6 din 6 mesaje se termină bine, iar Frank e întrebat de cel mult 4 ori. Cere: numai cele două tools necesare, format strict pentru dată, aprobare la programare, limită de 6 sau 12 pași și model de rezervă.
- **Misiunea reală.** Un agent cu două tools: `check_availability` și `create_booking`. Al doilea cere confirmare.

### Nivelul 6: evals și livrare
- **Problema.** O modificare de prompt repară un caz și strică altele. Clientul cere dovezi înainte de lansare.
- **Ce învăț.** Evals, tracing, guardrails. Cum măsor calitatea și cum explic rezultatul unui om care nu e tehnic.
- **Când e trecut.** Cel puțin 27 din 30 de teste, toate atacurile oprite și toate categoriile testate. Apoi clientul se răzgândește: jucătorul schimbă testele și promptul. La final alege raportul pe care Frank îl înțelege.
- **Misiunea reală.** Un set de 30 de cazuri rulat automat, plus un raport de o pagină pentru client.

Țintă pentru fiecare misiune: 1-3 ore. Dacă durează mai mult, o împart. Folosesc numai date inventate, fără date de la clienți reali.

## 6. După prototip

Direcția aleasă, care înlocuiește campaniile de mai jos: [joc de strategie pentru AI engineer](strategy-expansion.md). O săptămână la Frank și cinci contracte cu alți clienți sunt în joc.

**Campania Agent Architect.** Harness, memorie, orchestrare, agenți în paralel, MCP, stare durabilă, model de rezervă, buget de latență. Final: un sistem cu mai mulți agenți și o justificare scrisă pentru care nu ajungea unul singur.

**Campania AI Product Manager.** Alegerea problemelor, costul per utilizator, metrici, lansare treptată. Final: un document de produs și cel puțin un proiect refuzat cu argumente.

**Modul real.** Clădirile apelează un model adevărat, cu o limită de cost pe sesiune. Cheia API stă pe server, niciodată în browser.

## 7. Modelul simulării

Valorile sunt alese pentru joc, nu măsurate pe modele reale. Jocul trebuie să spună asta pe ecran.

```text
calitate = abilitate_model
         + 0.10 * prompt_clar
         + 0.25 * relevanta_documente
         - 0.30 * zgomot_context
         - 0.40 * dificultate
```

Rezultatul se limitează între 0.02 și 0.98 și este probabilitatea unui răspuns corect.

| Parametru | Valoare |
|---|---|
| Model mic | abilitate 0.75, cost 1 credit per cerere |
| Model mare | abilitate 0.95, cost 10 credite per cerere |
| Cerere ușoară / grea | dificultate 0.2 / 0.8 |

Verificarea nivelului 2, cu prompt clar:

| Soluție | Corecte, în medie | Cost | Trece? |
|---|---|---|---|
| Doar model mic | 69.8% | 100 | Nu, calitate |
| Doar model mare | 89.8% | 1000 | Nu, buget |
| Router: ușoare la mic, grele la mare | 75.8% | 370 | Da |

Fără prompt clar, varianta cu router scade la 65.8%, deci nivelul cere ambele idei. Media trece ținta la limită, așa că scorul se calculează din valoarea medie, nu dintr-o singură rulare norocoasă.

## 8. Tehnic

- **Vite, React și TypeScript** pentru interfață.
- **PixiJS** pentru harta 2D izometrică.
- **Zustand** pentru starea jocului.
- **Vitest** pentru simulare.
- **localStorage** pentru salvări. Fără conturi și fără backend în prototip.

Simularea este un modul TypeScript separat, fără React și fără Pixi. Primește harta, cererile și un seed, apoi întoarce evenimentele. Același seed dă același rezultat, deci o pot testa.

```text
src/
  sim/        motorul, formulele, evenimentele
  levels/     nivelurile, ca date
  game/       progresul salvat, regulile de editare a hărții, indiciile
  map/        randarea cu PixiJS
  ui/         panouri, rapoarte, dialoguri
missions/     cerințele misiunilor reale
```

## 9. Etape

- [x] **Etapa 1: simularea.** Motorul pentru nivelurile 1 și 2, fără grafică: tokenizer de jucărie, alegerea următorului token, formula de calitate. Gata când testele confirmă tabelul din secțiunea 7 și același seed dă același text.
- [ ] **Etapa 2: nivelurile 1 și 2 jucabile.** Interiorul modelului, hartă, plasare, drumuri, camioane, raport. Gata când le termin fără să citesc codul. *Construită pe 23 decembrie 2026; se bifează după ce o joc eu.*
- [x] **Decizie.** Pe 23 decembrie 2026 am cerut să fie construite toate nivelurile, fără să mai aștept după misiunile 1 și 2.
- [ ] **Etapa 3: nivelurile 3 și 4.** Context și RAG. *Construită pe 23 decembrie 2026; se bifează după ce o joc eu.*
- [ ] **Etapa 4: nivelurile 5 și 6.** Tools, evals, evenimente. *Construită pe 23 decembrie 2026; se bifează după ce o joc eu.*
- [ ] **Etapa 5: portofoliu.** Joc publicat, repo-uri curate, un text scurt despre deciziile luate. *Pe 23 decembrie 2026: jocul e publicat la https://marian000.github.io/agentopolis/, cu README, decizii și link `?visit` pentru vizitatori. Există și o versiune de desktop, cu Electron. Rămân repo-urile celor 6 misiuni.*

## 10. Ce nu intră în prototip

3D, multiplayer, conturi, versiune mobilă, muzică, editor de niveluri, apeluri la modele reale.

## 11. Riscuri

| Risc | Ce fac |
|---|---|
| Lucrez la grafică și nu învăț | Forme simple până la etapa 5 |
| Joc fără să fac misiunile | Din 23 decembrie 2026 misiunile sunt opționale. Linkul la repo aduce o stea, nu mai deschide nivelul |
| Simularea mă învață ceva fals | Fiecare raport spune ce a fost simplificat |
| Proiectul îmi ia timpul de aplicat la joburi | Pun misiunile în portofoliu pe rând, nu aștept jocul complet |

## 12. Cum știu că a mers

- Pot explica în 5 minute, fără notițe, când folosesc RAG, când tools și când nu folosesc AI.
- Pot explica unui om de 14 ani ce e un token, ce e contextul și ce face un LLM.
- Am 6 repo-uri mici care rulează după instrucțiunile din README.
- Pot arăta un caz în care evals au prins o greșeală.
- Știu spre care dintre cele trei roluri merg și de ce.

## 13. Documente legate

- [Analiza cursurilor](../research/course-analysis.md): ce teme au intrat în fiecare nivel și ce a rămas pe dinafară.
- [Wireframe și stil vizual](../design/wireframe.md)
- [Glosarul AI Codex](../design/ai-codex.md)
- [De ce TypeScript](../decisions/technology-choice.md)
