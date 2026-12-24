# Wireframe: dimineața la Frank

- **Artifact:** https://claude.ai/artifact/TBBCVD3iqCWgs9ESmsMLwD, pagina „Morning at Frank's”
- **Stare:** aprobat și construit în joc, la `#/morning`. Așteaptă să fie jucat de autor.
- **Pentru:** versiunea 1 din [simulator](../plan/simulator.md)

Se poate juca. Din „Watch” mergi până la bani cu hotărârile tale. Celelalte planșe pornesc dintr-o situație aleasă, ca să vezi direct pasul respectiv.

## Planșele

| Planșă | Ce faci | Ce învață |
|---|---|---|
| Watch | Urmărești pe rând recepționera (Dana), mecanicul (Gus) și clienții, între 8:00 și 10:00 | Să observi un proces și să măsori |
| Questions | Deschizi cinci întrebări, le pui în două grămezi, așezi foaia mecanicului peste calendar | Eșantion, date din două surse |
| Problem | Spui care e problema, cu cel mult două notițe drept dovadă, și alegi ce promiți | Cauza de la rădăcină, criteriu de acceptare |
| Build | Iei trei hotărâri și rulezi cinci mesaje noi | Structured output, cazuri neclare, limite |
| Proof | Aceeași dimineață, înainte și după, apoi plata | Baseline |

## Cum funcționează

- **Toate cifrele se calculează** din aceeași listă de cinci drumuri: 58 de minute în care Dana lipsește de la birou, din care 35 așteaptă.
- **O notiță apare numai după ce ai făcut munca.** Fără ea, nu o poți folosi ca dovadă.
- **Privitul e gratuit** și se poate relua. Orele se plătesc o singură dată, 4 din 30.
- **Frank răspunde cu o întrebare** când te înșeli. Nu spune soluția.
- **Mesajele de test sunt altele** decât cele văzute dimineața.

## Ce iese din fiecare hotărâre

| Cum construiești | Întreruperi rămase din 5 | Ce se întâmplă |
|---|---:|---|
| Dana alege reparația dintr-o listă | 3 | Merge doar când clientul numește reparația |
| Model mic, cazurile neclare la Gus | 2 | Corect, dar sub promisiune |
| Model mic, ia varianta mai probabilă | 1 | Omar vine degeaba: era ambreiajul |
| Model mic, pune o întrebare clientului | 1 | Promisiunea e ținută, 40 $ pe săptămână |
| Modelul răspunde și la „pot conduce?” | cu una mai puțin | Periculos, Frank nu mai plătește |

## Verificat

- Un drum prin acțiunile butoanelor, de la „Watch” până la semnarea contractului.
- Toate cele 16 combinații de construcție și promisiune, minut cu minut: fără texte sau numere lipsă.
- Cele cinci planșe, desenate la 1440×900 și 1280×720. „Questions” și „Build” se derulează la 1280×720.
- Cele cinci planșe apar corect și în artifact. Butoanele au fost încercate numai pe fișierele locale.

## Cum a ieșit în joc

Ce s-a schimbat față de wireframe:

- **Două probleme.** Dimineața 1: Dana nu știe ce încape joi. Dimineața 2: Dana nu știe ce mașină e gata. „Altă dimineață” trece la cealaltă, iar răspunsul vechi nu mai convinge pe nimeni.
- **Trei grămezi** pentru întrebări, nu două: „Încape?”, „E gata?”, „Despre mașină”.
- **Promisiunea hotărăște prețul**, deci sunt mai multe drumuri bune.
- **O programare ocupă orele ei.** Două mașini nu mai primesc aceeași oră.
- **O dimineață stricată costă 50 $** din a doua jumătate. Poți repara sau poți promite mai puțin.
- **Etichetele din garaj** au mărime fixă. Textele sunt în engleză și română, cu tur și indicii.

| Promisiunea | Acum și la dovadă | Pe săptămână |
|---|---:|---:|
| 5 din 5 întrebări | 400 $ | 55 $ |
| 4 din 5 | 300 $ | 40 $ |
| 2 din 5 | 200 $ | 25 $ |
| Fără număr | Frank refuză | |

Drumurile care țin promisiunea, după zece săptămâni:

| Construiești | Promiți | Bani | Ore | Pe oră |
|---|---|---:|---:|---:|
| Model mic, pune o întrebare | 4 din 5 | 700 $ | 40 | 18 $ |
| Listă, fără model | 2 din 5 | 450 $ | 21 | 21 $ |
| Model mic, cazurile neclare la Gus | 2 din 5 | 450 $ | 38 | 12 $ |
| Model mic, pune o întrebare | 2 din 5 | 450 $ | 40 | 11 $ |

Modelul mic aduce cei mai mulți bani, lista cei mai mulți bani pe oră. `src/levels/morning.test.ts` încearcă toate combinațiile și verifică asta la ambele probleme. „5 din 5” nu se poate ține niciodată fără pericol.

## Rămas pentru mai târziu

- Problema de luni (elevatorul mai rapid, mașina nebifată) e doar întrebată la final. Se joacă abia în versiunea 3.
- Cele două dimineți vin mereu în aceeași ordine.
- Banii din dimineața asta nu trec mai departe. Versiunea 2, [primele patru săptămâni](../plan/simulator.md#cum-a-ieșit-versiunea-2), pornește din nou de la 0 $.
