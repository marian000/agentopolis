# Decizie: TypeScript

- **Data:** 23 decembrie 2026
- **Stare:** recomandare, deja prevăzută în plan. Așteaptă confirmare.

## Motivele

- Jocul rulează în browser, deci se trimite printr-un link. Bun pentru portofoliu.
- Are mai multe panouri, rapoarte și dialoguri decât acțiune, iar React se potrivește.
- Misiunile reale sunt tot în TypeScript, deci un singur limbaj de învățat.
- Simularea se testează simplu cu Vitest.

## Alternativele

| Limbaj | Motor | De ce nu |
|---|---|---|
| GDScript | Godot | Cel mai ușor pentru jocuri, dar limbajul nu ajută la misiuni |
| C# | Unity | Prea greu pentru un prototip 2D în browser |
| C++ | Unreal | Făcut pentru jocuri mari, greu de învățat |

PixiJS rămâne pentru hartă. Phaser are harta și camera în mare parte gata făcute, dar interfața stă oricum în React. Etapa 1 nu are grafică, deci alegerea se poate revizui înainte de etapa 2.
