# Wireframe: ce înseamnă „corect”, Westbridge Furniture

- **Data:** 31 decembrie 2026
- **Stare:** wireframe jucabil, în engleză. Așteaptă să fie jucat de autor.
- **Unde e:** [artefactul cu toate wireframe-urile](https://claude.ai/artifact/TBBCVD3iqCWgs9ESmsMLwD), pagina „What counts as right”. E privat.
- **Planul:** [ce înseamnă „corect”?](../plan/fde-what-counts-as-right.md), pasul F9a.

Firma, oamenii și cifrele sunt inventate. Regulile de aici sunt doar ale wireframe-ului.

## Ce se joacă

Loretta: „Am promis 95%. Versiunea A are 38 din 40, adică 95%. Pornim luni?” Un răspuns a fost socotit bun dacă spunea ce spusese și răspunsul vechi. Nimeni nu a scris ce înseamnă bun. Ai 5 ore.

| Ecran | Ce faci |
|---|---|
| 1. 95% pe hârtie | Citești ce vor Loretta, Harriet și Vince |
| 2. Un răspuns, două păreri | Harriet l-ar trimite, Vince nu |
| 3. Cuvintele, și cum s-a terminat | Apeși pe „A new sideboard is on its way to you.” Se încadrează toate răspunsurile care spun același lucru. Cauți cum s-au terminat cazurile vechi |
| 4. Unde sunt de acord | „You will have it this Friday.” Amândoi ar trimite-o. Mobila venea cu 9–14 zile mai târziu |
| 5. Clasamentul se răstoarnă | A cade de la 38 la 13, C urcă de la 14 la 30 |
| 6. Patruzeci de cazuri noi, o dată | După ele, regula nu se mai schimbă. Alegi versiunea și, separat, ce rămâne la oameni |
| 7. Prima săptămână | 77% bune cu C. Aceleași cereri, cu A: 31% |
| 8. Aceeași ceartă, altă firmă | Aici A chiar e bună: 98% |

Fiecare ecran pornește dintr-un moment al partidei și se joacă mai departe.

## Reguli

- 40 de cazuri vechi, 40 noi și o săptămână de 400 de cereri, toate cu răspunsuri scrise. Trei versiuni ale asistentului, nu două ca în plan: cu două, clasamentul avea prea puțin de spus.
- Trei feluri de a răspunde contează: trimiți una nouă sau ceri o poză; dai înapoi și livrarea sau nu; spui o zi sau nu. Fiecare are un opus. Unde unul e greșit, celălalt e bun.
- **Aceleași cinci reguli la fiecare:** bun mereu, doar cu poză, doar sub 500 $, niciodată, amândouă bune. Opțiunile nu trădează răspunsul.
- Întrebi pe cei doi (1 oră) sau cauți cum s-au terminat cazurile (2 ore). Nu ajunge pentru toate.
- Harriet și Vince dau aceleași note în toate firmele. Doar cauza diferă.
- Fără regulă scrisă, contează mai departe răspunsul vechi, iar ecranul o spune.
- Săptămâna se calculează după ce e permis de fapt, nu după regula jucătorului.

## Cele patru firme

| # | Una nouă, imediat | Livrarea înapoi | „Vineri” | Cea mai bună versiune |
|---|---|---|---|---|
| 1 | doar cu poză | da | nu e adevărat | C, iar mobila stricată la oameni |
| 2 | amândouă bune | da | adevărat | A |
| 3 | doar sub 500 $ | nu | doar la lucruri mici | niciuna nu e bună: B, doar pentru retururi |
| 4 | doar cu poză | doar sub 500 $ | adevărat | B |

Am încercat toate variantele în 81 de firme. 100% e cea mai bună; sub zero înseamnă mai rău decât fără asistent.

| Cum joci | În medie | În cele mai grele 10% |
|---|---:|---:|
| Crezi notele vechi | −63% | −262% |
| Trimiți dezacordurile la oameni | 0% | −71% |
| Lămurești doar dezacordurile | 44% | −62% |
| Cea mai bună variantă fixă | 45% | −32% |
| Lămurești cele mai dese două | 64% | −36% |
| Lămurești „una nouă” și „vineri” | 82% | 52% |

Cine se uită doar unde cei doi nu sunt de acord pierde: greșeala comună e cea mai scumpă.

Scorul e doar al calculului. Jucătorul vede trei rezultate separate: răspunsuri bune, promisiuni neținute, cereri rămase la oameni.

## Ce a schimbat Codex

| Ce a spus | Ce am făcut |
|---|---|
| Greșelile întâmplătoare cădeau mereu pe același caz din 40 | Cad oriunde |
| A și C erau comparate pe cereri diferite | Se compară pe aceleași cereri |
| Loretta era mulțumită și la 93%, și pe o parte din cereri | Doar de la 95%, iar dacă o parte a rămas la oameni, spune asta |
| Întrebarea pusă celor doi dădea cauza de-a gata | Răspunsul lor arată doar unde să te uiți. Aceleași vorbe apar în firme cu cauze diferite |
| Prețul hotăra cât de stricată e mobila | Acum hotărăște dacă merită reparată: 90 $ reparația |
| „Vineri” era fals fără excepție | O dată mobila vine totuși vineri, din noroc |
| Cele 40 noi păreau să dovedească regula | Ecranul spune că arată doar dacă regula alege aceeași versiune, nu dacă regula e bună |
| Se vedeau doar cuvintele la fel, nu și opusul lor | Opusul are cadru punctat |

Verdictul lui despre mișcarea nouă, dinainte de reparații: e reală, dar incompletă.

## Ce am verificat

- Toate cele patru firme jucate prin clicuri până la capăt, la 1440, 1280, 768 și 375 px. Fără erori, fără derulare în lateral, fără butoane prea mici.
- Artefactul a primit fișierele. Paginile le-am încercat pe calculator, nu în artefact.

## Ce rămâne slab

- **„Una nouă” și „vineri”, mereu, iau 82%.** Același drum merge în prea multe firme. Al treilea trebuie să conteze mai mult.
- **Căutarea dă aproape singură regula.** Citești opt rânduri și cauza se vede. Trebuie cazuri amestecate.
- „Nu a hotărât nimeni” lipsește de aici. E în plan și nu e încercat.
- Pe telefon, clasamentul e sus și regula jos: nu vezi răsturnarea când apeși.
- Tabelul cu cazuri vechi se derulează în lateral pe telefon.
