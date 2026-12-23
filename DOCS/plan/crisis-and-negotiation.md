# Criza pe viu și negocierea

- **Data:** 23 decembrie 2026
- **Stare:** construite pe 23 decembrie 2026, la cererea autorului, înainte să fie jucate etapele 6 și 7. Se bifează după ce le joacă. Ecranele: `#/incident` și `#/deal`.
- **Locul în plan:** etapa 8 din [extindere](strategy-expansion.md), înaintea [firmei](business.md)
- **Discutat cu:** Codex (GPT-6.3-Astra), mai multe runde, doar pe idei și ca jucător

## 1. Ce lipsește azi

În contracte te pregătești, dai drumul și privești. Nu hotărăști nimic în timpul unei crize. Clientul vine cu cererea gata făcută, iar tu nu poți discuta ce promiți.

Ordinea: întâi criza, apoi negocierea. Criza folosește lucruri care există deja la Harbor Hotel. Negocierea mai are nevoie de o rundă de design.

## 2. Criza: „The phone rings”

Harbor Hotel sună: oaspeții nu mai pot rezerva. Aceeași plângere poate avea trei cauze:

| Cauza | Ce se vede în dovezi | Reparația |
|---|---|---|
| Versiunea nouă a crăpat | Pică doar grupurile mari, toate pe versiunea nouă | Înapoi la versiunea veche |
| Modelul din afară nu răspunde | Pică toate, după 40 de secunde | Modelul de rezervă |
| Calendarul a schimbat formatul datei | Rezervarea reușește, dar în ziua greșită | Repari apelul, durează două sferturi |

**Timpul.** Patru sferturi de oră. Ceasul merge doar când hotărăști. Stresul vine din urmări, nu dintr-un cronometru, ca jocul să meargă și cu tastatura, și fără grabă.

**În fiecare sfert alegi două lucruri:**

1. **Ce face echipa:** caută cauza, revine la versiunea veche, trece pe modelul de rezervă sau repară calendarul. O schimbare greșită costă 40 de credite ca s-o anulezi.
2. **Ce face hotelul între timp:** ține rezervările deschise, le mută la recepție sau le oprește. Întrebarea vine de la client: „Should we stop taking bookings?”

**Dovezile nu dau răspunsul.** Vezi o rezervare picată și una reușită, una lângă alta: ora, versiunea, răspunsul calendarului. Tu tragi concluzia. Jocul nu scrie nicăieri „cauza este…”.

**Înainte să anunți că s-a rezolvat**, poți trimite o rezervare de probă prin tot sistemul, până la confirmarea din calendar. E gratis și jocul nu ți-o amintește. Dacă anunți prea devreme, hotelul redeschide și pierderile continuă.

**După criză** ai două ore pentru ce previne data viitoare: o alarmă, lansarea la 1 din 10, o rezervare de probă în fiecare noapte (câte o oră) sau modelul de rezervă pornit singur (două ore). Vezi prognoza lunii următoare înainte să alegi, iar apoi joci telefonul care vine.

### Ce înveți

- Întâi limitezi paguba, în timp ce cauți cauza.
- „S-a schimbat ceva acum cinci minute” e un indiciu, nu o dovadă.
- O reparație fără verificare e o presupunere.
- Îi spui clientului ce știi, ce nu știi și ce are de hotărât.

Întrebarea de interviu: „Sistemul a picat într-o sâmbătă. Ce faci în primele 15 minute?”

### Cifrele

Inventate pentru joc. Vin 4 rezervări pe sfert marțea și 20 sâmbăta.

| Cauza | Cât pică | Pagubă la o rezervare picată |
|---|---|---:|
| Versiunea nouă | 30% | 10 |
| Modelul | 100% | 10 |
| Calendarul, zi greșită | 50% | 25 |

Recepția costă 30 pe sfert și preia 12 rezervări. Oprirea costă 6 pentru fiecare oaspete trimis acasă.

Modelul de rezervă și repararea calendarului durează două sferturi, revenirea la versiunea veche unul singur.

Sunt patru apeluri. Fiecare are alte indicii, deci alte șanse pentru fiecare cauză. Tabelul arată pierderea medie dacă după prima mutare joci perfect:

| Apelul | Șanse: versiune / model / calendar | Cea mai bună primă mutare | Dacă întâi cauți |
|---|---|---|---:|
| Sâmbătă, versiune de ieri | 20 / 40 / 40 | Cauți, recepția preia: **199** | 199 |
| Sâmbătă, versiune de acum câteva minute | 80 / 10 / 10 | Revii la versiunea veche, rezervările deschise: **76** | 90 |
| Sâmbătă, compania modelului anunță probleme | 10 / 80 / 10 | Treci pe rezervă, recepția preia: **144** | 206 |
| Marți, 4 rezervări pe sfert | 20 / 40 / 40 | Cauți, rezervările oprite: **43** | 43 |

- Protecția bună diferă: marțea oprești, sâmbăta muți la recepție.
- Să cauți cauza nu mai e răspunsul la toate. Cu un indiciu puternic, întâi acționezi, apoi verifici.

Pregătirea pentru luna următoare, tot ca pierdere medie:

| Prognoza | Fără pregătire | Alarma | Lansare la 1 din 10 | Probă în fiecare noapte | Rezerva pornită singură | Cel mai bine |
|---|---:|---:|---:|---:|---:|---|
| Luna aglomerată: modelul e probabil problema | 148 | 89 | 119 | 107 | **39** | Rezerva, două ore |
| Hotelul schimbă calendarul | 159 | 83 | 117 | 38 | 123 | Alarma și proba de noapte: **14** |

