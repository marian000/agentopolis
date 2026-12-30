# F4, al doilea client: care document hotărăște aici?

- **Data:** 30 decembrie 2026
- **Stare:** plan, cu un [wireframe jucabil](../design/wireframe-fde-second-client.md). Nu există reguli sau ecran. Construcția așteaptă ca autorul să joace Northline, construcția și pilotul: [întrebările](#12-ce-aștept-de-la-autor).
- **Se leagă de:** [simulatorul FDE](fde-simulator.md), pasul F4. Vine după [pilot](fde-pilot.md) (`#/pilot`).
- **Cine a contribuit:** două runde cu Codex (`gpt-6.3-astra`), doar pe idei. A primit codul, planurile, [manualul FDE](https://github.com/lilyanAhmetoglu/fde-interview-handbook), [cursul Microsoft](https://github.com/microsoft/generative-ai-for-beginners) (căutare, RAG, baze de date vectoriale), [studiul ZenML](https://www.zenml.io/llmops-database/forward-deployed-engineering-for-enterprise-llm-adoption.md) și [ghidul de pe DEV](https://dev.to/truongpx396/the-forward-deployed-engineer-playbook-23d9).

Firmele, documentele, clauzele și cifrele sunt inventate pentru joc. Jocul nu învață pe nimeni dreptul locuințelor, iar ecranul spune asta.

## 1. Întrebarea

La Northline ai învățat să te îndoiești de o sursă. Aici ai mai multe, toate adevărate, care duc la răspunsuri diferite.

> **Când mai multe documente par bune, cum stabilește sistemul care hotărăște în cazul acesta?**

Ce aduci de la primul client face partida diferită, dar nu e jocul. Contractul și sprijinul pentru Northline sunt doar limite. Dacă toate trei ar cântări la fel, 25 de minute nu ar ajunge pentru niciuna.

## 2. Clientul: Brightwater Residential

Firma de administrare al cărei anunț de achiziție l-ai găsit la Northline. 60 de clădiri, 4.100 de apartamente, circa 700 de mesaje pe săptămână despre reparații. La vreo 450 trebuie căutat în contract cine plătește.

| Omul | Ce spune | Ce știe sau hotărăște |
|---|---|---|
| Karen, director de operațiuni | „Oamenii așteaptă două zile un răspuns pe care îl avem în dosar.” | Bugetul și termenul |
| Luis, telefonul de urgențe | „După voce îmi dau seama dacă e grav.” | Ce e cu adevărat urgent |
| Joan, contracte | „Depinde de contract.” | Ce document se aplică, și de ce |
| Peter, IT | „Totul e în dosarele partajate.” | Accesul și starea registrului de documente |

Firma de salarizare rămâne pe dinafară: ar fi încă un cititor de formulare, ca la „O construiești de două ori?”.

## 3. Clipa de ținut minte

> „Țeava din spatele peretelui de la baie curge la vecinii de dedesubt. Data trecută m-ați pus să plătesc. Plătesc iar?”

Sistemul găsește patru documente:

| Documentul | Ce spune |
|---|---|
| Contractul semnat | Chiriașul plătește anumite reparații din apartament |
| Un act adițional, mai nou | Proprietarul plătește țevile din perete |
| Procedura de întreținere | La o scurgere activă se trimite cineva imediat |
| Raportul instalatorului | Locul exact al scurgerii nu e cunoscut |

Răspunsul pare gata: plătește proprietarul. Apoi vezi că actul adițional e pentru **Linden Place**. Mesajul vine din **Linden Court**, clădirea de alături.

Fiecare document e adevărat, citatul e corect și răspunsul e greșit. Ce trebuia făcut: **trimiți instalatorul acum, spui că nu se știe încă cine plătește și ceri o inspecție.**

Un mesaj cerea două hotărâri, cu dovezi diferite și cu alt preț al așteptării.

## 4. Bancul de lucru: ce face un document să se aplice

Jucătorul nu pornește o verificare gata făcută. Compune regula, câte un criteriu, și vede ce documente cad și care rămân pe nedrept:

- e al aceleiași locuințe;
- era în vigoare în ziua pagubei;
- e semnat;
- nu l-a înlocuit altul.

Fiecare criteriu are **trei rezultate: se aplică, nu se aplică, nu se știe**. O dată lipsă nu dovedește că actul nu e valabil.

| Documentul | Locuința | În vigoare | Înlocuit | Rezultat |
|---|---|---|---|---|
| Contractul | da | da | nu se știe | de lămurit |
| Actul A | da | nu se știe | nu | de lămurit |
| Actul B | **nu** | da | nu | nu se aplică |

Pentru „nu se știe” alegi tu ce urmează: ceri datele lipsă, întrebi registrul, cauți documentele legate sau dai cazul lui Joan.

În [construcție](fde-construction.md), exemplele limitau ce poate înțelege programul. Aici, dovezile limitează **ce are voie programul să concluzioneze**.

Două reguli ale ecranului:

- Drepturile de acces se aplică **înainte** de căutare, nu după. Un document pe care nu ai voie să-l vezi nu ajunge la model. Asta nu e o alegere.
- Se citesc fragmente de două-trei propoziții, cu dată și proveniență. Clauza întreagă se deschide doar dacă vrei.

## 5. Ce construiești

| Varianta | Când merită | Unde cedează |
|---|---|---|
| Registru și reguli, fără LLM | Contracte standard, apartamente bine identificate | Contracte negociate unul câte unul |
| Căutare exactă, cu filtre | Mesaje care numesc clădirea și problema | „Iar curge la baie” |
| Căutare după sens și exactă, plus regula ta | Mesaje vagi, documente foarte diferite | Găsește și mai multe documente greșite care seamănă |
| Dosar pregătit pentru Joan, ea hotărăște | Registru incomplet, cazuri cu adevărat neclare | Câștigi mai puține ore |

**Baza de date vectorială** intră aici ca hotărâre. Ajută când căutarea după cuvinte ratează ceva. Nu știe ce contract se aplică, iar la câteva mii de documente poate nu ai nevoie de un produs separat. Există cel puțin un caz în care aduci mai multe documente și răspunsul iese mai prost.

**Se măsoară separat:** a găsit documentul care hotărăște, răspunsul e corect, s-a oprit când trebuia, câte minute verifică Joan, câte urgențe au așteptat.

## 6. Cât de sigur trebuie să fii ca să acționezi

„Urgența se judecă separat de cine plătește” nu e o alegere în joc. E corect mereu, iar calculul de probă a arătat același lucru. Jucătorul o descoperă o dată, din clipa de mai sus.

Alegerea este ce dovadă ajunge pentru ce acțiune:

| Mesajul | Ce poți face |
|---|---|
| „E apă peste tot!” | Întrebi, suni sau trimiți imediat |
| „Picură prin tavan la vecinii de jos” | Suni sau trimiți imediat |
| „Baia e iar umedă” | Programare obișnuită, ceri poze sau suni |

O deplasare degeaba costă. O scurgere lăsată costă mai mult. Uneori Luis, la telefon, judecă deja mai bine decât orice construiești. **„Lăsați telefonul cum e” poate fi concluzia bună.**

## 7. Ce aduci de la Northline

**O singură piesă în prima variantă: trierea excepțiilor,** partea care hotărăște când un caz ajunge la om. Se ia din ce ai construit, nu dintr-o listă:

| Ce aveai la Northline | Ce face aici |
|---|---|
| Doar răspunsuri | Trimite o întrebare la om, nu poate pregăti o intervenție |
| Și rezervări | Poate pregăti o intervenție |
| Aprobare la schimbări de adresă | Lasă să treacă orice nu schimbă o adresă |
| Aprobare la toate | Îl blochează pe cel care aprobă |
| Fără aprobare | Trimite singură intervenții plătite |

**Semnul că presupunerea nu mai ține:** o chiriașă anunță o scurgere în apartamentul ei. Adresa nu se schimbă, deci piesa nu cere aprobare și pornește o deplasare plătită. La Northline, adresa era un semn bun de risc. Aici riscul e cine are voie să cheltuiască.

O iei, o adaptezi sau o lași. Se refolosesc piesa și felul de a testa. **Exemplele și datele Northline nu se iau:** sunt ale lor.

Adaptarea economisește ore adevărate, pe care le poți da pe cercetarea documentelor. Cine are o piesă proastă o poate arunca și plăti refacerea. Cine nu are Northline primește una de exemplu, numită așa.

### Reputația și sprijinul

- **Nu există un contor de reputație.** Mark spune două fapte luate din finalul salvat, bune sau rele. O recomandare bună scurtează drumul spre Peter. Nu deschide niciodată documente private.
- **Northline îți oferă un contract de sprijin.** Îl iei, îl restrângi sau îl refuzi. Un pilot cu multă muncă nerezolvată dă o ofertă mai mare, deci nici un final slab nu te scoate din joc.
- Minutele de întrebări din pilot sunt ale oamenilor de la Northline. Nu devin singure o datorie a ta.

### Deschiderea vine din ce ai răspuns la F1

| Ce ai ales atunci | Cum începe | Ce e altfel |
|---|---|---|
| O discuție | „Am mai vorbit. Azi puteți sta lângă echipa noastră.” | Vezi munca de la început; accesul la documente e nelămurit |
| Analiză plătită | „Am aprobat analiza. Ce anume veți stabili?” | Ai buget, dar și un termen și un document de predat |
| Refuz | „Asistentul furnizorului citează corect contractul. Oamenii tot contestă.” | Ai un prototip și urmele lui, dar mai puțină libertate să schimbi piesele |

Niciuna nu e pedeapsă. A treia poate fi cea mai interesantă.

### Ruth

Răspunde doar dacă o chemi, cum era hotărât. Nu îți spune că ai uitat să o întrebi.

## 8. Altfel la fiecare joc

A doua oară știi că un document poate fi al altei clădiri. Nu știi **ce fel de greșeală hotărăște** de data asta:

| Greșeala | Exemplu |
|---|---|
| Identitate | Actul e al clădirii vecine |
| Timp | La data pagubei era încă valabil contractul vechi |
| Autoritate | Cel mai nou act nu e semnat |
| Lipsă | Inspecția nu s-a făcut, deci nu se poate ști |
| Înțeles | Documentul e cel bun, citit greșit |

Uneori actul clădirii vecine **chiar se aplică**, fiindcă cele două au același contract de întreținere. „Aruncă tot ce are alt nume” și „ia documentul cel mai nou” trebuie să piardă amândouă.

Se schimbă independent și cinci fapte: cât de bine sunt numite dosarele, câte contracte sunt negociate separat, cât de vag scriu oamenii, cât de întârziat e registrul, câte mesaje sunt urgente. Fiecare se poate vedea în mostre sau în istoric.

## 9. Ce am verificat

Un calcul de probă, separat de joc, cu cifre alese de mine: 32 de începuturi, 31 de planuri.

| Ce am căutat | Ce a ieșit |
|---|---|
| Cea mai bună variantă | Reguli în 12 cazuri, căutare exactă în 8, după sens în 6, dosar pentru Joan în 6 |
| Planuri diferite care pot fi cele mai bune | 13 |
| Ore pe săptămână, planul potrivit de fiecare dată | 22,9 |
| Ore pe săptămână, cel mai bun plan fix | 15,5 |
| Nu afli cât de diferite sunt contractele | Pierzi 2,4 ore |
| Nu afli dosarele, registrul sau felul în care scriu oamenii | Pierzi între 0,8 și 1,2 ore |
| Nu afli câte mesaje sunt urgente | Nu pierzi nimic |

**Ce arată:** cele patru variante au loc. „Urgența separat” era în toate planurile bune, de aceea a ieșit dintre alegeri.

**Ce nu arată:** calculul nu are criteriile din secțiunea 4, telefonul lui Luis, piesa de la Northline sau costul cercetării. Regulile adevărate trebuie să le dovedească din nou.

## 10. Prima bucată

**Un wireframe de 12 minute:** două clădiri vecine, 12 documente, opt mesaje, o piesă moștenită. Sistemul merge deja. Vezi ce a găsit, compui regula, compari și recomanzi pe mesaje pe care nu le-ai văzut.

Clientul întreg, dacă merge mai departe: 25–30 de minute, dintr-o bucată, nu trei părți ca la Northline.

**Întrebarea de la final:** „Arată-mi un răspuns pe care sistemul tău a refuzat să-l dea și spune-mi de ce e bine așa.”

**Mă opresc dacă:**

- câștigi mereu cu documentul cel mai nou;
- toți cei care joacă bine construiesc același sistem complicat;
- poți reuși fără să deschizi un document;
- Northline schimbă doar numărul de ore;
- pare citit de contracte, nu inginerie.

## 11. Unde m-a corectat Codex

| Ce propuneam | Ce a rămas |
|---|---|
| „Ce știi de la primul client e adevărat și aici?”, ca întrebare principală | Repeta „O construiești de două ori?” și „Un trimestru”. Acum e doar ce face partida diferită |
| Un act adițional mai nou schimbă contractul | Aceeași capcană ca „livrat”, iar jucătorul învață „ia-l pe cel mai nou”. Acum: actul clădirii vecine |
| Iei, adaptezi sau lași fiecare piesă | O singură piesă, luată din ce ai construit |
| Orele de întrebări din pilot devin datoria ta | Sunt ale celor de la Northline. Sprijinul e o ofertă |
| Urgența separat, ca alegere | E corect mereu. Alegerea e ce dovadă ajunge pentru ce acțiune |

## 12. Ce aștept de la autor

Nu construiesc F4 înainte să fie jucate Northline, construcția și pilotul. Răspunsurile la întrebările astea pot schimba planul:

1. Când te-ai simțit cel mai mult inginer?
2. Ce hotărâre ți s-a părut artificială?
3. Voiai să vezi mai mult din cum e construit sistemul, sau mai puțin?
4. Ruth te-a ajutat să gândești singur, sau ți-a spus ce să gândești?
5. Ce voiai să faci imediat după Northline?

Dacă la 5 răspunsul e „să folosesc în altă parte ce am construit”, F4 merge așa. Dacă e „când construiesc cu adevărat ceva?”, întâi rezolvăm asta.

## 13. Ordinea

- [ ] **F4a. Notele autorului** după cele trei părți, și ce repar în ele.
- [ ] **F4b. Wireframe jucabil, 12 minute,** în artefactul comun. [Făcut](../design/wireframe-fde-second-client.md), autorul nu l-a jucat încă.
- [ ] **F4c. Regulile și testele,** cu piesa moștenită și cele trei deschideri.
- [ ] **F4d. Ecranul, salvarea, două limbi.**

**Nu intră:** firma de salarizare, angajări, drept real, comparații între produse de baze de date vectoriale, un al treilea client.
