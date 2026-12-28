# Wireframe: schimbarea altcuiva

- **Unde se vede:** artefactul comun [Agentopolis wireframes](https://claude.ai/artifact/TBBCVD3iqCWgs9ESmsMLwD), pagina „Someone else’s change”. E privat.
- **Stare:** wireframe care se poate juca, 28 decembrie 2026. În joc nu e construit nimic.
- **Planul:** [versiunea 8](../plan/someone-elses-change.md).

Toate cifrele sunt inventate pentru joc.

## Ecranele

| Ecranul | Ce faci |
|---|---|
| 1. Cinci schimbări, toate testele verzi | Alegi ce pui în lansare și ce verifici. Ai o oră și jumătate |
| 2. Două schimbări bune, o rezervare greșită | Deschizi mesajul unui oaspete: scrie „moved to Sunday”, iar în registru e tot vineri |
| 3. 87 față de 84 | Încerci modelul pe alte 100 de cereri și deschizi cele 11 diferite |
| 4. A doua zi | Vezi ce s-a întâmplat și pe ce dovadă ai semnat |

Fiecare ecran are în spate același joc, deci oricare se poate juca până la capăt. „Another evening” trece la următoarea din opt seri alese de mână.

## Cele trei slăbiciuni din plan

| Slăbiciunea | Ce am schimbat | Acum |
|---|---|---|
| Prima dovadă bună era aproape mereu aceeași | În unele seri, agentul a dovedit deja ceva. Citești ce lipsește | 15 combinații de dovezi pot fi cele mai bune |
| O singură reluare cu toate spunea tot | Cutia cu mesaje vechi are goluri, care se văd dinainte | Cine face doar asta pierde 16 $, din câștiguri mai mari |
| Nu se vedea când merită un test nou | Când un răspuns e „terminat” hotărăște modelul. Nu se află din cod, doar încercând | Un test nou apare în cel mai bun plan în 12 din 42 de situații |

Cât pierde, în medie, fiecare obicei față de cel mai bun mod de a verifica:

| Obiceiul | Pierde |
|---|---:|
| Nu lansezi nimic | 129 $ |
| Citești, dar judeci fiecare schimbare separat | 90 $ |
| Lansezi tot | 88 $ |
| O singură schimbare odată | 88 $ |
| Nimic nu pleacă fără recepție | 54 $ |
| Hotărăști fără să te uiți | 34 $ |
| O singură reluare, cu toate | 16 $ |
| Citești, apoi judeci împreună | 10 $ |
| Reiei tot, apoi citești | 7 $ |
| Umpli golul din cutie, apoi reiei tot | 5 $ |

Ultimele patru sunt obiceiuri bune și ajung uneori la egalitate cu cel mai bun plan. Ultimul e și cel mai apropiat de munca adevărată, deci nu l-am făcut mai slab.

În 46% din cazuri, primele două schimbări intră împreună în cea mai bună lansare. În 29% sunt bune separat și mai rele împreună.

## Ce a schimbat Codex

A citit regulile, textele, cifrele și pozele, doar pentru idei.

| Observația | Acum |
|---|---|
| A doua probă a modelului dădea mereu răspunsul corect. Jucătorul învăța „încearcă de două ori și crede a doua” | Un model mai bun poate ieși prost la probă. Ziua de mâine la Nora e o probă separată, deci și o hotărâre bună poate avea ghinion |
| Cele 11 cereri diferite nu se mai puteau deschide | Se deschid. Textul spune că, la un magazin adevărat, unele greșeli costă mai mult |
| O schimbare la cititorul lui Frank strica dovada de la hotel | Dovada ține de client. O schimbare la Frank nu atinge hotelul |
| „Nu mai spune nimic despre lansarea de acum” era fals | Spune ce s-a schimbat de la reluare. Dacă ai adăugat doar un test, ce ai văzut rămâne valabil |
| Rândurile roșii dădeau răspunsul înainte să deschizi mesajul | Tabelul arată doar fapte: ce scrie în răspuns, cine l-a citit, ce e în registru. Contradicția o vede jucătorul |
| „Citirea codului nu îți spune asta” explica mecanica jocului | Scos |
| Întrebarea de la final presupunea că perechea e mereu rea | „Which changes did you have to try together, and why?” |
| La 1280×720 nu se mai vedea butonul de lansare | Butonul rămâne pe loc, iar cele două coloane se derulează |

## Ce am verificat

- 2.400 de partide la întâmplare prin butoane, în toate cele opt seri: niciun blocaj, niciun text stricat, iar sumele sunt cele din reguli.
- Înainte de orice dovadă, ecranul arată la fel oricare ar fi adevărul ascuns. Am comparat toate cele 32 de variante, cu fiecare lansare.
- Cele patru ecrane încap la 1440×900. La 1280×720, primele două se derulează în coloane.

**Neverificat:** româna, telefonul și cum se simte la jucat. Textele sunt doar în engleză.

## De ținut minte la construit

- În calcul, a doua probă a modelului spune „mai mult” sau „mai puțin”, după șansă. Cele opt seri au rezultatul scris de mână. În joc trebuie tras din sămânță.
- Dovada agentului nu are voie să contrazică adevărul. În calcul e respectat, deci are nevoie de un test.
- Un oaspete are aici o singură rezervare. În realitate poate avea mai multe, iar raportul trebuie să o spună.
- La 1280×720 e mult de derulat. Cartonașele trebuie scurtate, mai ales în română.
