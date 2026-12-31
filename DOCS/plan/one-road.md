# Un singur drum

- **Data:** 26 decembrie 2026
- **Stare:** pașii A, B și C sunt construiți pe 26 decembrie 2026 și așteaptă să fie jucați.
- **Pornește de la:** cererea autorului: jocul să fie liniar și intuitiv.
- **Cum s-a făcut:** ecranele jucate ca un jucător nou și o rundă cu Codex (`gpt-6.3-astra`), doar pe idei. Codex a primit [codul](https://github.com/marian000/agentopolis) la commitul `bb2d669`.

## 1. Ce e greșit azi

- **Două începuturi.** Primul ecran e Frank și duce la nivelul 1. Orașul arată însă ca prim card „Primul tău client: o dimineață la Frank”, iar nivelurile stau jos de tot.
- **Prea multe uși.** Pagina orașului are 2.600 de pixeli, zece secțiuni și 24 de legături. Aproape totul e deschis de la început.
- **Lanțul se rupe.** După o dimineață reușită, butonul principal pornește altă dimineață. Săptămâna de la Frank se termină în Codex. Contractele se termină în oraș.
- **Nu se știe ce contează.** Fiecare activitate are banii, recordurile și cuvintele ei. Nimic nu spune care bani merg mai departe.

## 2. Ideea

**Povestea firmei tale e drumul. Lecțiile apar când ai nevoie de ele. Restul e antrenament.**

În orice moment jucătorul știe trei lucruri: unde e, ce urmează și de ce.

## 3. Drumul

Unsprezece opriri: cinci episoade din poveste și șase lecții. Din 28 decembrie 2026 sunt șaisprezece, cu „O construiești de două ori?”, „Sună amândouă telefoanele”, „Schimbarea altcuiva”, „Cu ușile închise” și „Un trimestru” la capăt. Lecțiile sunt nivelurile de azi, fără număr pe ecran, fiindcă ordinea lor se schimbă.

| Nr. | Oprirea | Fel | De ce aici |
|---:|---|---|---|
| 1 | O dimineață la Frank | Poveste | Începi cu un om și o problemă, nu cu teorie |
| 2 | În interiorul unui LLM | Lecție | Ai văzut un model la lucru. Cum ghicește? |
| 3 | Model router | Lecție | Frank întreabă cât costă. Întrebările de pe primul ecran de azi se mută aici |
| 4 | Primele patru săptămâni | Poveste | Îți deschizi firma |
| 5 | Laboratorul de evals | Lecție | Ai lansat ceva. Cum știi că merge și mâine? |
| 6 | Ieri mergea | Poveste | Testul e verde, clientul e supărat |
| 7 | Tools și agenți | Lecție | Ce poate face sistemul singur și cine aprobă |
| 8 | Concediul | Poveste | Predai munca și pleci |
| 9 | Context window | Lecție | Capitolul 2: ce ajunge la model |
| 10 | Biblioteca RAG | Lecție | Cum găsește pagina bună |
| 11 | Piesa greșită | Poveste | Deschizi sistemul și îl repari |
| 12 | O construiești de două ori? | Poveste | Frank vrea ce ai construit la Nora |
| 13 | Sună amândouă telefoanele | Poveste | Trei clienți, patru ore: cine așteaptă? |
| 14 | Schimbarea altcuiva | Poveste | Agenții au scris codul: ce te convinge să-l lansezi? |
| 15 | Cu ușile închise | Poveste | Cine află o propoziție privată, și cine chiar are nevoie de ea? |
| 16 | Un trimestru | Poveste | Ce ai de făcut din nou la fiecare magazin? |

## 4. Antrenamentul

Nu dispare nimic. Fiecare job apare după oprirea care îl pregătește, sub un buton „Antrenament”, închis la început. Pe card scrie că banii de acolo nu ajung în firma ta.

| După | Se deschide |
|---|---|
| Primele patru săptămâni | Negocierea de la Sky Travel, cele trei zile și săptămâna de la Frank |
| Ieri mergea | Harbor Hotel (contractul și criza), programele stricate de la Willow Vet |
| Concediul | Maple Dental, contractul „Patru clienți, o echipă”, firma de trei luni |
| Piesa greșită | Căutarea de la Nora, judecătorul de la Corner Books |

Cartierul 3D rămâne separat, ca o privire spre orașul care vine.

## 5. Regulile

- **Un singur buton mare**, cu numele faptei: „Deschide-ți firma”, „Răspunde la telefon”, nu „Mergi mai departe”.
- **Povestea merge înainte și dacă a ieșit prost.** Un episod terminat e terminat. O reușită e altceva și se arată separat.
- **O lecție se poate sări** cu „Mai târziu”. Rămâne pe drum, nebifată. Cine se blochează primește „Încă o dată”, „Un indiciu” și „Mai târziu”.
- **Nimic nu e încuiat de tot.** „Toate activitățile” deschide lista întreagă, ca azi.
- **Același final peste tot:** ce s-a întâmplat, ce ai învățat într-o propoziție, un buton spre pasul următor. Rejucarea e un buton mic.
- **Același cap de ecran:** unde ești pe drum, ajutorul, orașul.

## 6. Orașul

```text
Orașul tău                                   EN RO   AI Codex

   [desenul orașului: ce ai construit e colorat]

   ACUM                                          Oprirea 4 din 11
   Primele tale patru săptămâni
   Frank a fost mulțumit. Acum îți deschizi firma.
                                       [ Deschide-ți firma ]

   ✓ ✓ ✓ ● ○ ○ ○ ○ ○ ○ ○        Urmează: cum știi că merge și mâine?

   ▸ Antrenament (nimic nou)      ▸ Toate activitățile
```

Încape într-un ecran, fără derulare.

## 7. Cum se construiește

- **Drumul e o listă de date:** adresa, când e gata, de ce urmează, textul butonului, antrenamentul pe care îl deschide. Nu știe nimic despre desen. Orașul 3D de mai târziu folosește aceeași listă și luminează clădirea potrivită.
- **Salvările vechi rămân.** Drumul se calculează din ce e deja salvat. Se adaugă doar lecțiile amânate, cu versiunea 13.
- **Atenție la predarea firmei.** Drumul spre „Ieri mergea” și „Concediul” trebuie să treacă prin `answerPhone` și `packBags`, altfel jucătorul ajunge în altă firmă. Dacă niciun client nu poate suna, se oferă exemplul cu Nora.
- **Nivelurile nu mai cer ordinea 1–6.** De verificat fiecare text care presupune nivelul dinainte.

### Pașii

- [ ] **A. Drumul.** Lista, orașul nou, începutul la dimineața de la Frank, finalul comun la cele cinci episoade. Lecțiile intră pe drum, cu „Mai târziu”.
  Construit pe 26 decembrie 2026. Ce s-a hotărât pe parcurs:
  - Primul ecran e orașul, pentru toată lumea, cu un singur buton mare. La un joc nou scrie „Intră”, la dimineața de la Frank.
  - O dimineață ratată contează ca terminată. Finalul ei arată întâi repararea, apoi drumul.
  - „Mai târziu” apare numai la lecții. Lecțiile amânate revin la capătul drumului.
  - Antrenamentul apare după prima oprire, tot odată, într-o listă închisă. Deschiderea pe rând rămâne la pasul B.
  - „Toate opririle” ține locul listei „Toate activitățile”: rejucare, salt înainte, cartierul 3D și ștergerea jocului.
- [ ] **B. Antrenamentul.** Joburile se deschid pe rând. Același final și la ele.
  Construit pe 26 decembrie 2026. Ce s-a hotărât pe parcurs:
  - Lista „Antrenament” arată doar clienții deschiși, cu numărul celor noi. Sub ei scrie după ce episod vin următorii.
  - Nimic nu e încuiat: „Arată-i pe toți acum” îi deschide pe loc, iar adresele directe merg mereu.
  - Un job început nu se mai închide, nici într-o salvare veche. Nu se salvează nimic în plus.
  - Butoanele de sus dintr-un job arată numai joburile deschise, ca să nu ocolească ordinea.
  - Finalul unui episod spune ce clienți noi au apărut. Finalul unui job spune ce iei cu tine și următoarea oprire, fără motiv, care rămâne în oraș.
  - La programele stricate, „Alt program” rămâne butonul principal până sunt reparate toate trei.
- [ ] **C. Același cap de ecran** și aceleași cuvinte pentru progres peste tot.
  Construit pe 26 decembrie 2026, după încă o rundă cu Codex. Ce s-a hotărât pe parcurs:
  - Sus de tot e o bandă îngustă, aceeași pe orice ecran: unde ești („Povestea ta, oprirea 4 din 11”, „Lecție” sau „Antrenament”), ajutorul, AI Codex și orașul. Sub ea rămâne rândul jobului: titlul, banii, orele și pașii lui.
  - Ajutorul s-a mutat din colțul hărții în bandă. Eu îl voiam lângă problemă, Codex în antet. **Rămâne varianta lui:** cine s-a încurcat știe deja unde să caute.
  - La antrenament scrie sus că banii nu ajung în firma ta.
  - Butoanele care săreau de la un client la altul au dispărut din antet. Clienții se aleg din „Antrenament”, în oraș.
  - Cuvintele pentru progres sunt șase: nou, în lucru, gata, mai târziu, urmează, record. Cât de bine a ieșit se arată separat, cu numele faptei: „Gata. Reparate: 2 din 3”.

Versiunea 6 din [capitolul 2](chapter-2.md) așteaptă până după pasul A.

## 8. Cum știm că a ieșit

**Testele** parcurg drumul de la o salvare goală până la capăt: fiecare oprire duce la una singură, și după un eșec, și cu lecții sărite, și cu o salvare veche. Niciun final nu trimite înapoi la același episod ca buton principal.

**Un om** primește o salvare goală și nicio explicație. Joacă până la săptămâna 5, se oprește la mijloc și continuă a doua zi. După fiecare final, o singură întrebare: **„Ce crezi că urmează?”** Dacă răspunde fără să caute pe pagină, a ieșit.

## 9. Unde ne-am contrazis

- Eu am propus ca lecțiile să fie pași obligatorii. Codex a cerut să se poată sări, ca povestea să nu devină școală. **Rămâne varianta lui.**
- Codex ar lăsa lecțiile deoparte în prima versiune. **Rămân pe drum din pasul A:** fără ele, drumul are cinci opriri și lecțiile se pierd din nou jos pe pagină.
- Codex a găsit cel mai rău caz: finalul bun de la dimineață te trimite să o joci din nou.

## 10. De la capăt, oriunde

31 decembrie 2026, la cererea autorului. Fiecare lecție, episod, client și mod are în banda de sus butonul „De la capăt” (sub 1000 px lățime, doar semnul ↺). Întreabă întâi și spune ce se șterge.

- **Același început:** aceeași firmă, aceeași întâmplare. Pentru alta rămân butoanele de la final.
- **Rămân:** ce ai terminat, recordurile, stelele, indiciile cerute. Un client terminat și reluat apare în oraș tot „Gata”, iar ușa următorului rămâne deschisă.
- **Excepții:** la Frank se reia toată săptămâna, fiindcă cele trei zile au un singur plan. La programele stricate se reia doar programul deschis. În cartier se reia doar orașul deschis. Cariera fără sfârșit începe cu alte firme.
- „Ia jocul de la capăt”, jos în oraș, șterge ca înainte toată povestea.
