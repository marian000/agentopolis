# F10, la jumătatea drumului

- **Data:** 31 decembrie 2026
- **Stare:** plan, cu un [wireframe jucabil](../design/wireframe-fde-halfway.md). Regulile și ecranul nu sunt începute.
- **Se leagă de:** [simulatorul FDE](fde-simulator.md). Vine după [Ce înseamnă „corect”?](fde-what-counts-as-right.md).
- **Cine a contribuit:** două runde cu Codex (`gpt-6.3-astra`), doar pe idei. A primit planurile, regulile din cod, [manualul FDE](https://github.com/lilyanAhmetoglu/fde-interview-handbook), [cursul Microsoft](https://github.com/microsoft/generative-ai-for-beginners), [OpenTTD](https://github.com/OpenTTD/OpenTTD) și [Unknown Horizons](https://github.com/unknown-horizons/unknown-horizons).

Firma, oamenii și cifrele sunt inventate pentru joc.

## 1. Întrebarea

Un agent face mai mulți pași în programe diferite. Fiecare pas reușește. Se oprește la jumătate, iar omul rămâne fără cameră.

> **Ce trebuie să fie adevărat în orice clipă în care agentul s-ar putea opri?**

Până acum verificai un răspuns, o acțiune sau o dovadă. Aici fiecare acțiune e bună, dar drumul dintre ele poate lăsa pe cineva pe dinafară.

## 2. De ce asta și nu altceva

| Varianta | De ce nu acum |
|---|---|
| Nimic nou: autorul joacă, apoi reparăm | Codex o pune din nou pe primul loc. Autorul a cerut planul, deci îl scriu; vezi [riscurile](#10-riscuri) |
| Modelul e scos din uz de furnizor | Reluarea de la Summit, cu alt motiv |
| Ce are voie agentul să țină minte despre un client | Aproape de „a cui e informația”, de la Keystone |
| Proba de interviu | Seamănă cu Redwood Print |
| Același adevăr, spus la trei oameni | Bun ca final al unui client existent |

## 3. Clientul: Bluebird Travel

Mută călătorii de afaceri de pe o zi pe alta. Agentul ia un loc nou în avion, renunță la cel vechi, mută hotelul și îi scrie călătorului.

| Omul | Ce spune | Ce știe |
|---|---|---|
| Paula, operațiuni | „Agentul scrie *Completed*. De ce sună oamenii?” | Ce a promis clienților |
| Ray, tura de noapte | „Eu îi culeg de prin aeroporturi.” | Unde rămân oamenii blocați |
| Călătorul | „De ce mi-ați anulat camera din seara asta?” | Ce a făcut după ce a primit mesajul |

## 4. Clipa de ținut minte

Nina primește mesajul: „Locul tău e pe zborul de la 18:40, de pe celălalt aeroport.” E adevărat, locul e rezervat. Pleacă cu taxiul. Hotelul refuză, iar agentul dă totul înapoi, frumos, pas cu pas. Ambele rezervări se puteau anula. Taxiul, nu.

**Și un mesaj schimbă lumea.**

## 5. Ce faci cu mâinile

Două mișcări noi. Nu aranjezi pașii și nu desenezi o schemă.

1. **Tragi de fir.** Muți un cursor pe linia timpului și oprești agentul în orice minut sau faci o rezervare să fie refuzată. Trei rânduri arată, la minutul acela:
   - ce are de gând agentul;
   - ce e rezervat de fapt;
   - ce crede călătorul.
2. **Scrii promisiuni** care trebuie să țină în *fiecare* clipă. Agentul își caută singur drumul printre ele, iar linia timpului se redesenează:
   - are mereu un loc în avion;
   - are mereu unde să doarmă în seara asta;
   - i se spune doar ce nu se mai schimbă;
   - nimic fără întoarcere înainte ca un om să spună da.

Uneori agentul răspunde: **„Nu pot face asta în siguranță.”** E un rezultat calculat, nu o eroare. Cererea ajunge la Ray.

3. **Afli, contra ore,** cât ține compania un loc, cât durează de fapt un „da”, ce s-a refuzat luna trecută, ce au făcut oamenii după mesaj.
4. **Hotărăști** ce pornește luni și spui câți vor suna.

## 6. De ce nu sunt patru bife

Riscul cel mare: „puține locuri, deci bifez locul”. Promisiunile trebuie să se încurce între ele, prin timp:

| Cine | Ce se încurcă |
|---|---|
| Elena | Ții locul de azi până prinzi unul mâine. Între timp se vinde ultima cameră de lângă aeroport. Promisiunea despre loc strică promisiunea despre pat |
| Marco | Locul se ține 45 de minute, aprobarea vine într-o oră. Le împaci doar cu un bilet care se poate returna, la preț dublu |
| Nina | Mesajul trimis devreme, despre ceva adevărat, o pune pe drum |

**Fiecare promisiune are un preț:** reducerea se dă doar dacă renunți întâi la locul vechi; camera veche se plătește dacă nu o eliberezi azi; cine nu primește nicio veste pleacă după planul vechi; „da”-ul vine într-o oră sau în opt.

**O obligație a firmei nu se negociază.** Fiecare Bluebird are una scrisă în contract, alta de la o firmă la alta. Tu alegi doar câtă protecție cumperi în plus. Altfel jocul ar învăța că poți lăsa pe cineva pe drumuri dacă iese mai ieftin.

**A doua firmă o contrazice pe prima.** În prima înveți să ții locul vechi până îl ai pe cel nou. În a doua, compania schimbă locurile dintr-o mișcare, dar zborul ieftin pleacă de pe alt aeroport și hotelul rămâne la 60 de kilometri. Ții ambele rezervări și omul tot nu are unde dormi.

## 7. Ce vezi la final

Trei rezultate separate, neadunate:

1. **Călătorii mutate.**
2. **Oameni lăsați mai rău decât înainte,** fiecare cu minutul în care s-a oprit totul.
3. **Muncă pentru Ray,** cu tot cu cererile pe care agentul le-a refuzat.

Ultima întrebare: **„Un agent face cinci pași în trei programe. Ce întrebi înainte să-l pornești?”**

## 8. Ce spune jocul deschis

- **O propoziție nu ține un agent în frâu.** Agentul propune un pas, iar un program obișnuit verifică promisiunea înainte să-l lase să treacă. Pe ecran cele două se văd separat.
- Agentul din joc știe toate acțiunile și prețurile. Unul adevărat poate înțelege greșit, poate rata un drum și poate alege altfel a doua oară.
- „Completed” e scris de agent. Nu e o dovadă.
- Banii, orele și șansele sunt inventate.

## 9. Ce am verificat

Trei calcule de probă, aruncate după aceea. 0% înseamnă agentul fără promisiuni, 100% cel mai bun set pentru cine știe totul.

| Calculul | Cel mai bun set fix | Ce am schimbat |
|---|---:|---|
| Tu aranjezi pașii, 192 de firme | 19% | Bun ca cifre, dar era o schemă de desenat. Scos după critica lui Codex |
| Agentul își caută drumul, promisiuni gratuite, 192 de firme | 92% | Aceleași promisiuni câștigau peste tot. Aruncat |
| Fiecare promisiune are un preț, 128 de firme | 62% | Rămâne |

Pentru al treilea, 16 seturi de promisiuni și 16 drumuri găsite de agent:

| Cum joci | În medie | În cele mai grele 10% |
|---|---:|---:|
| Cel mai bun set fix | 62% | −23% |
| Toate cele patru promisiuni | 55% | −39% |
| Afli un singur lucru | 63–76% | — |
| Afli două lucruri | 74% de obicei, 86% cele mai bune | — |
| Afli trei lucruri | 81% de obicei, 91% cele mai bune | — |

Fiecare set e undeva cel mai bun; cel mai des în 24 din 128 de firme. Prudența totală nu câștigă.

**Ce nu dovedesc cifrele:** calculul al treilea nu are încurcăturile din secțiunea 6, nici obligația din contract, nici un agent care refuză. Tocmai ele trebuie să țină jocul în viață, deci se măsoară din nou la reguli.

## 10. Riscuri

- **Nouă părți FDE construite și niciuna jucată de autor.** Codex cere să joci măcar construcția și Keystone înainte de altă problemă cu integrări.
- **Poate ajunge un simulator de sisteme distribuite cu eticheta AI.** Semnul: dacă înlocuiești agentul cu o listă fixă de pași, jocul rămâne același.
- **Drumurile pot fi desenate dinainte.** Agentul trebuie să le caute cu adevărat.
- Trei rânduri pe o linie a timpului sunt greu de pus pe un telefon.

## 11. Prin ce diferă de ce avem

| Cel mai apropiat | Ce făceai acolo | Ce e nou aici |
|---|---|---|
| [Construcția](fde-construction.md) | O singură operație și răspunsul ei pierdut | Mai multe operații reușite, care împreună strică ceva |
| [Keystone](fde-on-whose-word.md) | Cine are voie să hotărască | Ce rămâne adevărat cât timp se hotărăște |
| [Uși închise](closed-doors.md) | Ce iese dintr-un mesaj | Promisiunea trebuie să țină în fiecare minut |

Întrebarea „programul nu a răspuns, a făcut sau nu?” rămâne la construcție. Aici nu se repetă.

## 12. Prima bucată

Un wireframe de zece minute: un călător, două zboruri, două hoteluri, trei promisiuni, o aprobare care întârzie, două firme. Linia timpului cu cele trei rânduri, un refuz și o oprire. Fără săptămână adunată.

| Minutul | Ce se întâmplă |
|---|---|
| 0:00 | „Zborul meu e mâine. De ce mi-ați anulat camera din seara asta?” Log-ul agentului: *Completed* |
| 0:30 | Deschizi ce e rezervat. Zborul nou există. Camera, nu |
| 1:00 | Reiei drumul și îl oprești imediat după ce a renunțat la cameră |
| 1:30 | Scrii prima promisiune. Agentul ia alt drum, iar acum pierde altceva |

**Mă opresc dacă:**

- același set de promisiuni merge în amândouă firmele;
- trasul de fir arată o animație hotărâtă dinainte;
- nu poți spune de ce o reluare „reușită” a lăsat pe cineva mai rău;
- fără agent, hotărârile tale ar fi aceleași.

## 13. Ordinea

- [ ] **Autorul joacă** măcar construcția și Keystone. Poate schimba planul ăsta cu totul.
- [x] **F10a. Wireframe jucabil,** în artefactul comun. Are patru călători, nu doi. Ce a rămas slab e notat în [document](../design/wireframe-fde-halfway.md).
- [ ] **F10b. Regulile și testele.**
- [ ] **F10c. Ecranul, salvarea, două limbi.**

**Ce trebuie să dovedească testele:** agentul găsește singur drumul și respectă promisiunile în fiecare minut; „nu pot” apare doar când chiar nu există drum; niciun set fix nu e cel mai bun în mai mult de o treime din firme; toate promisiunile deodată nu câștigă; o promisiune schimbă valoarea alteia; un singur lucru aflat nu dă de gol tot setul; obligația din contract, încălcată, nu câștigă niciodată; tot ce hotărăște se poate afla înainte; un text nu numește promisiunea care lipsește.

## 14. Unde m-a corectat Codex

| Ce propuneam | Ce a rămas |
|---|---|
| „S-a oprit. Ce s-a întâmplat deja?” | „Ce trebuie să fie adevărat când se oprește?” Prima întrebare e deja la construcție |
| Pui pașii în ordine și tragi linia fără întoarcere | Fiecare angajament devine fără întoarcere la alt minut. Ordinea o caută agentul |
| Alegi ce faci când nu vine răspunsul | Scos |
| Patru programe, plata separat | Două: avion și hotel. Banii vin din condițiile rezervării |
| Un mesaj adevărat e sigur | Mesajul îl pune pe om pe drum |
| Orice protecție se poate vinde pentru bani | O obligație pe firmă nu se negociază |

Promisiunile în locul pașilor sunt ideea mea, după obiecția lui că jocul ar fi același fără agent.
