# Planul versiunii 4: „Concediul”

Construit pe 24 decembrie 2026. Cifrele finale stau în [planul simulatorului](../plan/simulator.md#cum-a-ieșit-versiunea-4).

- **Data:** 24 decembrie 2026
- **Adresa:** `#/holiday`
- **Pornește de la:** [planul simulatorului](../plan/simulator.md#12-unde-ajungi), [cursul Microsoft](../research/genai-for-beginners.md), [manualul FDE](../research/fde-handbook.md) și două runde cu Codex

## Ideea

Un sistem care merge poate depinde de un om pe care nu îl vede nimeni. Omul acela ești tu.

Până acum ai răspuns la întrebările neclare și ai aprobat plățile, fără ca jocul să o spună. Pleci cinci zile la un lac fără semnal. Întrebarea versiunii: **poate altcineva să țină în funcțiune ce ai construit?**

## Cum se joacă

1. **Luni, săptămâna 7.** Privești ziua de ieri. Numeri de câte ori te-ai ridicat tu de pe scaun. În birou se vede și un semn a ceea ce urmează.
2. **Angajezi un înlocuitor.** Sam, 10 ore pe săptămână, 90 $. Două ore pe zi, minus îngrijirea promisă în contracte.
3. **Repeți o zi fără tine.** Cererile se adună pe biroul tău gol.
4. **Predai, apoi repeți iar.** Asta e bucla. Alegi cine face fiecare fel de muncă și ce are Sam voie să facă. Repetiția costă 2 ore și arată unde se oprește treaba.
5. **Pleci.** Cinci zile curg fără tine. Nu poți schimba nimic. Vezi numai ce ar vedea cineva din ușă: un răspuns greșit arată la fel ca unul bun.
6. **Te întorci.** Hotărăști cu ce a rămas scris: mergi mai departe ca înainte sau verifici întâi săptămâna.
7. **Săptămâna 12.** Se spune tot, și capitolul 1 se încheie.

Sau închizi pentru o săptămână și le spui clienților din timp. E un răspuns cinstit și costă.

## Regulile

Toate cifrele sunt inventate.

| Munca dintr-o zi | Liniștită | Aglomerată | Sam verifică | Sam face |
|---|---:|---:|---:|---:|
| Clară | 11 | 20 | 5 min | 9 min |
| Neclară | 3 | 6 | 5 min | 12 min |
| Bani | 2 | 4 | 5 min | 20 min |

- **Sam citește cu grijă opt răspunsuri la rând.** Apoi doar se uită dacă par în regulă: un minut fiecare. O pauză de 15 minute ajută.
- **Un preț vechi nu se vede la citit.** Pare în regulă. Sam îl prinde doar dacă are lista în față: din verificarea de dimineață sau după ce s-a plâns cineva.
- **Magazinul preia cel mult 6 cereri pe zi**, când Sam nu mai are timp.
- **Ce poți stabili:** aprobarea pusă în cod, verificarea prețurilor în fiecare dimineață, dreptul de a opri răspunsurile, ce trece la magazin când nu mai e timp, pauza, un registru. Costă 1–2 ore fiecare.
- **Un răspuns greșit sau lipsă costă 4 $**, unul făcut de magazin 2 $, o plată greșită 30 $, una furată 180 $. Cu peste 10 promisiuni încălcate, clientul pleacă. Cu cel mult 3, îți trimite un prieten.

| Săptămâna | Semnul dinainte | Ce se întâmplă |
|---|---|---|
| Lista nouă | O scrisoare de la furnizor | De marți, sistemul citește prețuri vechi. Răspunde la fel de repede |
| Reducerile | Un afiș în vitrină | De marți până joi vin aproape de două ori mai multe cereri |
| Păcăleala | O încercare de ieri, prinsă de tine | Miercuri cineva cere o plată care nu e a lui |

La a patra plecare, lista nouă revine, dar de joi furnizorul trimite iar forma veche. La întoarcere sistemul citește corect, iar verificarea nu mai aduce nimic. Registrul arată asta din prima.

**Vera** e un client pe care îl urmărești din ușă: întreabă marți, revine miercuri dacă nu răspunde nimeni, apoi intră în magazin sau trece mai departe.

## Ecranul

```text
+----------------------------------------------------------------------------+
| Concediul                    Săpt. 7   Ore rămase 24        Orașul tău      |
+----------------------------------------------------------------------------+
|  [semnul]                                          | O zi fără tine         |
|      intră -> SISTEMUL -> trimis                   | Trimise 11             |
|                  |                                 | Făcute de Sam 0        |
|              biroul lui Sam     biroul tău (gol)   | Te așteaptă 5          |
|              teancul lui        teancul tău        | Sam: 0 din 114 min     |
+----------------------------------------------------------------------------+
| Cine o face?              | Ce stabiliți?             | Repetă o zi, 2 h    |
| Clară    [S][V][Sam][Eu]  | [ ] Aprobare în cod  2 h  | (liniștită) (listă) |
| Neclară  [S][V][Sam][Eu]  | [ ] Prețuri dimineața 1 h | (reduceri) (truc)   |
| Bani     [S][V][Sam][Eu]  | [ ] Poate opri       1 h  | [Pleacă] [Închide]  |
+----------------------------------------------------------------------------+
```

Biroul e al tău, deci desenul e același pentru Nora și pentru Frank. Se schimbă textele.

## Ce a schimbat Codex

| Schița mea | Critica lui | Ce a rămas |
|---|---|---|
| Un formular cu șase alegeri, apoi un ecran lung de rezultate | Sam ar fi doar o cifră | Bucla repeți, vezi, schimbi |
| O versiune mai rapidă a agentului, de acceptat sau nu | Altă lecție | Mutată ca propunere la nivelul 6 |
| Un al treilea magazin care vrea același sistem | Își are locul unde alegi ce firmă devii | Începutul versiunii 5; aici doar prietenul care semnează |
| După 12 aprobări, a treisprezecea trece greșită | Magie, nu comportament | Sam începe să se uite în fugă, și se vede cum scad minutele |
| Fără o variantă de rezervă | Orice firmă trebuie să poată continua | Închizi cinstit pentru o săptămână |

**Unde nu l-am urmat.** El dădea 32 de cereri pe zi și 210 $ pentru Sam. Pe ecran, atâtea cereri nu se mai pot urmări, iar pentru un client de 35 $ pe săptămână nimeni nu ar plăti 210 $. El voia și trei hotărâri la întoarcere pentru fiecare fel de muncă; a rămas una, fiindcă doar una se schimbă după dovezi.

### A doua rundă, după ce regulile mergeau

| Ce a găsit | Ce am schimbat |
|---|---|
| Sam prindea prețurile vechi doar citind cu grijă | Un preț vechi trece, dacă nu e comparat cu lista |
| Magazinul prelua oricât, foarte ieftin | Cel mult 6 cereri pe zi |
| Verificarea consuma minute pe care Sam nu le avea | Se face doar dacă ajunge timpul |
| Scrisoarea furnizorului dădea răspunsul la întoarcere | Lista se repară uneori singură, iar registrul arată cum e azi |
| Săptămâna era doar un număr de cereri | Un client urmărit, Vera |

## Ce trebuie să dovedească testele

- „Sistemul face tot”, „Sam citește tot”, „Sam face tot” și „totul te așteaptă” pierd fiecare într-o săptămână, iar o predare care pierde clientul greșește vizibil și la repetiție. O singură zi nu arată însă orice greșeală mică.
- Cel puțin două predări diferite merg în fiecare săptămână. Niciuna nu e cea mai bună în toate.
- O predare prudentă merge în toate trei, dar câștigă mai puțin decât cea potrivită.
- Fără drept de oprire, Sam vede prețurile vechi și nu poate face nimic.
- Ce nu s-a scris nu se vede la întoarcere.
- Orice firmă poate merge mai departe, iar banii se numără o singură dată.
