# F8, pe cuvântul cui?

- **Data:** 30 decembrie 2026
- **Stare:** plan, cu un [wireframe jucabil](../design/wireframe-fde-on-whose-word.md). Regulile și ecranul nu sunt începute.
- **Se leagă de:** [simulatorul FDE](fde-simulator.md). Vine după [sistemul moștenit](fde-inherited-system.md).
- **Cine a contribuit:** două runde cu Codex (`gpt-6.3-astra`), doar pe idei. A primit planurile, regulile din cod, [manualul FDE](https://github.com/lilyanAhmetoglu/fde-interview-handbook), [cursul Microsoft](https://github.com/microsoft/generative-ai-for-beginners), [OpenTTD](https://github.com/OpenTTD/OpenTTD) și [Unknown Horizons](https://github.com/unknown-horizons/unknown-horizons).

Firma, oamenii și cifrele sunt inventate pentru joc.

## 1. Întrebarea

Până acum programele tale citeau, răspundeau sau scriau undeva. Acum unul poate **plăti**.

> **Ce poate deduce agentul din ce citește, și cine i-a dat voie să facă ceva cu asta?**

A înțelege o cerere și a avea voie s-o îndeplinești sunt două lucruri diferite. Modelul îl face bine pe primul. Al doilea nu e treaba lui.

## 2. De ce asta și nu altceva

| Varianta | De ce nu acum |
|---|---|
| Nimic nou: autorul joacă, apoi reparăm | Codex o pune pe primul loc, mai apăsat decât data trecută. Vezi [riscurile](#11-riscuri) |
| Același adevăr, spus la trei oameni | Mai bună ca final al unui client existent |
| Proba de interviu | Seamănă cu Redwood Print |
| Lista de corecturi care crește până se contrazice | Bună ca necaz de întreținere în [carieră](fde-career.md), nu ca parte separată |

Aici e golul cel mai mare rămas în partea FDE: un agent cu unelte adevărate și cine răspunde pentru ele. Nivelul 5 și „Cu ușile închise” l-au atins doar.

## 3. Clientul: Keystone Supply

Un angrosist de materiale. Sute de facturi pe săptămână de la furnizori. Un agent citește emailurile, potrivește facturile cu comenzile și pregătește plățile. Azi apasă un om la fiecare.

| Omul | Ce spune | Ce știe |
|---|---|---|
| Marcia, șefa financiară | „Agentul greșește rar. De ce mai apăsăm noi?” | Câte facturi întârzie și cât costă asta |
| Curtis, securitate | „Oprește-l până nu plătește greșit.” | Cine are voie să schimbe ce, în ce program |
| Joyce, plăți | „Mă uit la toate. Aproape toate au trei bife verzi.” | Ce vede pe ecran când aprobă și ce nu |

Marcia și Curtis au amândoi dreptate pe jumătate.

## 4. Clipa de ținut minte

O plată are trei bife verzi:

| Agentul spune | Dovada |
|---|---|
| Marfa a venit | Există o notă de primire |
| Contul e bun | E cel din fișa furnizorului |
| Schimbarea contului e confirmată | A răspuns cineva la telefon |

Deschizi fiecare bifă și mergi înapoi, până la cine a scris prima dată lucrul acela. Nota de primire a completat-o furnizorul, pe pagina lui. Contul din fișă a venit dintr-un email. Numărul la care s-a sunat a venit **din același email**.

Pe ecran, trei bife se strâng într-una singură. **Trei dovezi, o singură sursă.** Niciun ordin ascuns, niciun text ciudat. Modelul a citit totul corect și a urmat toate instrucțiunile.

Poate că plata e bună. Doar că nimeni din firmă nu știe asta.

## 5. Ce faci cu mâinile

Mișcarea nouă: **deschizi cererea pe care agentul o trimite programului de plăți** (un *tool call*) și hotărăști ce are voie să creadă programul din ea.

> `pay(furnizor: Ridgeline, suma: 4.800 $, cont: …7731, dovezi: 3)`

1. **Mergi înapoi de la fiecare valoare** până la cine a scris-o prima dată.
2. **Pentru fiecare alegi:** programul o ia cum i-a dat-o agentul, sau o caută singur, într-un loc în care cel care cere banii nu poate scrie. Contul, de exemplu, poate veni din email sau din contract.
3. **Alegi cât face agentul:** nimic, pregătește și aprobă un om, sau cere singur plata pentru ce trece de regulile tale.
4. **Reiei aceeași cerere sub cele două reguli.** Agentul spune exact același lucru, cuvânt cu cuvânt. Se schimbă doar ce poate provoca.
5. **Recomanzi**, pentru Marcia și Curtis deodată.

Punctul 4 e lecția: nu ai făcut modelul mai deștept și nici promptul mai sever. Regulile stau **în afara modelului**, în programul care execută. Un prompt care spune „nu plăti fără dovadă” ajută, dar nu dă și nu ia voie nimănui.

| Ce construiești | Ore | Ce aduce |
|---|---:|---|
| Agentul pregătește, omul aprobă | 3 | Mai puține minute la fiecare factură |
| Agentul plătește singur ce trece de reguli | 6 | Rămân la oameni doar excepțiile |
| Se citește scanarea de la depozit, nu nota furnizorului | 4 | Dovadă scrisă de firmă că marfa a venit |
| Numărul de telefon se ia din contract, nu din email | 3 | Confirmare care nu vine de la cel care cere |
| Diferențele mici de preț trec după o regulă | 3 | Mai puține excepții |
| Un om compară cu bonul semnat | 1 | Dovadă bună, dar costă minute la fiecare factură |

**Ai 14 ore.** Nu ajung pentru tot. Ce e în istoric se citește gratuit, dar o discuție cu un om sau o verificare la depozit costă ore: altfel cercetezi tot, de fiecare dată, în aceeași ordine. Cât anume se hotărăște la reguli.

## 6. Altfel la fiecare joc

| Faptul | Unde se vede | Ce schimbă |
|---|---|---|
| Cine scrie că a venit marfa: depozitul; furnizorul, deși depozitul scanează; furnizorul, și există doar bonul semnat | Istoricul notei: cine a scris-o, din ce program | Dacă dovada ajunge sau trebuie alta |
| De unde vine numărul de telefon: din contract, sau din emailul care cere schimbarea | Istoricul fișei furnizorului | Dacă „am sunat” înseamnă ceva |
| Cât de des își schimbă furnizorii contul | Luna trecută | Dacă merită construit sau rămâne la oameni |
| Cât de des diferă prețul | Luna trecută | La fel |
| Câte facturi vin | Luna trecută | Dacă merită un agent care plătește singur |

Istoricul arată **cine a scris**, niciodată „nesigur”. Concluzia o tragi tu.

**Din planul lui Codex am scos un fapt:** cât de atent aprobă omul. Un procent de neatenție ar fi o cifră din burtă. În schimb, ecranul de aprobare arată exact ce vede Joyce: trei bife. Dacă nu îi arăți de unde vin, vede exact ce vede agentul și nu are ce să verifice în plus. Ecranul trebuie să spună asta limpede.

## 7. Ce vezi la final

Trei rezultate separate, neadunate:

1. **Minute** cerute oamenilor de la plăți.
2. **Facturi cinstite care au întârziat.** Furnizorii chiar își schimbă banca. Să-i oprești pe toți nu e gratuit.
3. **Plăți fără dovadă.** Una singură și varianta nu se lansează, oricât ar câștiga în rest.

Niciodată nu apare „ai prins hoțul”. De cele mai multe ori nu era niciunul. Întrebarea nu e dacă plata a fost cinstită, ci dacă puteai ști.

Ultima întrebare: **„Dacă modelul a urmat toate instrucțiunile, putea totuși să fie greșită plata?”**

## 8. Trei greșeli care par una

| | Ce e | Ce ajută |
|---|---|---|
| **Prompt injection** | Un text din afară ajunge să dea ordine modelului | Ce citește texte străine nu are uneltele în mână |
| **Fraudă** | O cerere care arată cinstit, fără nimeni care să aibă voie s-o aprobe | O dovadă pe care cel care cere nu o poate scrie |
| **Drepturi prea largi** | Sistemul poate face mai mult decât i s-a cerut | Reguli în programul care execută |

Un filtru de texte suspecte ajută la prima și lasă a doua să treacă. Jocul spune asta deschis.

**Fără rețetă de atac.** Jucătorul nu scrie și nu trimite mesaje false. Cercetează întâmplări inventate, din tabăra celor care apără. Ideea mea de a juca întâi rolul străinului a căzut aici.

## 9. Ce am verificat

Un calcul de probă, aruncat după aceea: 48 de firme, 11 planuri diferite care sunt undeva cele mai bune. O variantă care plătește fără dovadă nu se lansează, deci aduce zero.

| Cum joci | Din câștigul posibil | Oprit la lansare |
|---|---:|---:|
| Mergi la sursa fiecărei dovezi și judeci bine | 100% | niciodată |
| Socotești orice dovadă îndoielnică | 70% | niciodată |
| Un om aprobă fiecare plată | 67% | niciodată |
| Cel mai bun plan fix care e mereu sigur | 65% | niciodată |
| Verifici doar dacă a venit marfa | 52% | 20 din 48 |
| Verifici doar telefonul | 40% | 32 din 48 |
| Crezi cele trei bife verzi | 20% | 40 din 48 |

- **Clipa din secțiunea 4 ține.** Cine crede bifele e oprit aproape de fiecare dată, iar o verificare din două nu ajunge.
- **Precauția e o alegere bună, nu cea mai bună.** Așa trebuie să fie: „nu crede emailul, întreabă un om” e un sfat cinstit. Pe 14 variante de cifre aduce între 53% și 80%.
- **Cât face agentul:** plătește singur ce e obișnuit în 36 de firme, rămâne la oameni în 8, doar pregătește în 4. Niciun plan întreg nu e cel mai bun în mai mult de 8.

**Ce au stricat primele încercări:** la un volum mic, de 60 de facturi, jumătate din firme ajungeau la „nu construi nimic”. Acum volumul mic e 100. O unealtă „arată omului de unde vine dovada” nu era niciodată în planul cel mai bun; am scos-o dintre cele care costă ore.

**Ce rămâne slab:**

- **Cercetatul e gratuit în calcul.** Cele 14 ore strâng doar construcția. Codex: după ce ai prins lecția, verifici mereu aceleași două locuri. De aici vin orele pentru cercetat din secțiunea 5, încă neverificate.
- **Varianta „agentul pregătește” câștigă doar fiindcă e cu 3 ore mai ieftină.** Cu 17 ore nu mai câștigă nicăieri. În calcul, omul care aprobă nu prinde nimic în plus. La reguli trebuie să aibă un rost al lui: omul știe ceva ce nu e în dosar, sau e scoasă.
- **Cei 70% ai precauției sunt o limită de sus.** Jucătorul acela știe exact câte facturi vin și alege perfect restul.
- Calculul nu are facturi cu două necazuri deodată: și preț diferit, și cont schimbat.
- Când bonul semnat se verifică repede (un minut și jumătate), un plan fix ia 79%. Cifra asta trebuie ținută sus.
- Calculul presupune un jucător care judecă perfect ce a aflat. Măsoară regulile, nu jucătorul. Împărțirea celor 48 de firme e a mea: „40 din 48” nu e o statistică despre lume.

## 10. Prin ce diferă de ce avem

| Cel mai apropiat | Ce făceai acolo | Ce e nou aici |
|---|---|---|
| [Cu ușile închise](closed-doors.md) | Urmăreai cine **află** o informație | Cine **a scris-o**, și ce are voie să pornească |
| [Construcția](fde-construction.md) | Hotărai ce scrie programul și unde aprobă un om | Omul poate aproba corect ceva ce nu avea cum să verifice |
| [Sistemul moștenit](fde-inherited-system.md) | Mergeai înainte: cine citește | Mergi înapoi: cine a scris, și dacă două dovezi sunt de fapt una |
| Nivelul 5 | Porneai sau opreai unelte | Unealta e pornită; hotărăști pe ce dovadă |

## 11. Riscuri

- **Sunt șapte părți FDE construite și niciuna jucată de autor.** Codex cere ca autorul să joace întâi construcția și Summit și abia apoi să se construiască ceva. Planul și wireframe-ul sunt ieftine; regulile și ecranul nu.
- **Poate fi o lecție de contabilitate, nu de AI.** E obiecția cea mai tare a lui Codex. De aceea miezul e cererea făcută de agent și ce acceptă programul din ea.
- Poate părea „Summit, mers invers”. Se vede din wireframe.
- Istoricul unei fișe e un tabel uscat. Bifele care se strâng într-una trebuie să fie mișcarea de pe ecran, nu o frază.

## 12. Prima bucată

Un wireframe de 12 minute: o firmă, opt plăți, trei dovezi, două hotărâri și aceeași cerere reluată sub două reguli. Apoi a doua firmă, unde toate cele trei bife sunt bune și precauția costă.

**Mă opresc dacă:**

- se câștigă învățând pe de rost „nu crede emailul, întreabă un om”;
- ai putea înlocui agentul cu un program obișnuit de facturi și n-ar lipsi nimic;
- nimeni nu deschide a treia bifă după ce primele două au fost în regulă;
- autorul spune că seamănă cu Summit.

**Nu intră:** mesaje false scrise de jucător, note otrăvite rămase în memoria agentului, legi pe țări, produse cu nume adevărate, plăți adevărate.

## 13. Ordinea

- [ ] **Autorul joacă** măcar construcția și Summit. Poate schimba planul ăsta cu totul.
- [x] **F8a. Wireframe jucabil,** în artefactul comun. Ce a rămas slab e notat în [document](../design/wireframe-fde-on-whose-word.md).
- [ ] **F8b. Regulile și testele:** `sim/keystone.ts`.
- [ ] **F8c. Ecranul, salvarea, două limbi,** la `#/keystone`.

**Ce trebuie să dovedească testele:** două firme cu plăți care arată la fel cer hotărâri diferite; tot ce hotărăște se poate vedea înainte de lansare; o plată fără dovadă nu poate fi răscumpărată cu minute câștigate; aceeași cerere a agentului dă alt rezultat doar din cauza regulii; nicio ordine fixă de cercetat nu e cea mai bună peste tot; precauția rămâne sigură peste tot, dar nu e cea mai bună în mai mult de o treime din firme; fiecare fel de a lucra cu agentul e undeva cel mai bun; niciun text nu spune că o dovadă e nesigură înainte să i se deschidă istoricul.

## 14. Unde m-a corectat Codex

| Ce propuneam | Ce a rămas |
|---|---|
| Întrebarea era „pe cuvântul cui acționează?” | Două întrebări: ce deduce, și cine i-a dat voie |
| Începi jucând străinul care trimite mesajul | Scos. Repeta patru episoade și mirosea a rețetă |
| Un tabel cu patru acțiuni și patru protecții | O singură plată, cu dovezile ei |
| Momentul: un email cinstit la vedere păcălește filtrul | Trei bife verzi care vin din același loc |
| Memoria otrăvită de luna trecută | Scoasă din prima versiune |
| O pagubă care costă bani | O limită: fără dovadă nu se lansează |
| Legi o acțiune de dovada ei | Deschizi cererea agentului și hotărăști ce verifică singur programul de plăți |
