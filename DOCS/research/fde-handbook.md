# Manualul de interviu FDE și ce aduce jocului

Citit pe 24 decembrie 2026: [fde-interview-handbook](https://github.com/lilyanAhmetoglu/fde-interview-handbook), de Lilyan Aldimashki. Discutat cu Codex (`gpt-6.3-astra`) în aceeași zi. Nimic de aici nu e construit.

## Ce este

Un manual de 843 de pagini pentru interviul de *forward deployed engineer* (FDE): inginerul care construiește un sistem AI împreună cu un client, în sistemele lui, până când îl folosesc oameni adevărați. Are 30 de capitole, 268 de întrebări, 15 proiecte reale și șase interviuri de probă.

**Cât de sigur e.** Autorul spune că textul e scris de un model AI (Claude) și verificat de alt model. Circa 4 din 10 întrebări raportate vin de la candidați, restul de la site-uri de pregătire sau din presă. Clienții și cifrele din exemple sunt inventate. L-am citit pe bucăți: capitolele despre meserie, client, proiecte reale, interviu și incidente, nu toate cele 843 de pagini.

**Licența.** Textul e CC BY-NC-SA 4.0, codul e MIT. Luăm idei, cu oamenii, cifrele și cuvintele noastre. Nu copiem și nu traducem pasaje, altfel și textul jocului ar trebui dat sub aceeași licență.

## Ce are deja jocul

Tokeni, context, RAG, agenți, evals, cost, găsirea problemei adevărate, contract, negociere, refuz, scope creep, criză, depanare. Manualul le confirmă ca subiecte bune.

## Ce lipsește

| Ideea | Schimbă ce faci în joc? | Ce facem cu ea |
|---|---|---|
| Sistemul merge, dar nu îl deschide nimeni | Da: urmărești omul, nu cererea | Versiunea 3 |
| Verificarea mănâncă timpul câștigat | Da: verifici tot, doar excepțiile sau nimic | Versiunea 3 |
| Pilot cu regula de oprire scrisă înainte de rezultate | Da: te legi, apoi suporți | Versiunea 3 |
| „Nu sunt sigur” ca răspuns permis | În parte: la Frank cazurile neclare ajung deja la Gus | Versiunea 3, alegi tu care |
| Verifici ce a scris un agent | Există pe bucăți | Versiunea 3, la reparație |
| Interviul | Da: cazuri nevăzute, puține acțiuni | Verificarea competențelor, etapa 9 |
| Omul de la securitate care nu dă acces | Doar dacă poate opri lucrarea | Maple Dental, mai târziu |
| Cum citești o reclamă: cine a măsurat, față de ce | Doar dacă verificarea costă ore | Când se poate cumpăra un serviciu |
| Mesajul către client în timpul unui incident | Aproape numai text | Nu acum |
| Algoritmi, SQL, ghiduri de firme, salariu | Nu se potrivesc cu jocul | Rămân în manual |

## Ce a găsit Codex în jocul nostru

Cel mai important lucru nu vine din manual. În primele patru săptămâni, patronul numără din nou **aceleași cazuri de la vizită** (`works` în `src/sim/weeks.ts`). Un sistem poate deci să-și țină promisiunea la nesfârșit și să nu mai ajute pe nimeni. În loc să ascundem asta, o facem descoperirea versiunii 3:

> Ai respectat tot ce scrie în contract. Clientul pleacă, fiindcă sistemul nu îi mai câștigă timp.

## Propunere pentru versiunea 3, „Ieri mergea”

Cele patru săptămâni rămân cum sunt. Se adaugă **o săptămână jucată, a cincea**. Săptămânile 6–12 se calculează. Sună un singur client, dintre cei la care ai ceva pornit.

Același simptom de fiecare dată: ieri au venit 12 cereri și doar 4 s-au rezolvat repede. Cauza diferă:

| | Nu îl deschide nimeni | Răspunde greșit | Se verifică prea mult |
|---|---|---|---|
| Semnul dinainte, la Nora | Are un ecran nou de comenzi | Un furnizor își unește cataloagele | O regulă nouă de aprobare |
| Semnul dinainte, la Frank | Telefonul s-a mutat la alt birou | Apare un al treilea elevator | Gus a prins o greșeală și vrea să vadă tot |
| Cereri trecute prin sistem | 4 din 12 | 12 din 12 | 12 din 12 |
| Răspunsuri bune | 4 din 4 | 4 din 12 | 12 din 12 |
| Rezolvate repede | 4 | 4 | 4 |
| Reparația potrivită | Îl muți unde lucrează omul | Repari datele sau potrivirea | Verificare doar la cazurile neclare |

1. **Cercetezi**, pe ore: privești omul (2 h), compari cererile de ieri cu ce s-a comandat (1 h), repeți testul vechi (1 h). Testul vechi trece mereu. Asta e lecția, deci patronul nu ți-o spune dinainte.
2. **Repari.** Agentul propune o schimbare, tu citești și hotărăști: primești, trimiți înapoi, refuzi. „Un model mai mare” e mereu în listă și nu ajută la niciuna dintre cauze.
3. **Pilot.** Alegi regula de pornire înainte să vezi rezultatul: câte rezolvate, câte greșeli, câte minute de verificat. Apoi 12 cereri noi, în *shadow mode*: sistemul răspunde, dar nu acționează nimeni.
4. **Hotărăști:** pornești, mai repari o dată sau retragi.
5. **Săptămâna 12** arată separat promisiunea, folosirea, munca bună, minutele și dacă rămâne clientul.

**Unde nu am urmat ce a spus Codex.** El lăsa patronul să anunțe că testul vechi trece; atunci repetarea lui nu mai are rost. El strica reparația agentului „din când în când”; la noi trebuie să aibă un semn care se vede. Reparațiile lui erau doar pentru Nora, dar în al doilea joc ea poate să nu aibă niciun sistem, așa că am adăugat cauzele de la Frank.

**De ce nu Maple Dental acum:** un client nou, cu drepturi de acces și mai mulți oameni, e o versiune întreagă. Frank are deja un patron, o recepționeră și un mecanic cu interese diferite.

## Propunere pentru verificarea competențelor

O zi de interviu, cu trei runde pe cazuri nevăzute: afli ce îi trebuie unui client, găsești greșeala într-o schimbare făcută de un agent, hotărăști ce faci cu un sistem care merge mai prost. Nu e test-grilă, fiindcă:

- ai un număr de acțiuni, nu un cronometru;
- după fiecare hotărâre vine un contraexemplu, iar tu alegi dovada, îngustezi, schimbi sau rămâi pe poziție;
- 0 înseamnă nicio dovadă, 1 o hotărâre potrivită, 2 o hotărâre potrivită, cu dovada ei, care ține și pe alt caz;
- fiecare punct arată hotărârea ta din joc. Nu notează cum vorbești și nici cum scrii cod.

Vine după versiunea 3, fiindcă folosește aceleași piese.

## Ce nu luăm de bun

- Cifrele despre folosire și timpul de verificare din manual sunt exemple, nu reguli generale.
- 17 din 20 chiar înseamnă 85%, dar pe atât de puține cazuri rata adevărată poate fi oriunde între 64% și 95%.
- *Shadow mode* nu e fără risc: tot poate scăpa date, costa bani sau porni o acțiune.
- Pragurile de punctaj sunt făcute pentru exercițiu. Nicio firmă nu a spus că așa angajează.

## Ce trebuie să dovedească testele

- Același simptom cere reparații diferite, iar dovezile despart cauzele două câte două.
- Un sistem care își ține promisiunea poate pierde clientul. Minutele câștigate nu devin singure bani.
- Nici „răspunde la tot”, nici „trimite tot la om” nu câștigă mereu.
- Regula pilotului nu se mai schimbă după ce vezi rezultatul.
- Cine acceptă orice propunere a agentului pierde undeva; la fel și cine le refuză pe toate.
- Contractele, orele și hotărârile din primele patru săptămâni schimbă ce se întâmplă în a cincea.
