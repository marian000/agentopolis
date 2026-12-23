# Ce se cere unui AI engineer în 2026

Citit pe 23 decembrie 2026. Procentele diferă mult între surse, pentru că numără altfel și pe eșantioane diferite. Le folosesc ca direcție, nu ca măsurătoare.

## Sursele

| Sursă | Pe ce se bazează | Ce scoate în față |
|---|---|---|
| [DeepLearning.AI, harta competențelor](https://www.deeplearning.ai/the-batch/the-ai-engineering-skills-map) | Peste 10.000 de anunțuri, interviuri, sondaje; fără procente | Aplicații cu LLM, bazele de software, lucrul cu coding agents, alegerea a ceea ce merită construit |
| [AI Shipping, 1.000+ anunțuri](https://aishippingblog.com/p/what-1000-job-descriptions-reveal) | 889 de anunțuri clasificate de un LLM | Python 82,5%, AWS 40,1%, RAG 35,9%, prompt engineering 29,1%, agenți 14,4%, evaluare 4,5% |
| [Heavybit](https://heavybit.com/library/article/so-you-want-to-be-an-ai-engineer) | 31 de anunțuri de la 21 de firme | Python 77%, agenți 71%, evals 61%, RAG 29%, fine-tuning 29%, MCP 16% |
| [techinterview.org](https://www.techinterview.org/post/3233476824/ai-engineer-interview-rag-agents-evals/) | Ghid de interviu, fără eșantion | RAG și măsurarea căutării, evals, judecător LLM verificat de oameni, trace-uri, cost și latență, probleme vagi de la client |

## Scrisul de cod

Dintre cele patru surse, numai DeepLearning.AI vorbește despre coding agents. Spune că munca se mută spre a hotărî ce se construiește și spre specificații, dar că fără baze de software rezultatele sunt slabe.

Două lucruri contrazic ideea că nu mai ai nevoie deloc de cod:

- Python apare în peste trei sferturi din anunțuri, în ambele analize.
- Ghidul de interviu descrie o probă live în care repari de mână o integrare.

Concluzia pentru joc: jucătorul nu scrie cod, dar învață să-l citească, să-l judece și să ceară dovezi.

## Ce acoperă jocul acum

După etapa 7. „Baza” înseamnă o situație sau două, nu stăpânire.

| Competență | Unde | Ce lipsește |
|---|---|---|
| Tokeni, temperature, context | Nivelurile 1 și 3 | |
| Cost și cache | Nivelul 2, ziua 3 | Latență |
| Prompturi | Puțin, în 2 și 6 | Exemple, output structurat, versiuni |
| RAG | Nivelul 4, Nora's Bikes: căutare hibridă, reranking, recall | Măsurarea pe un set mare de întrebări |
| Agenți și tools | Nivelul 5, Your own firm: workflow sau agent | Mai mulți agenți, stare durabilă; MCP doar în Codex |
| Evals | Nivelul 6, Corner Books: judecător LLM verificat de om | Analiza erorilor pe cazuri multe |
| Lucrul cu coding agents | Zilele 1 și 2 | Planul, agenți în paralel |
| Producție | Harbor Hotel: tracing, lansare treptată, model de rezervă | Incidente cu mai multe cauze |
| Securitate și date personale | Nivelurile 5 și 6, Maple Dental: acces, loguri, audit | Reguli reale, pe țări |
| Produs și client | Your own firm: ce construiești și ce refuzi | Discuția în care afli problema |
| Fine-tuning | Your own firm: când nu merită | Când merită |
| Python, cloud | Citit: diff-ul din fiecare contract. Reparat, prin alegere: [trei programe stricate](../plan/broken-code.md) | Scris de mână, pus în producție |
