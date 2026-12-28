# Capitolul 2: un trimestru

- **Data:** 24 decembrie 2026
- **Stare:** versiunile 5 ([wireframe](../design/wireframe-wrong-part.md)) și 6 ([plan](shared-piece.md)) sunt construite și așteaptă să fie jucate. Restul e propunere.
- **Se leagă de:** [Orașul, modul infinit](endless-city.md). Versiunile 7 și 10 trec acolo dacă planul lui e aprobat.
- **Pornește de la:** cererea autorului de a face jocul mai complex și două runde cu Codex (`gpt-6.3-astra`), doar pe idei. Codex a primit planurile, codul, [cursul Microsoft](https://github.com/microsoft/generative-ai-for-beginners) și [manualul FDE](https://github.com/lilyanAhmetoglu/fde-interview-handbook).
- **Ce înlocuiește:** versiunea 5 din [simulator](simulator.md#15-versiunile), care cerea deodată un an întreg, opt clienți, trei drumuri și un model propriu.

Toate cifrele sunt inventate pentru joc.

## 1. De ce pare simplu jocul de azi

Avem multe activități, dar aproape toate sunt probleme mici și închise: câteva variante, o cauză ascunsă, un verdict. Încă o problemă de același fel ar face jocul mai lung, nu mai complex.

| Ce lipsește | Cum e azi |
|---|---|
| **Trăiești cu ce ai construit** | Vinzi „un model mic”, dar nu îl deschizi niciodată. La următorul episod sistemul e altul |
| **Un interior** | Căutarea, context window și testele există în nivelurile 3, 4 și 6, dar nu în firma ta |
| **Lucruri care se leagă** | Problemele vin una câte una și nu au niciodată aceeași cauză |
| **Prea puține ore pentru doi clienți** | Nu arde niciodată în două locuri |
| **Ținta ta** | Jocul spune ce înseamnă „bine”. Tu cauți răspunsul |

**Cum știm că a ieșit:** după o oră, doi jucători își arată firmele, explică de ce le-au făcut diferit și se pot contrazice cinstit care e mai bună.

**Regula pentru orice adăugăm:** un sistem nou trebuie să schimbe o hotărâre pe care o iei deja în altă parte. Altfel e contabilitate.

## 2. Bancul de lucru

Asta e inima capitolului. Un sistem e un șir de piese. Deschizi o cerere, vezi prin ce a trecut, schimbi o piesă, reiei aceleași cereri și vezi exact care s-au schimbat.

```text
NORA'S BIKES            au rămas 18 ore          în funcțiune: versiunea 3

  Cataloage  →  Căutare  →  Model  →  Verificare  →  Nora

  Cererea 8: „Plăcuțe spate pentru Trail 4, 2021”
  Căutarea a găsit:   1. Trail 4, față, 2021
                      2. Trail 4, spate, 2020
                      3. Trail 4, spate, 2021   ← cea bună
  Modelul a primit:   doar prima pagină
```

După schimbare:

```text
              înainte    după
  Reparate                #7  #8
  Stricate                #9            [Deschide #9]
  La fel                  9 cereri
```

Cererea 9 mergea ieri. Totalul arată mai bine, dar un client a pățit-o. Abia acum *reranker* și *regression* înseamnă ceva.

**Un loc poate rămâne gol.** Foaia lui Frank rămâne o foaie: fără model, fără agent. La unii clienți asta e cea mai bună alegere.

**Un model mai mare e pe banc de la început.** Prima întrebare a oricui e „de ce nu iau unul mai bun?”. Jocul răspunde cinstit: la un magazin costă câțiva cenți și ajută mult. Nu poate însă citi o pagină pe care nu a primit-o, iar când din catalog lipsește o informație, cel din joc ghicește. Pe cererile știute pare perfect. Pe cele noi greșește fără niciun semn. *E o proprietate a modelelor din joc, nu o regulă despre modelele mari, iar ecranul o spune.*

## 3. Versiunea 5: „Piesa greșită”

Un singur client, Nora, 15–25 de minute, trei vizite în care sistemul rămâne același.

1. **Piesa întoarsă.** Nora arată două plăcuțe de frână aproape identice. Urmărești cererea prin sistem, schimbi ceva, reiei dimineața și descoperi că s-a stricat altceva.
2. **Lansarea.** Alegi ce promiți, păstrezi cazuri ca teste, hotărăști ce lansezi. Vin 12 cereri pe care nu le-ai văzut.
3. **Al doilea furnizor.** După două săptămâni apare un catalog nou. Sistemul tău și testele păstrate sunt tot acolo. La sfârșit, Nora hotărăște dacă reînnoiește.

**Patru lucruri de schimbat:** cum cauți (doar după cod sau și după sens), câte pagini trimiți, reranker-ul, verificarea. Plus modelul mare.

**Tu alegi ce înseamnă „bine”:**

| Promisiunea | Cum se judecă | Câștigă |
|---|---|---|
| Nicio piesă greșită | Zero greșeli și cel puțin 8 din 12 corecte | Reranker și verificare: 10 ore |
| Nu mă întrerupe când repar | Nicio întrebare în timpul reparațiilor, cel mult o greșeală | Patru pagini, model mare, verificare: 8 ore |
| Gata mâine | Cel mult trei ore până la lansare, cel puțin 3 din 12 corecte, cel mult o greșeală | Doar căutare după cod: 1 oră, fără model |

Cifrele sunt cele din [wireframe](../design/wireframe-wrong-part.md), reglate după prima variantă a planului.

Cu toate piesele pornite nu câștigi nicăieri: plătești ore în plus pentru același rezultat.

**Mișcarea în plus: lansezi doar pentru o parte din cereri.** De exemplu, versiunea nouă pentru piese mecanice și cea veche pentru electrice. Jucătorul inventează singur un router, fiindcă are nevoie de el. Costă două ore și ai două drumuri de testat.

**Ce nu intră:** oraș nou, angajați, calendar, agenți în paralel, monitorizare de configurat.

### Ce am verificat și ce rămâne de reglat

Am încercat toate cele 34 de variante din prima formă a planului, într-un calcul separat de joc.

- Prima variantă a lui Codex ținea modelul mic și nu spunea asta. Cu un model mare, alt sistem o bătea la toate. De aici vin locul lui pe banc și cele trei promisiuni.
- Pe 1.000 de magazine făcute la întâmplare, primele două promisiuni au același câștigător în jumătate din cazuri. Nu e un singur răspuns bun, dar nici nu se pot promite trei la fiecare client.
- **Rezolvat în wireframe:** împărțirea în două drumuri bătea tot restul. Acum dă cel mai bun scor la lansare, apoi greșește o lampă, fiindcă al doilea furnizor are piese electrice cu același nume.
- **Rezolvat în joc:** verificarea citește doar câmpuri care există în catalog, deci o ghiceală trece când pagina nu spune nimic.

## 4. Versiunile

Fiecare se joacă singură și se poate publica singură.

- [ ] **5. Piesa greșită.** Ce am stricat când am îmbunătățit? Nora, bancul de lucru. *Construită pe 25 decembrie 2026, cu cifrele [din document](../design/wireframe-wrong-part.md#ce-a-ieșit-în-joc).*
- [ ] **6. O construiești de două ori?** Ce pot împărți doi clienți fără risc? Frank și Nora, piese comune cu versiuni. *Construită pe 28 decembrie 2026 după [plan](shared-piece.md), cu cifrele [din document](../design/wireframe-shared-piece.md#cifrele).*
- [ ] **7. Sună amândouă telefoanele.** Cine primește următoarea oră? Harbor Hotel, cozi, două necazuri deodată. *Are un [plan](two-phones.md), din 28 decembrie 2026: o vineri, o luni și încă o vineri, în loc de șase săptămâni. Construită pe 28 decembrie 2026, cu tur, indicii și oprirea 13 pe drum.*
- [ ] **8. Schimbarea altcuiva.** Care propunere merită citită și lansată? Sam și agenții care scriu cod. *Are un [plan](someone-elses-change.md), din 28 decembrie 2026: o singură seară, o singură lansare și două schimbări bune care se pot strica una pe alta. Are și un [wireframe](../design/wireframe-someone-elses-change.md), iar în joc e oprirea 14, cu tur și indicii. Se bifează după ce o joacă autorul.*
- [ ] **9. Cu ușile închise.** Pot lua clientul ăsta cu ce am construit? Willow Vet, date private, drepturi. *Are un [plan](closed-doors.md), din 28 decembrie 2026: urmărești o propoziție de la mail până la asigurare. Al doilea furnizor de model a ieșit din plan. Are și un [wireframe](../design/wireframe-closed-doors.md), și e construită, cu tur, indicii și oprirea 15 pe drum. Așteaptă să fie jucată.*
- [ ] **10. Un trimestru.** Ce firmă am ajuns? Treisprezece săptămâni cu toate cele de mai sus, apoi alegerea drumului. *Are un [plan](one-quarter.md), din 28 decembrie 2026: o firmă de curierat vrea cititorul Norei la magazinele ei, iar întrebarea e ce ai de făcut de douăsprezece ori. Are și un [wireframe](../design/wireframe-one-quarter.md) care se poate juca. E construită, cu tur, indicii și oprirea 16 pe drum, la `#/rollout`. Așteaptă să fie jucată.*

Propriul LLM trece în capitolul 3. Are sens abia după ce ai avut doi furnizori, date care nu pot ieși și mult volum.

**Săptămânile liniștite trec singure.** Jocul merge până la următorul lucru interesant. Două săptămâni calme durează 15 secunde, o miercuri grea zece minute.

## 5. Piese comune și două necazuri deodată

Din versiunea 6, o piesă construită o dată poate merge la doi clienți. Câștigi ore, dar o greșeală ajunge la amândoi. La fiecare versiune nouă alegi: actualizezi pe toți, întâi pe unul, îl lași pe cel vechi sau faci o copie doar pentru el. Copia te costă abia când repari aceeași greșeală de două ori.

Se împart uneltele, niciodată documentele, parolele sau exemplele unui client.

**Exemplu pentru versiunea 7**, înlocuit de [planul ei](two-phones.md). Furnizorul schimbă formatul fișierului, deci pică Frank și Nora. În același weekend hotelul are o conferință. O scrisoare anunță încă o schimbare de format peste trei săptămâni. Ai 24 de ore libere pe săptămână.

| Firma pe care ai adus-o | Ce e mai bine | Banii câștigați în patru săptămâni |
|---|---|---:|
| Aceeași piesă la doi clienți | Repari o dată, pentru amândoi | 475 $ |
| Ai păstrat teste de la fiecare | Repari separat, mai repede | 550 $ |
| Ai promis deja 17 ore altcuiva | Peticești o săptămână, apoi repari pentru amândoi | 217 $ |
| Peticești în fiecare săptămână | Nu e bine nicăieri | 176 $ |

Primele trei rânduri sunt cele mai bune dintre toate planurile posibile în acest model. Fără a doua schimbare de format, repararea separată ar câștiga mereu. De aceea scrisoarea care o anunță se vede înainte să alegi.

**Un necaz are patru părți:** ce s-a schimbat afară, dacă te atinge, dacă îl vezi, cât strică. Afară nu hotărăști tu. Celelalte trei țin de ce ai construit. Când ai construit bine, se vede: „Fișierul nou avea 14 coduri neclare. Sistemul tău le-a oprit pe toate. Nu a plecat nicio comandă.”

## 6. Să nu te îneci

| Când | Ce vezi |
|---|---|
| Minutul 1 | Nora, un client și două plăcuțe de frână. Atât |
| Minutul 10 | Drumul unei cereri prin sistem. Schimbi o piesă |
| Minutul 30 | O versiune mai bună care strică un caz vechi. O lansezi? |
| Minutul 60, după versiunea 7 | Doi-trei clienți, piese comune, un calendar |

Trei ecrane, niciodată deodată: **orașul** (cine are nevoie de tine), **bancul** (un sistem și ce s-a schimbat), **lupa** (o cerere, într-o singură piesă). Fiecare idee grea păstrează cele trei straturi: ce s-a întâmplat, cum funcționează, ce faci la job.

| Ideea | Ce încerci cu mâna | Versiunea |
|---|---|---|
| Embeddings, căutare hibridă, reranker, output structurat | Schimbi o cifră în descriere și vezi vecinii | 5 |
| Versiuni, setări și drepturile unui tool | Încerci aceeași schimbare la alt client; dai drepturi diferite la doi clienți | 6 |
| Informația e în context, dar nu e folosită | Muți aceeași pagină | la un client cu multe documente |
| Cozi, latență, prompt cache | Descoperi că 0,6 secunde câștigate nu repară o coadă de 38 | 7 |
| Zgomotul din teste | 87 față de 84: deschizi cele 11 cereri care diferă | 8 |
| Prompt injection, separarea datelor | Urmărești un ordin ascuns până la tool | 9 |

La final nu primești „RAG 78/100”, ci dovezi: ce ai găsit, ce ai schimbat, ce ai stricat și ce nu ai arătat încă.

## 7. Cum se construiește

- **Capitolul 1 rămâne neatins.** `sim/weeks.ts` știe doar de două magazine și patru săptămâni. Capitolul 2 are motorul lui și preia firma o singură dată: banii, clienții, contractele. Un raport arată ce ai moștenit. Dacă rejoci capitolul 1, trimestrul început nu se schimbă.
- **Fiecare piesă lasă o urmă:** ce a primit, ce a schimbat, ce a dat mai departe. Explicațiile se fac din urmă, deci nu pot contrazice simularea.
- **Hazard separat** pentru fiecare client și săptămână. Dacă deschizi ceva la Nora, oaspeții hotelului nu se schimbă.
- **Salvarea ține minte și versiunea regulilor**, ca o reglare ulterioară să nu falimenteze un trimestru deja jucat.
- **Cererile se fac din catalog**, nu invers. Exemplele scrise de mână rămân ca teste.
- **Limba nu schimbă rezultatul.** Căutarea lucrează pe o formă fixă, iar traducerea e doar pe ecran.

**Ce dovedesc testele.** Versiunea 5 încă se poate încerca toată: fiecare variantă, promisiune și împărțire. De la versiunea 7 joacă roboți cu firi diferite (specialistul, cel care face un produs, prudentul, pompierul, cel care nu citește nimic), plus reguli care nu au voie să cadă: fiecare cerere are un singur sfârșit, orice necaz a avut un semn, datele unui client nu ajung la altul, iar fără datorii există mereu un drum înainte.

## 8. Semnul de oprire

După versiunea 5, o singură întrebare: **„Care client te-a făcut să te răzgândești?”**

Dacă ai un răspuns, bancul merge și continuăm. Dacă ai schimbat setări și ai apăsat „Compară” fără să deschizi vreo cerere, am făcut doar un lacăt cu mai multe cifre. Atunci nu mai adăugăm nimic și refacem dovezile. Ecranul final arată câte cereri ai deschis și de câte ori ai comparat. Se calculează din salvare și nu pleacă nicăieri.

## 9. Unde ne-am contrazis

| Eu | Codex | Ce a rămas |
|---|---|---|
| Pornim cu trimestrul și patru clienți | Pornim cu un singur sistem care se poate deschide | Codex. Dacă o cerere deschisă nu e interesantă, 13 săptămâni doar înmulțesc problema |
| Agenți în paralel de la început | Mai târziu | Codex: versiunea 8 |
| Roboți în loc de încercat toate planurile | Amândouă, la scări diferite | Codex |
| Modelul mare e pe banc | Îl ținea fix pe cel mic | Eu. Prima lui variantă pierdea în fața lui |
| O promisiune aleasă de jucător | De acord, dar trebuie să schimbe care cereri contează | Amândoi |
| Un raport calculat hotărăște dacă oprim | O întrebare pusă autorului | Codex. Raportul rămâne doar ca indiciu |

**Cel mai slab punct**, spus de Codex: construim lumea de la coadă la cap, pornind de la răspunsurile pe care vrem să le găsească jucătorul. Așa se învață trucurile autorului, nu ingineria. De aceea cererile trebuie făcute din catalog, iar câștigătorul trebuie să difere de la un magazin la altul.
