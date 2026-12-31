# F11, noi am făcut asta?

- **Data:** 31 decembrie 2026
- **Stare:** plan, cu un [wireframe jucabil](../design/wireframe-fde-was-it-us.md). Construit și jucabil la `#/harbor`; autorul nu l-a jucat încă.
- **Se leagă de:** [simulatorul FDE](fde-simulator.md). Vine după [La jumătatea drumului](fde-halfway.md).
- **Cine a contribuit:** două runde cu Codex (`gpt-6.3-astra`), doar pe idei. A primit planurile, regulile din cod, [manualul FDE](https://github.com/lilyanAhmetoglu/fde-interview-handbook), [cursul Microsoft](https://github.com/microsoft/generative-ai-for-beginners), [OpenTTD](https://github.com/OpenTTD/OpenTTD) și [Unknown Horizons](https://github.com/unknown-horizons/unknown-horizons).

Firma, oamenii și cifrele sunt inventate pentru joc.

## 1. Întrebarea

Clientul are de trei luni un asistent care scrie ciorne de răspuns. Timpul pe cerere a scăzut de la 10 minute la 8. Trebuie hotărât dacă plătește încă un an.

> **Ce s-ar fi întâmplat fără el?**

Până acum verificai dacă sistemul merge. Aici merge. Nu știe nimeni dacă de la el vine câștigul.

## 2. De ce asta și nu altceva

În joc nu există nicăieri o comparație cu „fără AI” pe care jucătorul s-o construiască singur. Un FDE care nu poate deosebi o lansare reușită de un rezultat reușit recomandă prostii scumpe.

| Varianta | De ce nu acum |
|---|---|
| Autorul joacă întâi F1–F10 | Codex o pune iar pe primul loc. Autorul a cerut planul; vezi [riscurile](#10-riscuri) |
| Fine-tuning sau RAG: „îl înveți sau îi spui?” | Patru sertare în care pui probleme, deci o rețetă de memorat. Contractul de planificare atinge deja ideea |
| Proba de interviu | Seamănă cu Redwood Print |
| Același adevăr, spus la trei oameni | Bun ca final al unui client existent |

## 3. Clientul: Harbor Appliances

Repară electrocasnice. 24 de oameni în patru echipe răspund la două feluri de cereri: **piese de schimb** (simple) și **reclamații** (grele).

| Omul | Ce spune | Ce știe |
|---|---|---|
| Dana, finanțe | „Raportul zice că am economisit 864 de ore. Semnez?” | Cât costă licența și când expiră |
| Luis, șef de tură | „Echipele nu seamănă între ele. Nu mi le amesteca oricum.” | Cine e nou, cine lipsește, ce se lucrează întâi |
| June, reclamații | „Eu îi salvez ciornele bune. Le folosim toți.” | Ce s-a copiat din asistent și unde a ajuns |

864 de ore înseamnă 25.920 de cereri a câte două minute. Socoteala e corectă, concluzia nu e dovedită. Pe ecran apar ore, nu bani: orele libere nu devin singure bani, iar o sumă în dolari ar avea răspunsul gata înainte să atingi ceva.

## 4. Clipa de ținut minte

Cifra e verde: 10 minute, apoi 8. Desparți cererile după fel. La piese s-a lucrat mai **încet**. La reclamații, tot mai încet. Media a scăzut fiindcă o rechemare de produse a adus un val de cereri simple.

Dana: „Bine. Atunci îl opresc?”

**Nici acum nu știi.** Oamenii puteau fi și mai înceți fără el. În altă firmă scăderea rămâne și după ce desparți cererile, și tot nu e o dovadă.

## 5. Ce faci cu mâinile

1. **Desparți trecutul.** Tragi de săptămânile vechi și le împarți după felul cererii, după echipă sau după om. Vezi din ce e făcută media. Trecutul poate dărâma o poveste, dar nu poate dovedi una.
2. **Întrebi pe cei din tură,** contra ore. Afli două-trei lucruri din cinci, nu toate.
3. **Împarți accesul** pe un orar adevărat: patru echipe, zece zile, șase oameni cu nume în fiecare, cu vechime, absențe și de lucru. Alegi cine intră, cine rămâne fără și dacă se schimbă în a doua săptămână. Poți cere ca în alegerea ta să se tragă la sorți.
4. **Vezi ce compari de fapt,** înainte să pornești: 180 de cereri de piese față de 194; șase oameni cu vechime față de doi; patru oameni care împart șabloane peste linie. Repari o diferență și apare alta. Arată doar ce ai aflat deja.
5. **Spui la ce te aștepți** dacă asistentul nu ajută deloc. Apoi rulează cele două săptămâni.
6. **Hotărăști** pentru fiecare fel de cereri și compui o frază pentru Dana.

Nu există butoane numite „test A/B”, „grup de control” sau „randomizare”. Termenii apar la sfârșit, lângă ce ai făcut deja.

## 6. Ce poate strica o comparație

Cinci lucruri, toate se pot afla. Fiecare firmă are altă combinație.

| Ce se întâmplă | Ce face diferenței |
|---|---|
| **Șabloane:** o ciornă bună e salvată și folosită și de cei fără asistent | O face prea mică |
| **Obișnuință:** cine a lucrat cu el lucrează la fel și după | O face prea mică |
| **Coada:** cererile cu asistent se termină întâi, celelalte așteaptă și cer reveniri | O face prea mare. Câștigul e luat de la vecin, nu făcut |
| **Echipele** trec prin lucruri diferite: oameni noi, un șef schimbat | O mută în orice parte |
| **Săptămânile** nu seamănă: o rechemare, o sărbătoare | O mută în orice parte |

Efectele apar din munca simulată, cerere cu cerere. Nu sunt un plus sau un minus lipit de un fel de a împărți.

**Cât s-a scurs nu primești gratis.** Că oamenii împart șabloane nu spune și cât. Poți număra răspunsurile celor fără acces care conțin text de la asistent, contra ore. Fără numărătoare știi doar direcția: dacă diferența e prea mică din cauza șabloanelor și tot se vede, asistentul ajută măcar atât.

## 7. De ce e despre AI

Cu o tastatură nouă, jocul ar trebui să fie altul. Aici ce scrie asistentul **rămâne în firmă**:

- Ciornele lui sunt deja în șabloanele tuturor. După trei luni, nu mai poți măsura „o firmă care nu l-a avut niciodată”.
- De aceea întrebarea de plătit nu e „ne-a ajutat?”, ci **„ce mai aduce accesul de aici încolo?”** Răspunsurile pot fi opuse.
- Și greșelile rămân. Un paragraf vechi despre garanție, scris de asistent în octombrie, circulă și la cei care nu îl mai au.

Deci sunt patru hotărâri, nu două: îl păstrezi pentru tot, îl păstrezi pentru un fel de cereri, îl oprești și lași șabloanele, îl oprești și le cureți.

## 8. Ce vezi la final

Trei judecăți separate, neadunate:

1. **Comparația.** Putea ea să răspundă la întrebare?
2. **Fraza.** A spus Dana mai mult decât s-a văzut?
3. **Hotărârea.** Ce a costat sau a adus anul următor?

Adevărul apare ultimul. Lângă el, aceeași comparație rulată în alte două săptămâni posibile, de mai multe ori. Așa vezi dacă ai avut noroc. **O comparație bună poate da un rezultat prost,** iar jocul nu te ceartă pentru asta. Nici nu te laudă pentru o ghicire.

„Nu se poate spune” e un răspuns bun când e adevărat. Dana tot trebuie să hotărască, iar un an de ajutor pierdut se vede.

Ultima întrebare: **„Timpul a scăzut cu 20% de când am pornit. Cum afli dacă de la noi e?”**

## 9. Ce am verificat

Patru calcule de probă, aruncate după aceea. 32 de firme, câte 25 de perechi de efecte adevărate. 0% înseamnă că semnezi fără să verifici, 100% cel mai bun fel de a împărți în firma aceea.

| Calculul | Ce a ieșit | Ce am schimbat |
|---|---|---|
| Patru feluri de a împărți, cu efecte întârziate | Tragerea la sorți pe cereri era cea mai bună în 24 din 32 | Regula era prea blândă cu ea |
| Șabloanele ating și cererile | 40 din 64, dintre care 32 din cauza efectelor întârziate | Efectele întârziate, scoase: două greșeli se anulau între ele |
| Jucătorul corectează din cap scurgerea | Pe cereri: 94% în medie, 79% în cea mai grea firmă | O singură direcție a greșelii nu ajunge |
| Apare și coada, cu greșeala în sens opus | Tabelul de mai jos | Rămâne |

| Cum împarți | În medie | În cea mai grea firmă | Cea mai bună în |
|---|---:|---:|---:|
| Pe cereri | 71% | 28% | 8 din 32 |
| Pe oameni | 72% | 26% | 6 din 32 |
| Pe echipe | 76% | 37% | 11 din 32 |
| Pe rând, câte o săptămână | 60% | 13% | 7 din 32 |

Cine află două lucruri potrivite ajunge la 85–93%. Patru săptămâni în loc de două nu au meritat niciodată, deci durata nu e o alegere.

**Ce nu dovedesc cifrele:**

- **Împărțirea pe echipe e la mai puțin de 10% de cea mai bună în 56% din firme.** Prea des. E problema principală de rezolvat la reguli.
- Jucătorul din calcul știa cam cât să corecteze. Codex a numit asta, pe drept, clarviziune. În joc trebuie numărat.
- Efectele erau adăugate din afară, nu ieșite din muncă simulată. Orarul, greșelile din șabloane și cele patru hotărâri nu au fost socotite.

## 10. Riscuri

- **Zece părți FDE construite și niciuna jucată de autor.** A unsprezecea nu spune dacă primele zece sunt clare.
- **Un tabel de memorat:** „șabloane, deci pe echipe”. Orarul cu oameni adevărați trebuie să-l strice: patru echipe sunt puține, iar una are doar oameni noi.
- **Lecție de statistică.** Semnul: jucătorul caută formula, nu omul care știe ce s-a întâmplat.
- Un orar cu 24 de oameni și zece zile e greu de pus pe un telefon. Prima încercare: patru rânduri, câte o echipă, care se deschid.
- „Nu se poate spune” poate deveni răspunsul sigur. Trebuie să coste, fără pedeapsă pusă cu mâna.

## 11. Prin ce diferă de ce avem

| Cel mai apropiat | Ce făceai acolo | Ce e nou aici |
|---|---|---|
| [Pilotul](fde-pilot.md) | Găseai munca pe care n-o număra nimeni | Munca e numărată bine, dar nu știi de la ce s-a schimbat |
| [Westbridge](fde-what-counts-as-right.md) | Hotărai ce înseamnă corect | Măsura e clară, comparația lipsește |
| [Un trimestru](one-quarter.md) | Jocul îți dădea lumea fără tine | O construiești tu și poate ieși strâmbă |

## 12. Prima bucată

Un wireframe de zece minute: patru echipe, două săptămâni, două feluri de cereri, trei necunoscute (șabloane, echipe diferite, coada), două firme.

| Minutul | Ce se întâmplă |
|---|---|
| 0:00 | Dana: „864 de ore. Semnez?” |
| 0:30 | Desparți media. Ambele feluri de cereri merg mai încet |
| 1:00 | „Atunci îl opresc?” Nu poți răspunde |
| 1:30 | June îți arată un șablon scris de asistent, la cineva fără acces |
| 2:00 | Orarul e gol. Cine rămâne fără? |

**Mă opresc dacă:**

- din cifrele vechi se poate citi efectul adevărat;
- același orar merge în amândouă firmele;
- „nu se poate spune” nu costă nimic;
- cineva cu dovezi bune și ghinion se simte pedepsit;
- fără șabloane rămase de la asistent, hotărârile ar fi aceleași.

## 13. Ordinea

- [ ] **Autorul joacă** măcar două din cele zece părți. Poate schimba planul ăsta cu totul.
- [x] **F11a. Wireframe jucabil,** în artefactul comun: [ce conține](../design/wireframe-fde-was-it-us.md).
- [x] **F11b. Regulile și testele,** în `src/sim/harbor.ts`. Vezi [ce a ieșit](#15-regulile-ce-a-ieșit).
- [x] **F11c. Ecranul, salvarea, două limbi,** la `#/harbor`. Vezi [ce s-a schimbat](#16-ecranul-ce-s-a-schimbat).

**Ce trebuie să dovedească testele:**

- cifrele vechi nu spun niciodată adevărul, nici desfăcute;
- niciun fel de a împărți nu e cel mai bun în mai mult de o treime din firme și nici aproape de cel mai bun în mai mult de jumătate;
- cine folosește doar ce se vede îi bate pe cei cu obiceiuri;
- aceleași dovezi primesc aceeași judecată, oricare ar fi adevărul ascuns;
- un asistent bun poate ieși prost într-o comparație cinstită, și invers;
- fiecare din cele patru hotărâri e undeva cea mai bună;
- „nu se poate spune” peste tot pierde, fără o pedeapsă adăugată;
- scurgerea și coada ies din munca simulată;
- tot ce hotărăște se poate afla înainte;
- un text nu numește ce strică orarul, dacă jucătorul nu a aflat.

## 14. Unde m-a corectat Codex

| Ce propuneam | Ce a rămas |
|---|---|
| Reînnoirea e vineri | Nu mai e timp de nicio comparație. Două săptămâni în plus, plătite |
| Patru butoane: pe cereri, oameni, echipe, săptămâni | Un orar cu oameni, din care vezi ce compari |
| Corectezi scurgerea din cap | Doar dacă ai numărat-o |
| „Ce s-ar fi întâmplat fără el?” până la capăt | La jumătate afli că nu se mai poate măsura. Rămâne „ce mai aduce de aici încolo?” |
| „Am economisit 400.000 $” | Ore. Suma avea răspunsul gata |
| Jocul merge pentru orice unealtă | Textele asistentului rămân în firmă, cu tot cu greșeli |
| La final, dreptate după adevăr | Comparația, fraza și hotărârea se judecă separat |

Greșeala în sens opus, coada care ia timp de la vecin, a venit din calcule: fără ea, un singur fel de a împărți ajungea la 94%.

## 15. Regulile: ce a ieșit

31 decembrie 2026. Sunt 100 de firme. Ce scutește asistentul și ce strică comparația se trag la sorți separat, deci unul nu îl trădează pe celălalt.

**Cum merge:**

- Ai **două întrebări înainte** de cele două săptămâni și **una după**. După poți și număra ciornele copiate.
- În fiecare firmă se întâmplă între unu și trei din cele cinci lucruri din [secțiunea 6](#6-ce-poate-strica-o-comparație).
- Obișnuința ține o săptămână. De aceea poți lăsa pe cineva două săptămâni fără asistent și compara doar a doua.
- Poți scoate din comparație o echipă sau o săptămână a ei. Munca se face oricum, iar costul se numără.
- „Trage la sorți” dă mereu aceeași împărțire, ca să nu tragi până îți place.
- Ce poate spune proba se socotește din orar, din diferență și din ce ai aflat. Pentru ce nu ai întrebat se ia tot ce s-a văzut la alte firme.

**Ce au arătat măsurătorile.** 0% înseamnă că hotărăști fără probă, 100% că hotărăști mereu bine, oricare ar fi adevărul.

| Cum joci | În medie | În cea mai grea firmă |
|---|---:|---:|
| Mereu trageri la sorți în echipă | 46% | −13% |
| Mereu o săptămână cu, una fără | 46% | −13% |
| Mereu două echipe cu, două fără (cea mai bună pereche) | 74% | 6% |
| Mereu echipe pe rând (cea mai bună pereche) | 73% | 7% |
| Întrebi de ciorne și obișnuință, apoi alegi orarul | 90% | 72% |
| Întrebi de obișnuință și coadă, apoi alegi orarul | 90% | 62% |

- Niciun orar fix nu e cel mai bun în mai mult de 19% din firme.
- Aceleași două întrebări duc la patru feluri de orar, după răspuns.
- În partide întregi, cine joacă atent pierde 21 de ore pe an față de cel mai bun. Cine semnează pentru tot pierde 354, cine oprește tot, 359.
- În acele partide, 102 din 200 de propoziții spun ceva adevărat, 98 spun „nu se poate spune” și niciuna nu greșește.

**Ce a schimbat Codex după ce a citit codul:**

| Ce a spus | Ce am făcut |
|---|---|
| Munca din săptămânile necomparate dispărea din cost | Se numără toată |
| Cele 40 de alte săptămâni foloseau numărătoarea din prima | Fiecare are numărătoarea ei |
| Nesiguranța nu ținea cont de copiat și de coadă, care sunt și ele noroc | Ține cont |
| Testele măsurau o aproximare, nu jocul | Sunt și partide întregi, de la prima întrebare la hotărâre |

**Ce rămâne slab:**

- **Un orar fix e aproape de cel mai bun în exact 50% din firme,** adică la limita pusă în secțiunea 13. Loc de reglat nu mai e mult.
- Obișnuința e în amândouă perechile de întrebări care ies cel mai bine.
- Numărătoarea ciornelor e rareori cea mai bună folosire a orei de după.
- „Nu se poate spune” iese la aproape jumătate din propoziții. E cinstit, dar poate obosi. Ecranul trebuie să arate din ce e făcută nesiguranța.
- Jucătorii din teste sunt programe. Nu arată dacă un om înțelege.

## 16. Ecranul: ce s-a schimbat

31 decembrie 2026. Ecranul urmează wireframe-ul, cu aceste diferențe:

- **Orarul** are butoane pentru toate echipele deodată: toți, nimeni, trage la sorți, cealaltă jumătate. Fiecare echipă poate fi scoasă din comparație pe săptămâni.
- **Ce compari** e un tabel cu cele două părți, numărate. Nu spune dacă e bine sau rău.
- **Intervalul se desface în cinci pași:** ce ai văzut, ce poate face întâmplarea, ce poate veni din altă parte, ce rămâne ascuns, ce iese. Așa se vede de ce „nu se poate spune”.
- **La final,** fiecare propoziție stă lângă intervalul pe care se sprijină.
- Ce ai răspuns la „ce spune asta?” se șterge când afli ceva nou, fiindcă era despre alte dovezi.

Codex a citit ecranul și a găsit șase probleme, toate reparate. Cea mai importantă: finalul spunea că orice punct departe de adevăr e vina planului, deși întâmplarea împrăștie și ea punctele.

**Verificat:** două partide întregi pe fiecare dintre patru mărimi (1440, 1280, 768 și 375), cu reîncărcare la final, în cele două limbi. **Neverificat:** un om, un telefon adevărat.
