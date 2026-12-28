# AI Codex: glosarul din joc

Cele 70 de cartonașe, cu textul exact din joc. Un termen se deblochează la nivelul lui, la sfârșitul zilei lui la Frank, după contractul lui sau după lucrarea lui pas cu pas, dar poate fi citit oricând.

| Termen | Nivel sau zi | Explicația din joc |
|---|---|---|
| LLM | 1 | Large language model. A program that learned from huge amounts of text how to guess the next token. |
| Token | 1 | A small piece of text: a word, part of a word or a symbol. Models read, write and charge in tokens. |
| Prompt | 1 | Everything you send to the model: instructions, documents and your question. |
| Temperature | 1 | How much chance goes into the pick. Low is predictable, high is surprising. |
| Hallucination | 1 | An answer that sounds right but is made up. |
| Inference | 2 | Running a trained model to get an answer. This is the part you pay for. |
| System prompt | 2 | Standing instructions your app sends with every request. |
| Router | 2 | Code or a small model that decides which model gets a request. |
| Context window | 3 | The most tokens a model can handle at once: your text and its reply together. |
| Context engineering | 3 | Choosing what goes into the window: what to keep whole, what to summarize, what to leave out. |
| Embedding | 4 | A list of numbers that stands for meaning. Similar texts get similar numbers. |
| Chunk | 4 | One piece of a document. Too big wastes tokens, too small loses the meaning. |
| Vector database | 4 | A place that stores embeddings and quickly finds the closest ones. |
| RAG | 4 | Retrieval-augmented generation. Find the right documents first, then answer from them. |
| Tool call | 5 | The model asks your code to run a function, like checking a calendar. |
| Schema | 5 | The exact shape a tool call must have. Your code sends back anything that does not fit. |
| Agent | 5 | An LLM in a loop with tools. It works until the goal is reached or a limit stops it. |
| MCP | 5 | Model Context Protocol. A shared standard for plugging tools and data into AI apps. |
| Human in the loop | 5 | A person approves risky steps before they happen. |
| Prompt injection | 5 | Orders hidden in a text the model reads. No filter stops them all, so limit what the agent can do. |
| Evals | 6 | Tests for AI. Many example cases with a score, run after every change. |
| Regression | 6 | Something that used to work and broke after a change. |
| Guardrail | 6 | A check on what goes in or comes out. It helps, but it never catches everything. |
| Tracing | 6 | A log of every step a request took, so you can see where it went wrong. |
| Acceptance criteria | Ziua 1 | Rules that say when the work is done, or when something may start. Write them down before you see the results. Each one can be checked with a yes or a no. |
| Coding agent | Ziua 1 | An agent that writes and changes code. You tell it what you want, then check what it did. |
| Diff | Ziua 2 | Only the lines that changed. Minus means taken out, plus means put in. |
| Retry | Ziua 2 | Trying again after a failure. Dangerous when the first try worked and only the answer got lost. |
| Idempotency | Ziua 2 | Doing the same thing twice changes nothing more. One number per booking makes a retry safe. |
| Cache | Ziua 3 | A place that keeps an answer and gives it again. Cheap and fast, until the answer gets old. |
| Batch | Ziua 3 | Many requests handed in together and answered later, for a lower price. |
| Recall | Nora’s Bikes | How often the right page is among the ones the search brings back. If it is missing, no model can use it. |
| Hybrid search | Nora’s Bikes | Searching by meaning and by exact words together. One finds “my chain jumps”, the other finds “BX-204”. |
| Reranker | Nora’s Bikes | A small model that reads the pages a search found and puts the best ones first. |
| Least privilege | Maple Dental | Give a program or a person only the access the job needs, and nothing more. |
| Audit log | Maple Dental | A list of who opened what, and when. It proves what happened, without copying the private text. |
| LLM judge | Corner Books | A model that grades the answers of another model. Fast and cheap, but check it against grades from people. |
| Error analysis | Corner Books | Reading real mistakes one by one and sorting them into kinds, so you know what to fix first. |
| Backoff | Harbor Hotel | Waiting a little longer before each new try, so a busy service can catch up. |
| Fallback | Harbor Hotel | What the program does when the first way fails: another model, a waiting room or a person. |
| Gradual release | Harbor Hotel | Giving a new version to a few people first. If it breaks, only they notice, and you go back. |
| Workflow | Your own firm | Fixed steps written in code, with a model used inside some of them. Easier to test than an agent. |
| Fine-tuning | Your own firm | Training a model a bit more on your own examples. Good for a style or a format, bad for facts that change. |
| Incident response | Harbor Hotel, criza | What you do when a running system fails: limit the damage, look at the evidence, change one thing, test it, tell people. |
| Scope | Sky Travel | What is in your project, and what is not. Write it down before you start, or it grows every week. |
| Margin | Your firm | What is left of a client’s money after the costs of that client. All margins together pay the team. |
| Root cause | Willow Vet | The place where a problem starts. The program often stops somewhere else, a few lines later. |
| Validation | Willow Vet | Checking an answer before you use it: first the form, then whether it can be true. |
| Silent failure | Willow Vet | Something goes wrong and nobody gets told. The log looks fine and the answers are wrong. |
| Timeout | Willow Vet | How long a program waits for an answer before it gives up. Too short loses good answers, too long makes everybody wait. |
| Baseline | A morning at Frank's | What you counted before you changed anything. Without it, nobody can prove that you helped. |
| Structured output | A morning at Frank's | An answer in a fixed form, such as one name from a list, so that ordinary code can use it. |
| Normalization | Your first four weeks | Writing the same thing in one way before you compare it, such as every code without spaces and in capitals. |
| Scope creep | Your first four weeks | Small extra wishes that nobody pays for. Each one looks tiny, and each one has to be looked after. |
| Opportunity cost | Your first four weeks | What the same hour could have brought somewhere else. A client that pays can still be too expensive. |
| Adoption | It worked yesterday | How much people really use what you built. A good system that nobody opens helps nobody. |
| Shadow mode | It worked yesterday | The new system answers next to the old way of working, and nobody acts on its answers yet. Then you compare. |
| Handover | The holiday | Giving your work to somebody else so that it goes on without you: what to do, what to watch, and what they may decide. |
| Approval gate | The holiday | A place in the program where nothing goes on without a yes from a person. In the code it holds. In a prompt it is only a request. |
| Automation bias | The holiday | Trusting a machine because it is usually right. After many good answers people stop reading them. |
| Kill switch | The holiday | A quick way to switch a system off. It only helps if somebody knows that they may use it, and what happens then. |
| Trade-off | The wrong part | Getting more of one thing and less of another. Fewer mistakes can mean more questions, so first decide what matters. |
| Test set | The wrong part | Examples that you replay after every change. Keep some that nobody has seen while building, or you only learn that it knows the old ones. |
| Data drift | The wrong part | The program stays the same, but what goes into it changes: new pages, new words, new customers. Old tests stay green and say nothing about it. |
| Version | Build it twice? | A program as it was at one moment, with a number. A newer one brings every change since then, also the one that you did not want here. |
| Backport | Build it twice? | Taking one repair to an older version, without the rest of the new one. Useful, but it has to be done and tested on its own. |
| Configuration | Build it twice? | Settings that let the same code behave differently for each client. Every setting adds one more case that you have to test. |
| Bottleneck | Both phones ring | The slowest step, where everything has to wait. Making another step faster changes nothing for the person in line. |
| Prompt caching | Both phones ring | The model remembers the beginning of a prompt that stays the same, so it does not have to read it again. Reading gets faster and cheaper, writing does not. |
| Workaround | Both phones ring | A quick way around a problem that does not remove it. It buys time today, and somebody has to remember that the real repair is still to come. |
| Code review | Someone else’s change | Somebody other than the author reads a change before it goes live. It shows what the code does, but not how a model will behave. |
| Integration test | Someone else’s change | A test of several parts working together. Each of them can be right alone and still break something with the others. |
| Sample size | Someone else’s change | How many examples a result stands on. When two models differ on only a few of them, the better score can be luck. |
| Data minimization | Behind closed doors | Collecting, keeping and passing on only what the work needs. The less there is, the less can get out. |
| Access control | Behind closed doors | Rules in the code that say who may see or change what. Two people can open the same file and see different parts of it. |
| Data retention | Behind closed doors | How long data is kept, and where. Deleting one file does not delete the copies in backups, logs and other companies. |
| Maintenance | One quarter | The work that comes back after something is built: questions, repairs, changes from outside. It never ends, and it grows with every client. |
| Runbook | One quarter | Written steps for work that comes back, so that somebody else can do it. A good one also says when to stop and ask for help. |
| Capacity planning | One quarter | Comparing the work that will come with the hours you have, before you say yes. The busiest week decides, not the average one. |
