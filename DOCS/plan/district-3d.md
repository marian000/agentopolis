# Primul cartier, în 3D

- **Data:** 29 decembrie 2026
- **Stare:** D3a, strada brută, e construit și se deschide la `#/district`; așteaptă să fie văzut de autor. D3b, camioanele, scrisorile și semnele, e construit și el, la fel D3c, finisajele. Rămâne de măsurat viteza pe un telefon adevărat. E pasul D3 din [primul cartier jucabil](first-district.md).
- **Pornește de la:** cartierul plat (`#/district`), care se joacă, și cartierul 3D de probă (`#/quarter`), pe care autorul l-a acceptat ca aspect.
- **Cum a fost făcut:** măsurători pe motor, un calcul al camerei și o rundă cu Codex (`gpt-6.3-astra`), doar pe idei și critică.
- **Surse de idei:** [OpenTTD](https://github.com/OpenTTD/OpenTTD), [Unknown Horizons](https://github.com/unknown-horizons/unknown-horizons), [fde-interview-handbook](https://github.com/lilyanAhmetoglu/fde-interview-handbook), [generative-ai-for-beginners](https://github.com/microsoft/generative-ai-for-beginners).

## 1. La ce folosește

3D-ul nu e aici ca să fie frumos. Are o singură treabă: **să vezi legăturile dintre firme mai repede decât pe strada plată.**

Bonul lui Miller s-a schimbat la Nora. Rosa are același furnizor. Dacă un jucător nou observă asta mai repede în 3D, fără niciun indiciu în plus, orașul și-a câștigat locul. Dacă nu, rămânem la strada plată.

Regulile, banii și salvarea nu se schimbă. Se schimbă doar desenul.

## 2. Ce am măsurat

16 orașe, 12 săptămâni:

| | Jucător atent | Aprobă tot de mână |
|---|---:|---:|
| Cereri care așteaptă, de obicei | 0 | 11 |
| Cereri care așteaptă, cel mult | 30 | 69 |
| La o singură firmă, cel mult | 28 | 34 |
| Camioane deodată, cel mult | 2 | 1 |
| Cât timp e un camion pe drum | 25% | 19% |
| Hotărâri care opresc ceasul, într-o săptămână obișnuită | 1 | 1 |

**Ce înseamnă:** e puțin de desenat, deci viteza nu e problema. Problema e inversă: la un jucător atent strada stă liniștită. Mișcarea frumoasă poate ascunde un joc în care nu ai ce face, iar asta nu o repară 3D-ul.

## 3. Ce nu merge în cartierul 3D de azi

- **Ușile din spate nu se văd.** Toate casele privesc spre sud, iar rândul din față îl ascunde pe cel din spate. Acolo ar sta dentistul și clinica.
- **Lipsesc trei locuri:** Miller, Harbor Foods și al doilea magazin al Norei, care trebuie să fie lângă primul.
- **Camionul vine prea târziu.** Pornește cu 24 de minute de joc înainte de livrare: 5,6 secunde la ×1 și 1,4 la ×4. Prima livrare a zilei, la 9:00, nu are camion deloc.
- **Dubele și autobuzul sunt decor.** În cartier, un camion înseamnă o livrare.

## 4. Strada

O insulă nouă, din aceleași piese. Cartierul de probă și vinerea din „Sună amândouă telefoanele” rămân neatinse.

| Rândul | | | | | |
|---|---|---|---|---|---|
| Spate | Miller | Biroul tău | Hannah | Dentist | Hotel |
| Față | Frank | Nora | Vitrina goală | Rosa | Harbor Foods |

Strada trece printre rânduri, deci camioanele se văd. Vitrina goală e lângă Nora din prima zi, întunecată și fără nume.

**Camera stă mai sus.** Am calculat cât se vede din ușile din spate, pe o hartă de 850×410 puncte:

| Unghiul camerei | Ușile din spate care se văd |
|---|---|
| 36°, ca acum | 41–100% |
| 46° | 100% |
| 53° | 100% |

Pornim de la 46–53°, aproape din față.

**Numele întregi nu încap.** „Service-ul lui Frank” și „Piesele Norei” se calcă la orice unghi, și pe calculator, și pe telefon. O casă are cam 66 de puncte pe calculator și 47 pe telefon. Deci:

- pe hartă stau nume scurte: Frank, Nora, Nora 2, Rosa, Hannah, Dentist, Hotel, Miller, Harbor;
- starea e un semn și un număr, nu o propoziție;
- numele întreg apare când alegi locul;
- numele din spate stau deasupra acoperișului, cele din față sub ușă.

Lista cu toate locurile rămâne pentru tastatură și pentru cititoarele de ecran.

## 5. Legăturile, piesa principală

Alegi un furnizor, de pe hartă sau de pe un bon. Atunci:

- o linie colorată îl leagă de magazinele care îi primesc hârtiile;
- la fiecare magazin apare ora: „Livrat 9:00” sau „Vine la 11:00”;
- dacă alegi apoi un magazin, linia rămâne.

**Ora din program e semnul principal, nu camionul.** Camionul doar o confirmă.

Trei reguli:

- Harta **nu spune niciodată** „și Rosa e în pericol”. Arată cine împarte furnizorul, iar jucătorul trage concluzia.
- **Același furnizor și același program sunt legături diferite**, cu linii diferite. O reparație trece prin program, o schimbare de bon vine prin furnizor.
- Programul Booker leagă clinica și dentistul la fel, dar fără camion: nu livrează nimic.

**Răsplata:** dacă ai oprit cititorul Rosei la timp, camionul tot vine. Cineva de la brutărie trece bonul de mână, iar tu vezi ce ai apărat. Dacă ai aflat prea târziu, linia arată „Livrat”, și mergi să deschizi ce a plecat.

## 6. Fiecare semn are un singur înțeles

| Pe hartă | Doar în panou |
|---|---|
| Se construiește aici | Orele, costul, cât mai au agenții |
| Sistemul merge sau e oprit | Ce aprobi, sondajul, versiunea |
| Câte cereri așteaptă un om și cel mai apropiat termen | Cererile, una câte una, și dovezile |
| O greșeală de care știi deja | Cauza și exemplele |
| Legăturile și livrările | Reparația, încercarea, întoarcerea la versiunea veche |

- **Una până la trei scrisori**, apoi numărul exact. Opt scrisori ar acoperi strada tocmai când ai nevoie de ea.
- **Un sistem oprit nu închide magazinul.** Brutăria rămâne deschisă, cu clienți. Doar semnul cititorului se schimbă: merge, pauză sau „de mână”. Ferestrele stinse de pe strada plată spun ceva fals și se schimbă și acolo.
- **Fără schele.** Nu renovezi clădirea când instalezi un program.
- **Coadă goală nu înseamnă răspunsuri bune.** Harta nu pune niciodată o bifă verde. O cerere greșită care a plecat arată la fel ca una bună, până o vede cineva.
- **Sondajul arată altfel decât aprobarea.** Una așteaptă voia de a pleca, cealaltă a plecat deja.

Oamenii, bicicletele, mașinile mici și bărcile rămân decor. Dubele și autobuzul dispar de pe insula asta.

## 7. Timpul și camera

- Ce se mișcă depinde doar de starea orașului și de partea din pas care a trecut. La fel după reîncărcare, la orice viteză.
- Lumina se schimbă între 9:00 și 15:00. Între zile e doar o trecere scurtă. **Fără noapte:** zece secunde de așteptat pe săptămână nu învață nimic.
- „Următoarea știre” sare direct, nu derulează timpul pierdut.
- **Camera nu pleacă singură.** La un necaz ai nevoie să vezi mai multe magazine deodată. Un buton te duce la magazin, altul înapoi la toată strada.
- Cu mișcare redusă, totul sare la locul final.

## 8. Ecranul

- **Calculator, 1280×720:** harta în stânga, hotărârea și panoul în dreapta, ca acum. Biroul stă sub hartă.
- **Telefon, 375 de puncte:** harta sus, hotărârea sub ea. Când alegi un loc, ecranul **nu** mai coboară la panou dacă așa se pierde legătura de pe hartă. Locurile se ating pe cel puțin 44 de puncte.
- **Strada plată rămâne**, ca „Hartă simplă”: pentru calculatoare lente și pentru browserele fără WebGL. Aceeași salvare, aceleași panouri. Trebuie să poți schimba harta în mijlocul unui necaz fără să pierzi nimic.

**Numele din cartier rămân ale cartierului.** Nora vinde aici piese, iar Hannah are pacienți. În poveste Nora are biciclete și clinica e pentru animale. Dacă le-am amesteca, s-ar contrazice. Dentistul poate deveni „Cabinetul Dr. Reed”.

## 9. Cum se construiește

- Un desenator separat pentru cartier. `QuarterView` ia locurile caselor direct din `map/quarter/plan.ts`, și pentru clic, nume, teren și trafic, iar vinerea din versiunea 7 depinde de el. Piesele, materialul, lumina și mișcarea camerei se scot în bucăți comune.
- Cele două hărți primesc **același rezumat**, o funcție pură care spune ce știe jucătorul. Niciuna nu citește direct motorul. Așa nu poate scăpa un adevăr pe care nu îl știe nimeni.
- three.js se încarcă doar când se deschide harta 3D.

**Ce dovedesc testele:**

- rezumatul nu se schimbă când greșești o cerere pe care nu a văzut-o nimeni;
- orice loc și orice stare de pe strada plată există și în 3D;
- un camion ajunge exact la ora livrării și numai la magazine care au una;
- nicio casă nu acoperă ușa alteia, din camera de pornire;
- numele scurte nu se calcă, la 1280 și la 375 de puncte, în ambele limbi;
- vinerea din versiunea 7 arată la fel ca înainte.

**Se măsoară:** 60 de cadre pe secundă pe calculatorul autorului și cel puțin 24 pe un telefon adevărat. Telefonul adevărat nu a fost măsurat niciodată.

## 10. Ordinea

- [ ] **D3a. Strada, brută.** Așezarea nouă, camera, numele, legăturile și panoul adevărat, pe calculator și telefon. Trei situații gata făcute: o marți liniștită, joia cu bonul schimbat și 34 de cereri la o firmă. Fără oameni și fără finisaje. Construit; autorul îl bifează după ce îl vede.
- [ ] **Autorul joacă strada plată.** Trei întrebări: ai observat legătura cu Rosa? Ai înțeles biroul? Ai vrut încă o săptămână?
- [ ] **D3b. Viața din motor:** camioane, scrisori, semne, trecerea dintre zile. Construit; autorul îl bifează după ce îl vede.
- [ ] **D3c. Finisajele:** clădiri, decor, lumină, viteză, telefon adevărat. Construit, în afară de măsurarea pe un telefon adevărat, pe care o poate face doar autorul.

**De ce jocul vine înainte de D3b:** insula, casele și camera rămân bune și dacă se schimbă regulile. Animațiile pentru cozi și necazuri s-ar putea arunca. Pe 29 decembrie 2026 autorul a ales să treacă la camioane înainte să joace; întrebările despre joc rămân deschise.

### Ce a ieșit la D3a

- **Unde e codul:** `game/street.ts` face rezumatul pentru ambele hărți, `map/district/plan.ts` așază casele, camera și numele, `map/district/street-view.ts` desenează, iar `ui/district/Street3D.tsx` pune numele deasupra. Camera, degetele, soarele și firmele de pe case stau acum în `map/quarter/rig.ts`, comune cu cartierul de probă.
- **Legătura prin furnizor și cea prin program sunt linii diferite.** Rândul de sub hartă spune în cuvinte ce arată fiecare și când a venit sau vine camionul.
- **Numele au nevoie de două rânduri** în fața rândului din față, altfel „Nora 2” stă pe propria ușă. De aceea harta are 460 de puncte pe calculator (430 până la D3b) și 400 pe telefon.
- **Pe telefon** harta stă prima, iar alegerea unui loc de pe hartă nu mai mută pagina. „Arată mai multe, jos” duce la panou.
- **Cele trei momente** sunt orașe jucate de la început cu ordine simple (`game/district-scenes.ts`), nu stări scrise de mână. Nu se salvează, iar orașul jucătorului revine neatins.
- **Pe strada plată**, magazinele au ferestrele aprinse și când sistemul e oprit. Doar vitrina goală de lângă Nora e stinsă.
- **Măsurat:** aproximativ 120 de cadre pe secundă în browserul din aplicație, pe calculatorul autorului. Pe un telefon adevărat, încă nemăsurat.

### Ce a ieșit la D3b

- **Unde e codul:** `map/district/life.ts` spune unde e fiecare camion, scrisoare și semn, ca funcții de timp. Livrările zilei vin din `trips`, în `game/street.ts`, aceleași pentru ambele hărți.
- **Camionul** pleacă de la furnizor, merge pe inel într-un singur sens, ajunge exact la ora livrării, stă 12 minute și se întoarce. Un pas înseamnă zece metri, deci se vede din timp și la ×4. Primul camion al zilei e deja la ușă la 9:00. Are culoarea furnizorului.
- **Programările nu au camion.** Un sistem oprit nu oprește camionul: hârtiile vin, magazinul le citește singur.
- **Scrisorile:** una până la trei deasupra ușii, iar numărul exact rămâne la nume. Înseamnă numai cereri care așteaptă aprobarea ta. Ce a plecat deja și poate fi verificat prin sondaj nu are scrisoare.
- **Panoul de lângă ușă:** merge, oprit sau în construcție. Nu spune niciodată că răspunsurile sunt bune.
- **Ziua nouă** scrie numele zilei pentru mai puțin de două secunde, iar lumina se întoarce spre dimineață. Nu e noapte.
- **Harta e cu cel mult un pas în urma ceasului** și ajunge la el când ceasul stă. „Următoarea știre”, alt oraș și mișcarea redusă sar direct la locul final.
- **Numele din rândul din față** stau acum sub stradă, altfel acopereau camioanele. Un nume mutat are o linie până la locul lui.
- **Măsurat:** aproximativ 120 de cadre pe secundă, cu ceasul pornit, pe calculatorul autorului. Pe un telefon adevărat, încă nemăsurat.

### Ce a ieșit la D3c

- **Decorul nu înseamnă nimic și nu vede orașul.** `map/district/decor.ts` primește doar timpul. 24 de oameni merg pe trotuare și pe chei, la fel de mulți și când un sistem e oprit. Bărcile și bicicletele la fel. Pe stradă nu circulă nicio mașină de decor, ca să nu fie luată drept livrare.
- **Clădirile:** depozitele au o dungă în culoarea furnizorului, aceeași ca la camioane și linii, și cutii la perete. La Frank, ușa din mijloc e ridicată și înăuntru e o mașină.
- **Lumina** merge de la dimineață la o după-amiază caldă, deși ziua de lucru are doar șase ore. Așa simți cât e ceasul. Nu se întunecă niciodată.
- **Viteza:** 3 milisecunde pe imagine pe calculatorul autorului, la 1280×720, din 16,7 câte permit 60 de cadre. Fără umbre, 1,9. În simulatorul de iPhone, 60 de cadre pe secundă, dar simulatorul folosește placa grafică a calculatorului, deci nu ține loc de telefon.
- **Pe un dispozitiv lent** dispar întâi umbrele și trei sferturi din oameni.
- **Cum se măsoară pe telefon:** deschizi site-ul cu `?speed` înainte de `#/district`, iar harta scrie câte imagini pe secundă desenează.
- **Reparat pe iPhone:** pe un ecran mai scund, butoanele camerei se suprapuneau peste marginea hărții, iar cu telefonul culcat decupajul acoperea ziua.

## 11. Ce am schimbat după Codex

| Ce voiam | Ce a spus Codex | Ce rămâne |
|---|---|---|
| Camionul e semnul | Apare prea târziu, la o secundă și ceva la ×4 | Ora din program și linia |
| Până la opt scrisori | Acoperă strada | Una până la trei, apoi numărul |
| Obloane la sistemul oprit, schele la construit | Un program oprit nu închide o brutărie | Un semn lângă ușă |
| Două secunde de noapte | Așteptare fără folos | O trecere scurtă |
| Camera merge la necaz | Atunci vrei să vezi mai multe locuri | Numai când ceri |
| Trei pași, apoi autorul judecă | Jocul poate fi pasiv, iar 3D-ul ar ascunde asta | Autorul joacă după D3a |

Am verificat în cod și în calcul ce a spus despre camion, așezare și cameră. Numele care se calcă au ieșit din calculul meu.

## 12. Ce nu rezolvă planul

- După o jumătate de an banii tot nu au pe ce se duce.
- Încercarea înainte de instalare contează tot prea puțin.
- Turul și indiciile sunt pasul D4, construit după acest plan.
