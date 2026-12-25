# Wireframe: piesa greșită

- **Unde se vede:** artefactul comun [Agentopolis wireframes](https://claude.ai/artifact/TBBCVD3iqCWgs9ESmsMLwD), pagina „The wrong part”. E privat.
- **Stare:** wireframe care se poate juca, 24 decembrie 2026. Construit în joc pe 25 decembrie 2026: `#/part`.
- **Planul:** [capitolul 2, versiunea 5](../plan/chapter-2.md#3-versiunea-5-piesa-greșită).

## Ecranele

| Ecranul | Ce faci |
|---|---|
| 1. Piesa întoarsă | Vezi două plăcuțe aproape la fel și urmărești cererea 8 prin sistem, pas cu pas |
| 2. Bancul | Schimbi o piesă, agentul o construiește, aceeași dimineață se reia. Deschizi orice cerere, și pe cele neschimbate |
| 3. Promisiunea | Citești scrisoarea noului furnizor, alegi ce promiți, lansezi. Abia atunci vezi 12 cereri noi |
| 4. Al doilea furnizor | Testele vechi sunt verzi. Poți scrie trei teste noi, te poți întoarce la banc, apoi deschizi. Nora hotărăște dacă reînnoiește |

Fiecare ecran are în spate același joc, deci oricare se poate juca până la capăt.

## Regulile

18 ore pentru toate trei vizitele. O oră rămasă aduce 7 $. O întrebare îi ia Norei 6 minute, o piesă greșită 20.

| Piesa | Costă |
|---|---:|
| Doar coduri | 1 h |
| Patru pagini în loc de una | 1 h |
| Model mare | 1 h |
| Versiunea nouă doar pentru ce nu e electric | 2 h |
| Reranker | 4 h |
| Verificarea compatibilității | 6 h |
| Trei teste din catalogul nou | 1 h |

O promisiune ținută aduce patru săptămâni de plată, una încălcată doar una. Fiecare piesă greșită scade 8 $ pe săptămână.

## Ce iese

Rezultatele sunt „corecte / greșite / întrebări” din 12 cereri.

| Promisiunea | Cel mai bun sistem | La lansare | Cu doi furnizori | Bani |
|---|---|---|---|---:|
| Nicio piesă greșită, cel puțin 8 corecte | Reranker și verificare | 8 / 0 / 4 | 8 / 0 / 4 | 312 $ |
| Fără întrebări în timpul reparațiilor | Patru pagini, model mare, verificare | 8 / 0 / 4 | 5 / 0 / 7 | 310 $ |
| Gata mâine, cel mult 3 ore | Doar coduri | 3 / 0 / 9 | 1 / 0 / 11 | 311 $ |

Cele mai bune drumuri cu o promisiune încălcată aduc 230 $, 220 $ și 207 $.

**Două capcane cinstite:**

- Patru pagini, model mare și verificare dau la lansare exact același scor ca reranker și verificare. Cu al doilea catalog, paginile bune coboară sub locul patru și prima promisiune cade.
- Cele două drumuri dau cel mai bun scor la lansare, 9 / 0 / 3. Apoi trimit o lampă greșită, fiindcă piesele electrice trec tot prin versiunea veche. Un test nou arată asta înainte de deschidere.

## Verificat

- Toate cele 64 de combinații de butoane, cu fiecare promisiune și cu orice schimbare înainte de al doilea furnizor: 12.288 de partide, jucate de un script prin aceleași butoane. Orele nu trec sub zero și nu lipsește niciun text.
- Ecranele, văzute la 1440×900 și 1280×720.
- Codex a citit cifrele. A cerut două lucruri, amândouă făcute: furnizorul nou se anunță înainte de promisiune, iar cererile neschimbate se pot deschide.

## Ce lipsea în wireframe, făcut acum în joc

- La 1280×720 ecranele de lucru încap în ambele limbi. Se derulează doar pagina finală și bancul cu indiciile deschise.
- Orice cerere se deschide cu un clic, și cele de după lansare.
- Textul cererilor e scris de mână, dar rezultatul fiecăreia se calculează din paginile cataloagelor.
- Verificarea citește doar câmpuri care există în catalog.

## Ce a ieșit în joc

Codex a citit regulile schimbate, doar pe idei. De la el vin patru lucruri:

- verificarea arată altfel când nu are ce compara față de când confirmă;
- „Gata mâine” cere acum cel puțin 3 din 12 corecte;
- câteva dintre cererile știute vin în timpul unei reparații;
- jucătorul alege din ce pagini noi face teste, cel mult trei pe oră.

Sunt trei sezoane. Nora spune la început cine îi intră în magazin. Tabelul arată cel mai bun sistem și, în paranteză, cel mai bun drum cu o promisiune încălcată.

| Sezonul | Nicio piesă greșită | Nora repară în liniște | Gata mâine |
|---|---|---|---|
| Amestecat | Reranker, verificare: 312 $ (230 $) | Patru pagini, model mare, verificare: 310 $ (240 $) | Doar numere: 311 $ (209 $) |
| Primăvara, cu vorbele lor | Patru pagini, model mare, verificare: 326 $ (230 $) | Același sistem: 342 $ (243 $) | Doar numere, electricele pe drumul vechi: 265 $ (225 $) |
| Mecanicii știu numerele | Doar numere: 375 $ (271 $) | Reranker: 370 $ (261 $) | Doar numere: 311 $ (223 $) |

În sezonul al treilea, căutarea fără niciun model câștigă de două ori. E o lecție dorită: când toată lumea știe numărul, modelul are puțin de adăugat.

`src/levels/part.test.ts` joacă fiecare versiune de la lansare cu fiecare versiune de după, pentru toate promisiunile și sezoanele.

**De urmărit când o joci:** dacă scrisoarea și vorba Norei ajung ca să ghicești sezonul, și dacă 12 cereri pe un ecran sunt prea multe.
