# Northline ca un joc

2 ianuarie 2027, la cererea autorului: „un design mai aproape de un joc video, mai intuitiv și mai plăcut grafic”. Discutat cu Codex înainte de construcție. **Construit**; autorul nu l-a jucat încă.

**Regulile, textele despre fapte, orele, salvarea și testele rămân cum sunt.** Se schimbă doar felul în care se arată și se joacă [Northline](fde-simulator.md).

## 1. Ce era greșit

Ecranul era un șir de pagini cu panouri albe. Arăta ca un program de birou: nu vedeai firma, nu vedeai timpul trecând, iar lunea era o pagină lungă cu cinci decizii una sub alta.

## 2. Ce vede jucătorul

1. **Depozitul, în 3D,** fără acoperiș, cu o curte și camioane. Trei locuri duc la muncă: dispeceratul (cele 24 de cereri), bancul de testare și sala de ședințe (promisiunea, demonstrația, recomandarea). Denise, Alan și Irene stau la birourile lor, iar un clic pe ei deschide întrebările.
2. **Munca, într-un panou** lângă scenă. Camera merge la locul ales. Butoanele de jos duc direct oriunde, fără plimbare prin depozit.
3. **Bara de joc:** cele zece zile, orele rămase și cât a costat ultimul pas. Lumina zilei merge cu orele.
4. **Lunea pe rând:** scrisoarea, prima cerere, dovezile, ceilalți doi clienți, promisiunea, ce te aștepți. Te poți întoarce la orice pas.
5. **Drumul coletului:** citirile se pot derula una câte una, lângă locul unde trebuia să ajungă. Jucătorul observă singur ce nu se potrivește.
6. **Tabla cu dovezi:** o fișă apare când ai aflat ceva. Nu există locuri goale care să spună ce mai e de găsit.
7. **Testul se vede:** cererile cad în trei coloane, la fel ca în dosar, altfel decât în dosar, la un om. Un clic pe o cerere o deschide. Când schimbi o notă veche, jocul spune cum s-a mutat scorul.
8. **Demonstrația pe replici:** răspunsul, apoi Ellen, apoi Denise.

## 3. Ce nu are voie să facă

- Scena arată aceleași camioane, oameni și cutii în toate cele 48 de începuturi. Nimic din ea nu vine din `northlineOf`.
- Drumul arată doar citirile din `visible`. Între ele e o linie punctată, fiindcă nimeni nu știe ce a fost acolo. Nu se arată niciodată un client care primește coletul.
- Testul nu are verde, sunet de victorie sau client fericit: „la fel ca în dosar” poate să însemne la fel de greșit.
- Cele cincizeci de cereri nevăzute au doar cifre. Nu se inventează povești pentru ele.
- După o recomandare bună, curtea nu înflorește: uneori cel mai bine e să te oprești.

## 4. Ce a schimbat Codex

| Propunerea mea | Ce a spus | Ce rămâne |
|---|---|---|
| Patru mașini în laborator | Swift și Atlas rulează în altă parte, regulile nu au model. Patru mașini învață greșit | Un singur banc, patru candidați |
| Camera te duce peste tot | La a douăzecea trecere plictisește | Butoane directe, mereu |
| Un singur lucru pe ecran | Northline înseamnă comparație | Mesajul stă lângă răspuns, citirile lângă destinație |
| Tablă cu locuri goale | Numele lor spun ce e de aflat | Fișele apar doar după ce le-ai aflat |
| Scena mereu pe ecran, și pe telefon | La 375 px munca are nevoie de loc | Pe telefon scena e o bandă sus, care se derulează cu pagina |
| 3D la urmă, după o variantă plată | Întâi dosarul și testul | Le fac împreună: piesele 3D există deja, iar varianta plată e cea de rezervă |

Sunetele sunt lăsate pentru mai târziu.

## 5. Pentru ceilalți clienți

Scena primește un plan (`src/map/site/`): ce stă în ea, unde sunt locurile, cine se mișcă. Alt client aduce alt plan. Nu toți au nevoie de o clădire: Summit cere o diagramă, Bluebird o linie a timpului, Harbor un orar, Cedar un birou de aprobări. Ei moștenesc bara, panoul, tabla și ritmul, nu depozitul. Se hotărăște după ce autorul joacă Northline.
