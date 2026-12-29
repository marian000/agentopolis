# Orașul: modul infinit și grafica nouă

- **Data:** 24 decembrie 2026
- **Stare:** direcția 3D e acceptată de autor (25 decembrie 2026). E construită proba de aspect (`#/quarter`), care merge și pe telefon. Regulile modului infinit rămân propunere; pasul D are acum [planul lui](first-district.md), care înlocuiește cifrele din secțiunea 3.
- **Pornește de la:** cererea autorului: grafică de joc de pe Steam și un mod ca în Anno, în care pornești de la zero și crești firma cât ai chef. O rundă cu Codex (`gpt-6.3-astra`), doar pe idei. Ca model de citit: [Unknown Horizons](https://github.com/unknown-horizons/unknown-horizons) (un joc liber de felul Anno) și [OpenTTD](https://github.com/OpenTTD/OpenTTD).

Toate cifrele sunt inventate pentru joc.

## 1. Pe scurt

- **Da, se poate**, fără să aruncăm nimic. Regulile jocului sunt deja separate de desen, deci orașul nou se pune peste ele.
- **Grafica:** 3D adevărat, în browser, cu [three.js](https://github.com/mrdoob/three.js). Arată ca o machetă: cărămidă caldă, vitrine, copaci, apă, zi și noapte. Panourile rămân în React.
- **Modul infinit** devine jocul principal. Capitolul 1 te învață cum pornești, capitolul 2 cum construiești bine, orașul te lasă să afli ce firmă poți conduce.
- **Primul pas e mic:** un singur cartier frumos, fără reguli. Dacă nu arată cum vrei, ne oprim acolo.

## 2. Ce înseamnă „ca în Anno” aici

| În Anno | În Agentopolis |
|---|---|
| Locuitori cu nevoi tot mai mari | Firme care cresc: magazin, lanț, hotel, clinică |
| Lanț de producție | Cerere, date curate, model, verificare, răspuns bun |
| Insule | Cartiere cu reguli diferite |
| Întreținere | Factura modelului, orele oamenilor, reparațiile |
| Un lanț blocat oprește totul | Verificarea făcută de oameni ajunge prima la limită |

**Orașul are economia lui.** Asta a cerut Codex și are dreptate. Dacă firmele sunt doar uși spre bancul de lucru, după o vreme vrei o listă, nu un oraș. Deci firmele se deschid, angajează și atrag clienți. Dacă îi merge bine Norei, își face al doilea magazin, iar acela poate deveni clientul tău. **Ce ai construit se vede pe stradă.**

Cererile nu circulă cu camionul. Pe străzi merg oameni, livrări și vizite. Drumul unei cereri se vede doar când îl ceri.

## 3. Prima oră

Un cartier la apă, 12 firme, trei contracte la îndemână, un apartament, un laptop și 0 $. O săptămână durează cam opt minute. Pui pauză oricând, iar bancul de lucru oprește singur timpul.

| Clădire | Costă | Pe săptămână | La ce ajută |
|---|---:|---:|---|
| Biroul de acasă | 0 $ | 0 $ | Tu, 30 de ore pe săptămână |
| Birou mic | 300 $ | 40 $ | Loc pentru doi oameni |
| Masa de verificare | 80 $ | 90 $, cu Sam | 10 ore de verificare |
| Masa de lucru | 150 $ | 200 $, cu un inginer | 20 de ore de lucru |
| Laboratorul de teste | 180 $ | 20 $ | Testele păstrate rulează singure înainte de lansare |
| Birou de cartier | 500 $ | 70 $ | O echipă care se descurcă fără tine |

| Client | De construit | Plătește o dată | Pe săptămână | Îngrijire | De verificat pe zi |
|---|---:|---:|---:|---:|---:|
| Frank | 14 h | 240 $ | 40 $ | 1 h | 3 |
| Nora | 18 h | 300 $ | 55 $ | 2 h | 5 |
| Un hotel mic | 28 h | 500 $ | 130 $ | 4 h | 12 |

Cu toți trei ai 100 de verificări pe săptămână, câte șase minute: zece ore. Plus șapte ore de îngrijire. Îți rămân 13 ore ca să crești.

**De aici vine prima alegere adevărată.** Sam te scapă de zece ore și costă 130 $ pe săptămână cu tot cu birou. Dacă vinzi orele pe mărunțișuri, faci 70 $ și pierzi. Dacă ai un client care așteaptă, câștigi.

Pe ecran stau mereu doar patru lucruri: banii, orele de lucru, coada de verificat și clienții.

**Momentul de ținut minte:** se aprinde lumina în biroul tău cel mic, vine Sam, iar cererile care zăceau pe masa ta pornesc din nou.

## 4. De ce nu se termină după două ore

Mai mulți clienți nu ajung. **Se schimbă ce conduci.**

| Clienți | Conduci | Greul |
|---:|---|---|
| 1–3 | O cerere | Să fie corectă |
| 4–12 | Instalări și oameni | Să ajungă timpul |
| 13–40 | Șabloane și versiuni | O greșeală comună atinge mai mulți |
| 41–150 | Cartiere și șefi de echipă | Să dai de lucru fără să pierzi din ochi |
| peste 150 | Infrastructură și reguli de firmă | Riscuri care vin împreună |

- **Creșterea aduce hotărâri noi, nu mai multe clicuri.** Un șef de echipă conduce un cartier după regulile tale.
- **Cartierele diferă.** Cel turistic are vârfuri în sezon, cel industrial are aceiași furnizori peste tot, cel medical ține datele acasă.
- **Fără final și fără pierdere definitivă.** Firma se poate micșora. Țintele mari sunt la alegere. Poți juca și liniștit.
- **Clienții noi se fac dintr-un seed**, deci orașul altuia nu e ca al tău.

## 5. Ce te învață când crești

Același necaz arată altfel la altă mărime:

- **un magazin:** deschizi un răspuns greșit;
- **douăzeci:** afli că douăsprezece folosesc aceeași căutare veche;
- **o sută:** hotărăști dacă dai înapoi versiunea la toți sau îi izolezi pe cei atinși.

Orice cifră mare se deschide până la o singură cerere. Pe drum apar lucrurile din munca reală: eșantioane, lansare pe rând, date separate, modele retrase, prețuri schimbate, plăci proprii.

## 6. Grafica

**De ce three.js și nu Unity sau Godot:** acolo am rescrie regulile, cele 475 de teste, cele două limbi și aplicația de Mac și Windows. **De ce nu doar un Pixi mai frumos:** camera, umbrele și noaptea se fac greu în 2D.

Codex avertizează că 3D-ul nu face singur un joc frumos. Contează culorile, compoziția și mișcarea, iar modele luate din pachete diferite arată cârpit. Deci: o singură paletă, aceleași proporții, clădiri făcute din piesele noastre.

**Proba de aspect** e un cartier fără reguli:

- garajul lui Frank, magazinul Norei, apartamentul tău și șase clădiri vecine;
- apă, copaci, 20 de oameni, zece mașini, uși de garaj care se deschid;
- dimineață, după-amiază, seară cu ferestre aprinse;
- o cerere pe care o poți urmări și o coadă care crește și scade.

| Se măsoară | Ținta |
|---|---|
| Pe calculatorul autorului | 60 de cadre pe secundă |
| Pe o placă video integrată | 30 de cadre pe secundă |
| Scena de încercare | 200 de clădiri și 500 de lucruri în mișcare |
| Citit la 1280×720, în ambele limbi | Etichete și cozi clare |
| Tastatură și mișcare redusă | Merg ca azi |

**Rezultate, 25 decembrie 2026.** Proba e la `#/quarter`, cu un card în „Orașul tău”.

| Ce am măsurat | Rezultat |
|---|---|
| Cartierul, pe Apple M4 Pro, 2560×1304 puncte | 121 de cadre pe secundă, cât poate ecranul |
| Orașul mare: 225 de clădiri, 925 de oameni și mașini, același calculator | 121 de cadre pe secundă |
| Timpul pentru o imagine a orașului mare, cam 3 milioane de triunghiuri | 5,8 ms |
| Placă video integrată slabă | **Nemăsurat**, nu avem una. Există „Imagine mai simplă” pentru ea |
| 1280×720 în română, 1440×900 în engleză | Etichetele și coada se citesc |
| Tastatură, mișcare redusă | Merg |
| Telefon: Safari pe iPhone 17 Pro, în Simulator | Un deget mută, două apropie și rotesc, atingerea alege o clădire. 60 de cadre pe secundă, dar pe placa video a calculatorului |
| Un telefon adevărat | **Nemăsurat.** Dacă merge sub 24 de cadre câteva secunde, imaginea se simplifică singură |

Orașul mare repetă același cartier de 25 de ori. Un oraș cu clădiri diferite va cere mai mult. three.js adaugă 154 kB (comprimat), încărcați doar pe ecranul acesta.

Camera se mută, se apropie și se rotește, dar nu coboară la nivelul trotuarului. Acolo ar trebui modelat fiecare detaliu.

Nivelurile de azi își păstrează ecranele.

## 7. Ce nu facem la început

Schimbat terenul, construit drumuri, interioare, concurenți, clădiri generate, multiplayer, personalități de angajați.

Modelul, indexul și verificarea stau în instalarea clientului, nu în clădiri. O „fabrică de embeddings” pe hartă ar învăța ceva fals.

## 8. Ordinea

- [x] **A. Proba de aspect.** Construită, `#/quarter`, și acceptată de autor. Merge și pe telefon.
- [x] **B. Versiunea 5, „Piesa greșită”.** Sistemul care rămâne și se poate deschide.
- [x] **C. Versiunea 6.** Piese comune și versiuni.
- [ ] **D. Primul cartier jucabil.** Are un [plan](first-district.md), din 29 decembrie 2026, cu șase firme în loc de 12. Se joacă pe un ecran plat, la `#/district`; varianta 3D urmează. Cozile și cele două telefoane din versiunea 7 intră aici. Începe cu [o singură vineri](two-phones.md), care se poate juca de la 28 decembrie 2026.
- [ ] **E. Al doilea cartier**, șefi de echipă, șabloane.
- [ ] **F. Orașul fără sfârșit:** clienți generați, modele retrase, infrastructură proprie.

Versiunea 10 din [capitolul 2](chapter-2.md) devine un scenariu de 13 săptămâni în același oraș. **Nu construim două simulatoare de firmă.** Codex ar pune versiunea 5 înaintea probei. Eu pun proba întâi: e pasul care poate schimba tot restul.

## 9. Ce nu știm încă

- **Cifrele din secțiunea 3 sunt verificate doar pe hârtie.** Înainte de D trebuie jucate de roboți, multe săptămâni la rând: nu are voie să existe o singură rețetă de creștere, iar banii nu au voie să curgă la nesfârșit fără hotărâri.
- Un oraș care merge ore întregi are nevoie de altă salvare decât lista de mutări de azi: starea întreagă, în mai multe locuri, cu versiunea regulilor.
- Timpul simulării merge în pași ficși. Rezultatul trebuie să iasă la fel la orice viteză.
- Regula „fără 3D” din [planul inițial](agentopolis-plan.md) era pentru prototip. Se schimbă dacă proba de aspect convinge.
