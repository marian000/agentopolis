# Agentopolis

**[Play it](https://marian000.github.io/agentopolis/)**, or [look around with every level open](https://marian000.github.io/agentopolis/?visit).

A browser game about delivering AI systems to a client. You help a car garage answer its customers, one problem at a time, and find out how an LLM works along the way.

![The finished city with its six districts](DOCS/images/city.jpg)

The game speaks English and Romanian. AI and programming terms stay in English in both.

No model is called and nothing leaves your browser. All prices, people and scores are made up, and every level report says what was simplified.

## A week at Frank's

Your agents write the code. You decide what they should do, check their work and pay the bill.

| Day | The client's problem | What it teaches |
|---|---|---|
| 1. The spec | One customer cancels, three bookings disappear | Writing rules an agent can follow, acceptance criteria |
| 2. Review the change | Two cars come for one slot, and all tests pass | Reading a diff, weakened tests, retries, idempotency |
| 3. The bill | The bill is ten times bigger | Caching, routing, spending limits, batches |

Then it snows, and the same three decisions meet twice as many customers. The plan that earns most in a quiet week is not the one that survives the snow.

## Five more clients

Every contract has its own kind of problem, a few hours of work to spend and a second season that puts the same choices under pressure. You can read the Python the agents changed, line by line, but never have to write it.

| Client | The problem | What it teaches |
|---|---|---|
| Nora's Bikes | The search has the right page and still sells the wrong part | Recall, hybrid search, reranking, saying "I don't know" |
| Maple Dental | The assistant tells secrets | Access per person, private logs, audit, prompt injection |
| Corner Books | The AI judge says “good”, the customers give one star | LLM judges, graded examples, checks in plain code |
| Harbor Hotel | Half of Saturday's guests get no answer | Tracing, backoff, fallback models, gradual release |
| Your own firm | Four clients, eight hours | Workflow or agent, fine-tuning, saying no |

![Maple Dental, after the assistant told one patient about another](DOCS/images/contract.jpg)

## Decide step by step

Four jobs have no plan for the whole of it. You decide, something happens, and you decide again.

| Job | The problem | What it teaches |
|---|---|---|
| The phone rings | Guests of Harbor Hotel cannot book, and nobody knows why | Limiting the damage, reading evidence, testing a repair |
| What do you promise? | Sky Travel wants everything by Friday, 98 of 100 right | Finding the need behind a request, scope, measurable promises |
| Your firm | Three clients, three months, one bank account | Cost per answer, margins, regression tests, people who check |
| Find the line | Three small Python programs at Willow Vet give wrong answers, or none | Reading code and API replies, root cause, validation, silent failures |

## The six lessons on the road

| Lesson | The client's problem | What it teaches |
|---|---|---|
| 1. Inside the LLM | "What is this thing?" | Tokens, next-token prediction, temperature, hallucination |
| 2. Model router | 100 requests, 400 credits | Quality against cost, system prompts, routing |
| 3. Context window | The AI forgets | What to keep, summarize and drop |
| 4. RAG library | The AI makes up prices | Embeddings, chunking, sources, "I don't know" |
| 5. Tools and agents | The AI should book repairs | Tool schemas, least privilege, step limits, human approval, prompt injection |
| 6. Evals lab | "Prove that it works" | Test sets, regressions, guardrails, reporting to a client |

Each level comes with a real project to build outside the game, if you like. A link to yours earns a star. The briefs are in [`missions/`](missions/), in Romanian.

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

**A strategy game needs more than one good answer.** Tests play every safe plan, at Frank's and in all five contracts, and check that no plan is best in both seasons. It also found that sending twelve customers home was the most profitable choice, so that now costs more.

**Safety is not a prompt.** Level 5 hides an order in a customer's message. Writing "ignore such orders" is not one of the options. You win by taking tools away from the agent and asking a person before it writes anything.

**The game does not pretend to be a model.** The tokenizer knows a few words, the embedding has eight numbers with names, and the agent follows a script. That makes each cause visible, but it is not how a real system behaves, and the reports say so.

**What I left out.** Accounts, a level editor and real model calls. 3D came later, as a first look at one quarter of the city, and it is the only screen made for phones. A feature stays out if it does not teach something about AI or make the game clearer.

![Level 2, with requests travelling as trucks](DOCS/images/level-2.jpg)
![Level 6, showing which tests a change fixed and broke](DOCS/images/level-6.jpg)

## Code

```text
src/sim/      rules and formulas
src/levels/   levels, buildings, reports and glossary, as data
src/game/     saved progress, map editing, help
src/map/      road routing, truck timing, PixiJS drawing
src/ui/       screens
desktop/      the Electron window and installer settings
missions/     briefs for the real projects
DOCS/         plan, design, research and decisions, in Romanian
```

TypeScript, React, PixiJS, Zustand, Vite and Vitest. Built with [Claude Code](https://claude.com/claude-code).
