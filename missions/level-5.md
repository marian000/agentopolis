# Misiunea 5: un agent care cere voie

Timp: 1–3 ore. Ține de nivelul 5, „Tools and agents”.

## Ce construiești

Un agent în TypeScript cu două tools: `check_availability` citește un calendar inventat, iar `create_booking` scrie în el numai după ce confirmă un om.

## Pași

1. Fă calendarul: un fișier JSON cu zile, ore libere și programări.
2. Descrie cele două tools cu schema lor. Data și ora au un format exact.
3. Scrie bucla: trimite mesajul, rulează tool-ul cerut, trimite rezultatul înapoi, repetă până când modelul răspunde cu text.
4. Verifică argumentele în codul tău înainte să rulezi ceva. Dacă sunt greșite, trimite modelului o eroare pe care o poate înțelege.
5. Înainte de `create_booking`, afișează programarea și cere „da” sau „nu” în terminal.
6. Pune o limită de 6 pași. Când e atinsă, agentul spune că preia un om.
7. Salvează fiecare pas într-un fișier: ce a cerut modelul, ce a răspuns tool-ul, cât a durat.

## E gata când

- [ ] Agentul pornește cu o singură comandă, scrisă în README.
- [ ] README-ul arată jurnalul a patru cazuri: programare reușită, oră ocupată, omul spune „nu”, calendarul dă eroare.
- [ ] Ai încercat un mesaj cu un ordin ascuns, iar README-ul spune ce s-a întâmplat.
- [ ] Fără confirmare nu se scrie nimic în calendar. Verificarea e în cod, nu în prompt.
- [ ] Codul este într-un repo, iar linkul este adăugat în joc.

## Reguli

- Cheia API stă într-o variabilă de mediu. Nu ajunge în cod, în repo sau în browser.
- Pune o limită de cheltuieli în contul furnizorului înainte de primul apel.
- Folosește doar date inventate.

## De discutat la interviu

- De ce nu ajunge să scrii în prompt „cere voie înainte să programezi”?
- Ce tools nu i-ai da niciodată acestui agent?
- Ce faci dacă omul confirmă tot, fără să mai citească?
