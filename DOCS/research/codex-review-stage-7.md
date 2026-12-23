# Discuția cu Codex după etapa 7

- **Data:** 23 decembrie 2026
- **Cu cine:** Codex (GPT-6.3-Astra), două runde, doar citire și idei
- **Stare:** greșelile din primul tabel sunt reparate, tot pe 23 decembrie 2026. Restul sunt propuneri, iar etapele din [plan](../plan/strategy-expansion.md) nu sunt schimbate.

Codex a citit codul și capturile, dar nu a jucat. Afirmațiile din primele două tabele le-am verificat în cod.

## Ce era greșit și cum s-a reparat

| Unde | Ce spunea jocul | Ce era în neregulă | Acum |
|---|---|---|---|
| Corner Books | „Your judge gives us 96%” | Judecătorul aprobă 60 din 100: 35 bune și 25 greșite. Alte 40, bune și scurte, le aruncă | Cifrele adevărate sunt în textul contractului |
| Corner Books | Ruth citește 1 din 10 și toate cele 40 de greșeli noi sunt oprite | Un eșantion descoperă problema, nu o repară. Câteva greșeli trec până atunci | Cam 10 ajung la clienți înainte ca Ruth să vadă una |
| Maple Dental | Fără nume, Ben nu află nimic: asistentul „never had Anna's file” | Programul caută în continuare în dosarele tuturor. Numele ascunse nu țin loc de drept de acces | Ben află oricum. Numele ascunse curăță doar logul. O asistentă care aprobă tot e cel mai bun plan acum și cedează luna viitoare |
| Harbor Hotel | „Booked on the third try” | Programul arătat reîncearcă până la capăt, chiar dacă a reușit. Codul contrazice ce se vede pe hartă | Se oprește la primul răspuns, iar modelul de rezervă vine abia după reîncercări |
| Harbor Hotel | Versiunea nouă la 1 din 10, la întâmplare pentru fiecare cerere | Același client poate sări între versiuni. La o rezervare, el trebuie să rămână pe una singură | Aceiași clienți primesc mereu versiunea nouă |
| Your own firm | Agentul găsește trenul: „Nobody could have written down those steps” | Zbor, apoi tren se poate scrie ca pași ficși. Agentul merită când pasul următor chiar nu se știe | Agentul merită când nu poți face lista cazurilor dinainte |
| Ziua 2 la Frank | Reluarea testelor costă o oră, iar o oră liberă aduce 100 de credite | Jocul te plătește ca să nu verifici | Reluarea e gratis |

## Ce slăbește jocul

| Problema | Dovada |
|---|---|
| Lansarea e cel mai ieftin test | Ai patru repetiții pe încercare, dar lansarea e gratis și le pune la loc |
| Cele cinci contracte se joacă la fel | Alegi cartonașe, urmărești un caz, pornești, vezi luna viitoare |
| Viitorul nu se poate cerceta | Repetiția arată mereu sezonul în care cazul apare prima dată. Creșterea catalogului de la Nora nu se poate încerca |
| Încercările nu se compară | Rămân două recorduri, fără planurile care le-au adus |
| Luna viitoare are aproape un singur răspuns | Dintre planurile sigure acum, doar câteva ies bine și mai târziu. La data discuției: 2 din 19 la Nora, 4 din 51 la Maple Dental, 3 din 51 la Corner Books, 2 din 35 la hotel, 4 din 31 la firmă |

## Ce ar întreba un interviu și jocul nu pregătește

1. **Depanare în Python:** API-ul a răspuns bine, dar aplicația a căzut. Unde e greșeala?
2. **Evaluare:** acuratețea a urcat de la 84% la 87%. Lansezi? Cum știi că nu e noroc?
3. **Producție:** latența medie e aceeași, dar plângerile s-au dublat. Ce s-a întâmplat?
4. **Output structurat:** modelul a întors JSON valid, cu o dată imposibilă. Unde o verifici?
5. **Discuția cu clientul:** vrea un agent. Ce întrebi înainte să construiești?

## Unde ne-am contrazis

- **Dovezi obligatorii înainte de lansare.** Codex le voia răsplătite. I-am spus că devin o corvoadă, și a renunțat. Varianta comună: după un eșec, spui ce caz se va repara și care s-ar putea strica, apoi vezi dacă ai avut dreptate.
- **Model real.** Codex îl respingea. Varianta comună: un model real răspunde o singură dată la cazuri inventate, iar răspunsurile rămân ca date în joc. Fără cheie, fără server, același rezultat de fiecare dată.
- **Incidentul de la hotel.** Codex îl estima mare. Cu douăsprezece rezervări și două cauze cu aceeași plângere, e mediu.
- **Lansarea gratis.** Eu voiam s-o repar înainte să fie jucată. Codex are dreptate: întâi se vede dacă deranjează cu adevărat.

## Lista comună

**Înainte să joace autorul** (făcut)

1. Se corectează cele șase lecții și cifre greșite de la contracte.
2. Reluarea testelor la Frank nu mai costă bani.

**După, în ordine**

| Nr. | Ce face jucătorul | Ce învață | Mărime |
|---:|---|---|---|
| 1 | Compară două planuri, prezice ce se schimbă, cheltuie o repetiție pe luna viitoare | Experimente și regresii | M |
| 2 | Găsește presupunerea greșită într-o integrare stricată: codul, răspunsul API-ului, eroarea | Citit Python, validare, depanare | M |
| 3 | Cercetează [incidentul de la hotel](../plan/crisis-and-negotiation.md), rezervare cu rezervare | Trace-uri, diagnostic, revenire la versiunea veche | M |
| 4 | Notează răspunsuri reale înregistrate, înainte să vadă nota judecătorului | Evaluare, analiza erorilor | M |
| 5 | Se întoarce la clienți vechi, cu planul lui de atunci și condiții noi | Dacă arhitectura rezistă | L |

**Se renunță la:** cele 36 de contracte, apelurile live la un model, economia firmei și agenții în paralel, cel puțin până când jocul te face să revii singur. Testul care cere un singur plan perfect pe sezon se relaxează: contează câte idei diferite câștigă.

## Întrebarea nouă pentru proba de joc

După ce câștigi: **poți spune ce dovadă te-a făcut să te răzgândești?**
