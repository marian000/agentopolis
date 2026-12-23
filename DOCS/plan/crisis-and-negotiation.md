# Criza pe viu și negocierea

- **Data:** 23 decembrie 2026
- **Stare:** plan. Fără wireframe, nimic construit în joc.
- **Locul în plan:** etapa 8 din [extindere](strategy-expansion.md), înaintea [firmei](business.md)
- **Discutat cu:** Codex (GPT-6.3-Astra), o rundă, doar pe idei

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

**După criză** ai două ore pentru ce previne data viitoare: o alarmă, lansarea la 1 din 10 sau proba modelului de rezervă. Luna următoare vine alt incident, iar alegerea ta schimbă ce poți face atunci.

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

O simulare separată a calculat pierderea medie pentru fiecare primă mutare, dacă apoi joci perfect:

| Prima mutare | Marți, versiune nouă de ieri | Sâmbătă, versiune nouă de acum 5 minute | Sâmbătă, versiune nouă de ieri |
|---|---:|---:|---:|
| Cauți, rezervările oprite | **34** | 144 | 168 |
| Cauți, recepția preia | 40 | **104** | **155** |
| Cauți, rezervările deschise | 48 | 150 | 240 |
| Revii la versiunea veche, recepția preia | 85 | 120 | 240 |
| Treci pe rezervă, recepția preia | 66 | 146 | 168 |
| Nu faci nimic patru sferturi | 154 | 504 | 768 |

- Protecția bună diferă: marțea oprești, sâmbăta muți la recepție.
- Revenirea pe ghicite e aproape la fel de bună când versiunea a apărut acum cinci minute și proastă când a apărut ieri.

**Punct slab:** să cauți cauza e mereu cea mai bună primă mutare. Dacă la probă devine automatism, căutarea trebuie să coste mai mult sau să dea dovezi incomplete.

Cauza e aleasă din seed. Ca să fie corect, scorul se judecă pe valoarea medie, nu pe norocul unei partide. Investițiile de după criză nu au încă cifre.

## 3. Negocierea: „What do you promise?”

Sky Travel cere totul: orice întrebare, 98 din 100 corecte, gata vineri.

**Nu se negociază prețul**, din același motiv ca la firmă: ar fi o înmulțire. Se negociază trei lucruri: ce intră în proiect, ce promiți și când livrezi.

1. **Asculți.** În prima discuție sunt indicii despre ce contează de fapt pentru client.
2. **Întrebi.** Ai trei întrebări. Fiecare răspuns bun deschide o ofertă pe care altfel nu o poți face.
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

### Ce nu e hotărât

- Cifrele. Prima mea variantă punea note fiecărei oferte. Codex a arătat că acolo jucătorul completa un formular, nu negocia. Tabelul acela nu mai e valabil.
- Cum refuză clientul fără ca jocul să spună soluția.
- Dacă răbdarea clientului se vede ca o resursă.

## 4. Ce a schimbat discuția cu Codex

| Prima mea variantă | Ce a rămas |
|---|---|
| Unealta de căutare spunea cauza | Arată două rezervări, iar jucătorul deduce |
| Un mesaj către client: sincer, promisiune sau tăcere | O hotărâre cu urmări: deschis, recepție sau oprit. Mesajul era un test de bune maniere |
| Reparația se vedea singură | Trebuie probată înainte să anunți |
| Aceeași criză la fiecare reluare | Se schimbă ora lansării, volumul și ce ai pregătit luna trecută |
| Trei întrebări și un scor | Doi clienți cu nevoi diferite și contraoferte |

Codex propunea și un model de rezervă care a picat ultima probă cu calendarul. Intră la incidentul de luna următoare, legat de investiția „proba modelului de rezervă”.

## 5. Cum s-ar construi

1. **Criza:** `sim/contracts/incident.ts` cu reguli pure și `levels/contracts/incident.ts` cu date. Motorul contractelor joacă azi un sezon întreg dintr-o dată, deci îi trebuie un mod nou, pas cu pas. Testul joacă toate strategiile și păstrează concluziile din tabel.
2. **Negocierea:** întâi cifrele și un wireframe, apoi cod.
3. Ambele rămân în afara firmei. Dacă merg, criza poate deveni ulterior un eveniment anunțat în lunile firmei.

## 6. Când

După ce joci etapele 6 și 7. Criza e lărgirea punctului 3 din [lista comună cu Codex](../research/codex-review-stage-7.md), „incidentul de la hotel”, și îl înlocuiește.
