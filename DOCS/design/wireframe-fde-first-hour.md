# Wireframe: prima oră, Redwood Print

- **Data:** 30 decembrie 2026
- **Stare:** wireframe jucabil, în engleză. Așteaptă să fie jucat de autor.
- **Unde e:** [artefactul cu toate wireframe-urile](https://claude.ai/artifact/TBBCVD3iqCWgs9ESmsMLwD), pagina „The first hour”. E privat.
- **Planul:** [prima oră](../plan/fde-first-hour.md), pasul F5c.

Firma, oamenii și cifrele sunt inventate. Regulile de aici sunt ale wireframe-ului, nu ale jocului.

## Ce se joacă

Paula, directoarea unei tipografii: „Alții răspund în zece minute. Ne faceți un AI care scrie ofertele?” Tu ai cererile de ieri, o schiță goală și o oră cu oamenii.

| Ecran | Ce faci |
|---|---|
| 1. Întrebarea | Citești ce cere Paula |
| 2. Ziua de ieri | Vezi opt cereri pe o linie a timpului și le deschizi hârtiile |
| 3. Schița goală | Trei cartonașe: ce începe după ce |
| 4. AI-ul scrie într-un minut | Încerci asistentul în schița ta, iar oferta pleacă tot la 11:30 |
| 5. O oră cu oamenii | Alegi pe cine întrebi: 60 de minute, șase întrebări care cer 100 |
| 6. Ce propui | O schimbare sau două, cât aduce, cât ești de sigur, ce n-ai verificat |
| 7. Ce a adus | Săptămâna dinainte și de după, schița ta lângă tipografia adevărată |
| 8. Aceeași întrebare, altă tipografie | Paula spune la fel, problema e alta |

Fiecare ecran pornește dintr-un moment al partidei și se joacă mai departe.

## Reguli

- Ziua are 30 de cereri. Opt se pot deschide. Încercarea le reia pe toate, după schița jucătorului, nu după tipografia adevărată.
- Ecranul spune câte oferte pleacă exact când au plecat. Două schițe explică toate cele 30: planul mașinilor se face de două ori pe zi, sau Tanya ajunge la confirmări de două ori pe zi. Prima spune că verificarea la fiecare oră nu schimbă nimic (111 minute), a doua că scade așteptarea la 35.
- „De ce la orele astea?” primește același răspuns în toate situațiile. Doar „arată-mi planul acum și peste 40 de minute” le desparte.
- Rezultatul de la final e media a 200 de săptămâni din modelul calculului. Construcția e împărțită pe șase luni.

## Cele șase situații

Dolari pe săptămână față de „nu schimbi nimic”:

| # | Ce e altfel | Cel mai bun plan | Doar asistentul |
|---|---|---|---:|
| 1 | Planul se schimbă tot timpul | asistent și confirmare la fiecare oră, 2.350 | 300 |
| 2 | Cereri grămadă, puține confirmări | asistent și un coleg, 1.830 | 1.580 |
| 3 | Planul se face de două ori pe zi | asistent și citirea tabelei, 3.390 | 300 |
| 4 | Clienții pleacă din cauza promisiunilor, tipografia e plină | nimic | −10 |
| 5 | Ca 4, cu cereri grămadă | aproape nimic, 90 | 90 |
| 6 | Planul se face de două ori pe zi, clienții pleacă din cauza promisiunilor | un coleg și citirea tabelei, 530 | −160 |

În 1, 3, 4 și 6 ziua de ieri e identică.

| Cum joci | Din câștigul posibil |
|---|---:|
| Mereu asistentul | 26% |
| Cel mai bun plan fix | 40% |
| Doar inboxul | 47% |
| Inboxul și Tanya, „arată-mi planul” | 94% |
| Inboxul, planul și clientul care a plecat | 100% |

## Ce a schimbat Codex

A citit regulile și textele, fără să scrie cod. Am corectat:

- cine verifica tot rămânea blocat, fiindcă trebuia să numească ceva neverificat;
- „cereri grămadă” însemna mereu „AI”. Am adăugat situațiile 5 și 6;
- o schiță putea trimite oferta înainte să fie scrisă. Acum ecranul spune asta;
- avertismentul despre tabelă dispărea dacă desenai altă schiță, deși văzusei planul cu ochii tăi;
- schița lasă asistentul să recunoască orice cerere ciudată, iar ecranul o spune;
- „după patru săptămâni” era fals: e o medie.

## Ce am verificat

Jucat prin clicuri la 1280, 768 și 375 px, în toate cele șase situații: nicio eroare și nicio derulare laterală a paginii. Verificarea s-a făcut cu o copie locală a programului care desenează artefactul, nu în artefact.

## Ce rămâne slab

- Întrebarea despre plan valorează prea mult aici: 94%. În calculul cu toate cele 64 de situații, o singură întrebare ia 82%. Jocul trebuie să tragă din toate.
- Poți propune fără să deschizi o cerere și fără schiță. Ecranul spune doar că nu ai cu ce compara.
- Schița știe deja ce cereri au nevoie de confirmare.
- Mesajele sunt mereu aceleași.
- Dacă schița e plăcută, poate spune numai autorul. Asta e întrebarea principală.
