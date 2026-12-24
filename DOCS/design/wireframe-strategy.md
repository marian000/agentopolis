# Wireframe: trei zile la Frank

- **Artifact:** https://claude.ai/artifact/TBBCVD3iqCWgs9ESmsMLwD, pagina „Three days at Frank's”
- **Stare:** aprobat și construit în joc pe 23 decembrie 2026.
- **Pentru:** etapa 6 din [extindere](../plan/strategy-expansion.md)

Se poate juca: butoanele de alegere funcționează pe fiecare planșă.

## Planșele

| Planșă | Ce faci | Ce învață |
|---|---|---|
| Day 1: the spec | Alegi instrucțiuni pentru agent, din patru ore, și repeți cu un client | Specificație, criterii de acceptare |
| Day 2: review the change | Apeși pe linii din cod, rulezi din nou cele două teste, alegi reparația | Revizuirea codului scris de un agent, teste slăbite, dubluri |
| Day 3: the bill | Pui unelte pe hartă până scade factura | Cache, router, limite, costuri |
| Your week at Frank's | Vezi ce ai hotărât, ce s-a întâmplat și ce altă cale exista | Compromisuri |

## Cum e făcut ecranul

- Harta e mare și stă mereu sus. Alegerile sunt într-o bandă jos. Panoul din dreapta a dispărut.
- În colțuri: vorbele lui Frank, prognoza sau factura, și ce s-a întâmplat ultima dată.
- Verde înseamnă că merge, galben că merge cu un preț, roșu că a pățit-o cineva. Textul spune mereu același lucru ca și culoarea.
- Problema se vede pe hartă: bilete dispărute de pe panou, două mașini la o ușă, camioane blocate la modelul mare.
- Terenul e verde pal, pe fundal gri-albastru. Planul cerea teren gri-albastru, dar orașul părea stins.
- Codul are opt linii. La apăsare, explicația apare pe hartă și se aprinde locul afectat.

## Verificat

- Ziua 1: toate combinațiile de cel mult patru ore. Două rezolvă tot fără coadă.
- Ziua 3: toate combinațiile de cel mult patru ore. Trec două idei, cache-ul reîmprospătat (250) și routerul (280).
- În wireframe, ziua 2 depășea 1280×720 cu 13 pixeli. În joc încape.

## Ce s-a schimbat în joc față de wireframe

- **Mișcare.** Mașinile și camioanele circulă la repetiție și în timpul zilei. Semnele de deasupra lor (bifă, X, ceas, semn de întrebare) spun rezultatul fără culoare. Cu „reduced motion” scena sare la final.
- **Panoul cu programări** stă în colțul din dreapta jos, ca să nu acopere clădirile.
- **Ziua 2 scade orele** și arată codul agentului pentru fiecare reparație. Testul se alege separat. Dacă rămâne testul slăbit, reparația se pierde vineri.
- **O oră nefolosită aduce 100 de credite.** Așa se vede cât costă o regulă în plus.
- **Zilele se leagă.** Cazurile trimise lui Frank în ziua 1 îi ocupă timpul din ziua 2.
- **Raportul folosește alegerile reale**, apoi vine săptămâna cu zăpadă, cu aceleași hotărâri.

## Ce nu e încă în joc

- Cartierul de teste ca loc separat. Tracing și lansarea treptată sunt opțiuni la Harbor Hotel.
- Camioane transparente la repetiție și drumul aprins al unei cereri. Repetiția arată o singură mașină, cu semnul ei.

## Contractele și nivelul 2 (etapa 7)

- Contractele folosesc același ecran ca zilele: harta, patru colțuri, banda de jos. Fiecare client are portret și culoare la copertină.
- Clădirile opționale apar pe un loc gol abia când alegi unealta lor.
- Nivelul 2 are acum harta mare. Panoul din dreapta a devenit un colț cu cele două ținte, iar cartonașele clădirilor stau în bandă, lângă fila cu codul.
