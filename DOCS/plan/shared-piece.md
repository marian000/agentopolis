# Versiunea 6: o construiești de două ori?

- **Data:** 28 decembrie 2026
- **Stare:** construită pe 28 decembrie 2026 (`#/twice`), după [wireframe](../design/wireframe-shared-piece.md#ce-a-ieșit-în-joc). Așteaptă să fie jucată de autor.
- **Se leagă de:** [capitolul 2](chapter-2.md#4-versiunile), versiunea 6. Vine după [„Piesa greșită”](../design/wireframe-wrong-part.md).
- **Cine a contribuit:** o rundă cu Codex (`gpt-6.3-astra`), doar pe idei, apoi una pe wireframe. A primit codul, planul, calculul de probă, [manualul FDE](https://github.com/lilyanAhmetoglu/fde-interview-handbook) și [cursul Microsoft](https://github.com/microsoft/generative-ai-for-beginners).

Toate cifrele sunt inventate pentru joc.

## 1. Întrebarea

Versiunea 5 întreabă: „schimbarea mea a făcut bine aici?”. Versiunea 6 întreabă: **„cine mai depinde de ce am schimbat?”**

La Nora merge deja un cititor. Ia avizul de la furnizor, scoate din el numărul piesei, bucățile, prețul și data, apoi un tool le trece în stoc. Frank vrea și el unul. Îl folosești pe același sau faci o copie?

## 2. Cum se joacă

Un singur job de 15–25 de minute, patru săptămâni care trec repede, 24 de ore de lucru. O oră rămasă aduce 7 $.

1. **Desfaci cititorul.** Vezi două avize adevărate, unul de la Nora și unul de la Frank, și sortezi ce e în cititor. Codul se poate împărți. Documentele, parolele, exemplele și drepturile rămân la fiecare client.
2. **Alegi cum pornește Frank:** același cititor (3 ore, fiindcă scoți din el ce e doar al Norei) sau o copie (o oră).
3. **În fiecare săptămână cineva cere o schimbare.** Agentul o scrie în 3 ore. Tu o încerci pe avizele fiecărui client și hotărăști unde ajunge.
4. **În săptămâna 3 vine o scrisoare** despre schimbarea din săptămâna 4. O citești înainte să hotărăști.
5. **La final** vezi cele două sisteme alături, orele, banii și ce versiune are fiecare.

### Ce poți face cu o schimbare

| Mișcarea | Costă | Ce urmează |
|---|---:|---|
| O dai la amândoi | 3 h | Dacă la celălalt „2 x” înseamnă altceva, stocul lui iese greșit |
| O dai doar cui o cere | 3 h | Celălalt rămâne pe versiunea veche. Următoarea versiune aduce și ce ai sărit |
| O faci setare pentru fiecare | 5 h | Fiecare setare cere o oră de teste în plus la orice versiune de după |
| Faci setare dintr-o schimbare mai veche | încă 2 h | Repari abia când te lovești de ea |
| Dai doar repararea, fără restul versiunii | încă 3 h | Doar când cei doi au versiuni diferite |
| Desparți codul | 0 h acum | De aici încolo, orice reparație comună se face de două ori |
| O lași | 0 h | Cine o cerea scrie liniile de mână, 7 $ fiecare |

### Momentul greu

Săptămâna 2: Nora cere ca „2 x” să însemne o cutie cu două plăcuțe. La Frank înseamnă două bidoane, deci dai versiunea doar Norei.

Săptămâna 3: pe aviz sunt piese care vin mai târziu, iar cititorul le trece în stoc. O reparare îi ajută pe amândoi. O încerci la Frank. Piesele care lipsesc ies bine, dar bidoanele se strică: **versiunea nouă aduce și schimbarea pe care o ținuseși departe de el.**

Aici jucătorul descoperă singur ce înseamnă *versiune*, *backport* și *setare*, înainte să afle cuvintele.

## 3. Drepturile

Același tool, drepturi diferite:

- La Nora, cititorul poate scrie în stoc. O greșeală se poate anula.
- La Frank poate doar să propună, iar el aprobă. Foaia lui nu păstrează ce era înainte.

Dreptul stă în contul fiecărui client, nu în prompt și nici în codul comun. Dacă îl împarți odată cu codul, Frank primește dreptul Norei. Jocul arată ce a cerut cititorul și ce i s-a permis.

## 4. Trei sezoane, trei răspunsuri

Mai mult e mai bine: plata clienților, minus pierderile, plus 7 $ pentru fiecare oră rămasă. Cifrele sunt calculate din avize, după ce au fost încercate toate planurile. Tabelul întreg, cu obiceiurile, e în [wireframe](../design/wireframe-shared-piece.md#cifrele).

| Sezonul | Cel mai bun plan | Rămâi cu |
|---|---|---:|
| Același angrosist: aproape tot ce se schimbă e comun | Cod comun. Ții diferența departe de Frank, apoi o faci setare când te lovești de ea | 324 $ |
| Meserii diferite: ce ajută la unul strică la celălalt | Copie de la început | 338 $ |
| Diferența vine târziu, iar ultima schimbare e doar a Norei | Cod comun, Frank rămâne liniștit pe versiunea veche | 345 $ |

Niciun obicei nu câștigă peste tot.

**Jucătorul nu trebuie să ghicească sezonul.** Înainte de alegere vede furnizorii, câte două avize vechi de la fiecare și cum își numără fiecare stocul. Uneori amândoi au același furnizor și tot numără diferit. Furnizorul e un indiciu, nu răspunsul.

## 5. Ecranul

Un singur banc, cu două drumuri care se văd mereu:

```text
NORA     Aviz  →  Cititor v2  →  1 cutie, 2 plăcuțe  →  scris în stoc
                      ↑
                 v3 propusă        [Încearcă la Nora]  [Încearcă la Frank]
                      ↓
FRANK    Aviz  →  Cititor v1  →  2 bidoane           →  propus lui Frank
```

- Iei schimbarea și o pui pe drumul unui client. Avizele lui se reiau și vezi ce câmpuri s-au schimbat. Gestul de bază e **să încerci aceeași schimbare în altă prăvălie**.
- Pui versiunea pe un drum sau pe amândouă. Muți o regulă în setările unui client.
- Totul merge cu clic și din tastatură. Un singur panou deschis o dată.
- Trebuie să încapă la 1280×720 în ambele limbi.

## 6. Ce trebuie să dovedească testele

1. **Separarea:** nicio versiune, copie sau încercare nu mută date, exemple sau drepturi de la un client la altul. O încercare nu schimbă stocul.
2. **Versiunile:** ce ai sărit ajunge exact cu următoarea versiune, copiile merg separat, iar revenirea la o versiune veche nu șterge ce s-a scris deja în stoc.
3. **Strategiile:** cele trei sezoane au câștigători diferiți, niciun obicei din tabel nu câștigă peste tot, iar orice pagubă se vede dinainte într-o încercare.

Rezultatul unui aviz se calculează din câmpurile lui și din versiunea clientului. Nu e scris de mână.

## 7. Ce am schimbat după calcul și după Codex

| Prima variantă | Acum |
|---|---|
| Setarea se făcea doar pe loc | O schimbare veche poate deveni setare mai târziu |
| Setarea nu costa nimic după aceea. Era aproape mereu cel mai bun răspuns | O oră de teste la fiecare versiune următoare |
| Cine rămânea pe versiunea veche părea dator | Uneori versiunea veche e alegerea bună, iar un sezon arată asta |
| Ultima săptămână venea din senin | O anunță o scrisoare |
| „Informația e în context, dar nu e folosită” intra tot aici | Se mută la un client cu multe documente. Aici sunt deja versiuni, setări și drepturi |

A doua rundă, pe wireframe, e [în documentul lui](../design/wireframe-shared-piece.md#ce-a-schimbat-codex).

## 8. Ce rămâne de lămurit

- **Locul pe ecran:** rezolvat. Săptămânile încap la 1280×720 în ambele limbi, iar rezultatul de la final se derulează.
- **Firma adusă de jucător:** nu a intrat. Toți primesc aceeași Nora și același Frank, iar banii de aici nu ajung în firmă.
- **Locul pe drum:** oprirea 12, după „Piesa greșită”.

**Întrebarea de după joc:** „Avizul cărui client te-a făcut să oprești o versiune făcută pentru altcineva?”

## 9. Pașii

- [x] Wireframe care se poate juca, cu avize adevărate și cifrele refăcute din ele.
- [x] Încă o rundă cu Codex, pe wireframe.
- [x] Regulile, textele, ecranul și testele în joc.
- [x] Oprirea nouă pe drum, indiciile și turul.