Cauza e aleasă din seed. Raportul arată media mutării tale lângă cea mai bună medie, ca o partidă cu noroc să nu pară o hotărâre bună.

## 3. Negocierea: „What do you promise?”

Sky Travel cere totul: orice întrebare, 98 din 100 corecte, gata vineri.

**Nu se negociază prețul**, din același motiv ca la firmă: ar fi o înmulțire. Se negociază trei lucruri: ce intră în proiect, ce promiți și când livrezi.

1. **Asculți.** În prima discuție sunt indicii despre ce contează de fapt pentru client.
2. **Întrebi.** Ai două întrebări din cinci. Ele spun ce îi trebuie clientului. Nu deschid oferte: tot ce se poate oferi e pe masă de la început.
3. **Propui.** Clientul acceptă, refuză sau vine cu o contraofertă. Ai două runde.
4. **Livrezi.** Promisiunea se joacă pe hartă, ca un contract obișnuit.

Doi directori cer același termen din motive diferite:

| Directorul | De ce vineri | Ce ar accepta | Ce cere în schimb |
|---|---|---|---|
| Primul | Vine consiliul de administrație în vizită | O demonstrație vineri, lansarea mai târziu | Demonstrația să treacă prin anulări reale |
| Al doilea | Vine furtuna, mii de zboruri anulate | Doar schimbarea zborurilor vineri, restul la oameni | Oamenii să știe din timp câte cazuri primesc |

Aceeași ofertă e bună la unul și proastă la celălalt. Așa întrebările schimbă hotărârea.

### Ce înveți

- Cererea clientului nu e nevoia lui.
- „98 din 100” nu înseamnă nimic până nu stabiliți împreună pe ce cazuri se măsoară. Măsurarea și promisiunea merg împreună, nu una în locul celeilalte.
- Poți promite mai puțin și livra ceva folositor.

Întrebarea de interviu: „Clientul vrea un agent până vineri. Ce întrebi înainte să construiești?”

### Cifrele

Din 100 de cereri: 70 de schimbări de zbor, 20 de rambursări și 10 bagaje pierdute. Până vineri sunt opt ore de lucru, în două săptămâni șaisprezece.

| Ce intră | Ore | Corecte vineri | Corecte în două săptămâni |
|---|---:|---:|---:|
| Schimbări de zbor, 70 | 4 | 69 | 69 |
| Bagaje pierdute, 10 | 2 | 8 | 10 |
| Rambursări, 20 | 4 | 15 | 18 |

Demonstrația de vineri costă o oră. Stabilirea regulilor de măsurare costă două. Primești 4 credite pentru fiecare cerere preluată. O promisiune încălcată costă 250, iar cearta despre ce înseamnă „corect” 80. Dacă spui nu, săptămâna merge la alt client: +100.

| Directorul | Cea mai bună ofertă | Credite |
|---|---|---:|
| Walter, furtuna | Zboruri și bagaje, 95 din 100, vineri, cu regulile stabilite | 320 |
| Denise, consiliul | Zboruri și bagaje, 98 din 100, în două săptămâni, demonstrație vineri, cu regulile stabilite | 320 |
| Denise, a doua idee bună | Doar zboruri, 98 din 100, vineri, cu demonstrație și reguli | 280 |

- Nicio ofertă nu e acceptată de amândoi.
- 69 din 70 ține promisiunea de 98. 77 din 80 o rupe, deși ajută mai mulți oameni.
- Contraoferta clientului poate fi o capcană: o accepți doar după ce compari estimarea cu promisiunea.
- Un refuz numește problema, niciodată soluția. Răbdarea se vede ca număr de oferte rămase: două.

## 4. Ce a schimbat discuția cu Codex

| Prima mea variantă | Ce a rămas |
|---|---|
| Unealta de căutare spunea cauza | Arată două rezervări, iar jucătorul deduce |
| Un mesaj către client: sincer, promisiune sau tăcere | O hotărâre cu urmări: deschis, recepție sau oprit. Mesajul era un test de bune maniere |
| Reparația se vedea singură | Trebuie probată înainte să anunți |
| Aceeași criză la fiecare reluare | Se schimbă ora lansării, volumul și ce ai pregătit luna trecută |
| Trei întrebări și un scor | Doi clienți cu nevoi diferite și contraoferte |
| Căutarea era mereu cea mai bună primă mutare | Patru apeluri cu indicii diferite. În două dintre ele e mai bine să acționezi imediat |

Codex propunea și un model de rezervă care a picat ultima probă cu calendarul. Nu a intrat în joc: ar fi fost o a patra cauză, pe care dovezile de azi nu o pot arăta.

## 5. Cum e construit

- `sim/incident.ts` și `sim/deal.ts` sunt regulile, funcții pure. `levels/incident.ts` și `levels/deal.ts` sunt datele și textele.
- `levels/incident.test.ts` și `levels/deal.test.ts` încearcă toate mutările și păstrează concluziile din tabele.
- `game/live.ts` ține partea de salvare comună cu firma. Mutarea se salvează înainte de animație, deci o pagină reîncărcată nu dă un sfert înapoi.
- `map/live.ts` hotărăște cine circulă pe hartă. Înainte să fi comparat rezervările, harta nu arată unde se opresc.
- Ambele rămân în afara firmei. Dacă merg, criza poate deveni un eveniment anunțat în lunile firmei.

## 6. Ce nu știm

Testele dovedesc că există mai multe idei bune și că norocul nu decide. Nu dovedesc că te întorci de plăcere. Întrebarea pentru probă: **la al doilea telefon ai căutat alt indiciu sau ai repetat mutările de la primul?**
