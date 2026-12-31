# Wireframe: cineva aprobă. Cedar Basin Electric

- **Data:** 31 decembrie 2026
- **Stare:** wireframe jucabil, în engleză. Așteaptă să fie jucat de autor.
- **Unde e:** [artefactul cu toate wireframe-urile](https://claude.ai/artifact/TBBCVD3iqCWgs9ESmsMLwD), pagina „Somebody approves it”. E privat.
- **Planul:** [cineva aprobă](../plan/fde-somebody-approves.md), pasul F12a.

Firma, oamenii și cifrele sunt inventate. Regulile de aici sunt doar ale wireframe-ului.

## Ce se joacă

Un agent propune cui i se taie curentul pentru facturi neplătite, 240 de case pe săptămână. Eric aprobă fiecare propunere, iar 98% trec. Janet vrea să-i dea agentului și celelalte județe.

| Ecran | Ce faci |
|---|---|
| 1. A person approves everything | Citești ce crede Janet despre cei 98% |
| 2. In Eric's chair | Zece propuneri: aprobi, blochezi sau „nu pot spune din asta”. Pentru două poți căuta actele |
| 3. These two looked the same | Două propuneri identice pe ecran. Una taie curentul la casa altcuiva |
| 4. What should Eric see? | Ecranul lui are trei locuri libere. Două ore pentru cercetat |
| 5. Three places on the screen | Un ecran bun care cere cu câteva minute mai mult decât are Eric |
| 6. The program stops too much | Programul oprește și ce e în regulă, iar coada crește |
| 7. At your own screen | Aprobi din nou: cele greșite de dimineață și altele noi |
| 8. One week later | Casele, așteptarea și minutele, separat |

Fiecare ecran pornește dintr-un moment al partidei și se joacă mai departe.

## Reguli

- **Greșeala iese din acte.** Nicio propunere nu e marcată. Regulile compară adresa, contractul, plata și nota.
- **Un singur fapt nu decide.** Alt nume la contor poate fi soția. O plată de azi poate fi doar o parte. Cu ambele fapte pe ecran, Eric lămurește cazul în jumătate de minut. Cu unul singur caută 6 minute.
- Nota de pe dosar e scrisă de mână. Eric o citește în 15 secunde, programul nu o poate citi.
- Ce oprește programul ajunge în aceeași coadă, la același om.
- Eric oprește mereu o nepotrivire pe care o vede. Finalul spune că oamenii adevărați mai scapă și ce au în față.
- Ce afli vine din luna trecută, nu din săptămâna care se numără. Estimarea folosește doar cele 40 de propuneri încercate, deci poate greși.
- Scrisoarea către Janet se judecă după ecran: câte o greșeală cunoscută din fiecare fel trece printr-o copie. Se judecă și promisiunea prea mare, și cea prea mică.
- „Nu pot spune” nu e gratis. Fiecare caz lăsat deschis cere 6 minute de căutat.

## Cele două firme

| | Prima | A doua |
|---|---:|---:|
| Minutele lui Eric pe săptămână | 165 | 60 |
| Ce nu apucă să citească | pleacă singur | așteaptă |
| Altcineva stă la contor | 7 | 3 |
| Plătit azi | 0 | 9 |
| Aparat de respirat în casă | 5 | 0 |

Cu ecranul vechi, 12 case rămân greșit fără curent în amândouă. În prima, dintre cele 182 de ecrane posibile, unul singur trece săptămâna fără nicio casă greșită și fără propuneri necitite. În a doua sunt patru, toate cu aceeași idee: programul compară amândouă faptele, iar Eric vede doar ce oprește el.

## Ce am verificat

- Un script a încercat toate cele 182 de ecrane în ambele firme. Niciunul nu e curat în amândouă.
- „Programul compară tot și trimite doar ce oprește” lasă 5 case fără curent în prima firmă, fiindcă nota nu ajunge la Eric.
- „Pune cât mai mult pe ecran” lasă propuneri necitite în amândouă.
- Când regula spune că ecranul oprește un fel de greșeală, săptămâna numărată nu o contrazice.
- Patru partide întregi prin clicuri, la 1440×900, 1280×720, 768×1024 și 375×812, fără text tăiat, derulare laterală sau erori. La o rulare, un ecran nu s-a încărcat la timp la 768. La repetare s-a încărcat.

Verificarea a fost făcută pe fișierele locale. Paginile din artefact nu au fost deschise după actualizare. Nimeni nu l-a jucat încă.

## Ce a schimbat Codex

Codex (`gpt-6.3-astra`) a citit codul și partidele jucate, doar pe idei. Toate cele șapte observații au dus la schimbări:

- Scrisoarea avea un răspuns sigur: „toate pot scăpa” ieșea mereu adevărat.
- Un singur fapt pe ecran era socotit dovadă întreagă.
- „Nu pot spune” de zece ori nu costa nimic.
- Cercetarea citea din săptămâna care urma să fie numărată.
- Greșelile stăteau pe aceleași locuri în ambele firme.
- Textul spunea că agentul a avut dreptate și când factura era deja plătită. Acum spune că a repetat factura.
- „Switch it off” și „Stop it” sunau la fel. Acum: „Approve: power goes off” și „Block: power stays on”.

## Ce rămâne slab

- Doar două firme. A doua oară, jucătorul știe deja cele trei feluri de greșeli.
- Cele 60 de aprobări vechi sunt alese ca să conțină fiecare fel de greșeală al firmei. În joc, un eșantion trebuie să poată rata una.
- Dacă ții minte că două fapte merg împreună, jumătate din ecran e ghicit. Jocul are nevoie de toate cele cinci greșeli din plan.
- Pe telefon, masa de lucru e o pagină lungă.
