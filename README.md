# Agentopolis

**[Play it](https://marian000.github.io/agentopolis/)**, or [look around with every level open](https://marian000.github.io/agentopolis/?visit).

A browser game about delivering AI systems to a client. You help a car garage answer its customers, one problem at a time, and find out how an LLM works along the way.

![The finished city with its six districts](DOCS/images/city.jpg)

No model is called and nothing leaves your browser. All prices, people and scores are made up, and every level report says what was simplified.

## The six levels

| Level | The client's problem | What it teaches |
|---|---|---|
| 1. Inside the LLM | "What is this thing?" | Tokens, next-token prediction, temperature, hallucination |
| 2. Model router | 100 requests, 400 credits | Quality against cost, system prompts, routing |
| 3. Context window | The AI forgets | What to keep, summarize and drop |
| 4. RAG library | The AI makes up prices | Embeddings, chunking, sources, "I don't know" |
| 5. Tools and agents | The AI should book repairs | Tool schemas, least privilege, step limits, human approval, prompt injection |
| 6. Evals lab | "Prove that it works" | Test sets, regressions, guardrails, reporting to a client |

Each level comes with a real project to build outside the game. The next level opens once you add a link to it. The briefs are in [`missions/`](missions/), in Romanian.

Add `?visit` to the address to look around with every level open. A visit has its own save.

## Run it

You need Node 22.12 or newer.

```bash
npm install
npm run dev     # http://localhost:5180
npm test
npm run build
```

As a desktop app, with Electron:

```bash
npm run desktop       # opens the game in its own window
npm run desktop:mac   # installers for Apple and Intel Macs, in release/
npm run desktop:win   # installer for Windows, in release/
```

The installers are not signed, so macOS and Windows warn before the first start. The desktop app and the browser keep separate progress.

## Decisions

**The simulation knows nothing about the screen.** `src/sim` is plain TypeScript, without React or PixiJS. Level 2 takes a map, a list of requests and a seed, and returns events that the map then plays. The same seed always gives the same run, so the rules can be tested without a browser.

**You pass on the average, not on luck.** The intended solution to level 2 is right 75.8% of the time and the goal is 75%. One run of 100 requests can easily land below that. The game animates one run, but judges the exact expected value.

**Tests play every possible setup.** From level 2 on, a test tries all combinations and checks that only the ideas the level teaches can win. This found real shortcuts. In level 2, splitting requests at random without a router scored 76.5% for exactly 400 credits. In level 4, giving the model whole documents worked as well as cutting them, until reading them had a cost.

**Safety is not a prompt.** Level 5 hides an order in a customer's message. Writing "ignore such orders" is not one of the options. You win by taking tools away from the agent and asking a person before it writes anything.

**The game does not pretend to be a model.** The tokenizer knows a few words, the embedding has eight numbers with names, and the agent follows a script. That makes each cause visible, but it is not how a real system behaves, and the reports say so.

**What I left out.** 3D, accounts, a mobile version, a level editor and real model calls. A feature stays out if it does not teach something about AI or make the game clearer.

![Level 2, with requests travelling as trucks](DOCS/images/level-2.jpg)
![Level 6, showing which tests a change fixed and broke](DOCS/images/level-6.jpg)

## Code

```text
src/sim/      rules and formulas
src/levels/   levels, buildings, reports and glossary, as data
src/game/     saved progress, map editing, hints
src/map/      road routing, truck timing, PixiJS drawing
src/ui/       screens
desktop/      the Electron window and installer settings
missions/     briefs for the real projects
DOCS/         plan, design, research and decisions, in Romanian
```

TypeScript, React, PixiJS, Zustand, Vite and Vitest. Built with [Claude Code](https://claude.com/claude-code).
