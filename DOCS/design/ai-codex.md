# AI Codex: glosarul din joc

Cele 24 de cartonașe, cu textul exact din joc. Un termen se deblochează la nivelul lui, dar poate fi citit oricând.

| Termen | Nivel | Explicația din joc |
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
