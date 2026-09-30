# Notes

- User: senior data scientist, Azure AI in corporate environment.
- Strong: Azure AI Foundry, IaaS/PaaS (vnet, Container Apps). Skip fundamentals there; use Foundry concepts as anchors/analogies for new material.
- Weak (self-reported): Dynamics 365 apps, Copilot Studio / Power Platform, strategy/governance/ALM/ROI.
- Wants: mix of scenario quizzes + case studies. Exam in 1–2 months. 5+ hrs/week.
- Lesson feedback (2026-08-17): lesson 1 style is good, but go DEEPER/more technical where necessary; lessons can be LONGER — user reserves ≥1 hour/day. Target ~2–2.5x lesson-1 volume.
- AI-103 acceleration (2026-08-17): where AB-100 material overlaps AI-103, include it inline in a blue `.ai103` "AI-103 accelerator" box (component added to assets/lesson.css). Overlap map used: retrieval/indexing↔L2; multi-agent orchestration patterns↔L3; model router/model choice/quotas↔L4; CLU+prompt framework↔L5; speech/voice+OBO auth↔L6; tool schemas/declarative-vs-code-first/fine-tuning↔L7.
- Lesson conventions established (L2+): top `.recall` box with 3 effortful-retrieval prompts from earlier lessons (answers in <details>); 6–10 scenario quiz questions with parallel, near-equal-length options (±2 words, varied correct letters); mid-lesson recall box; case study with reveals; prev/next footer links.
- Ponytail mode: disabled for this repo (2026-08-16).
- Cert plan (2026-08-16): AB-100 first, then **AI-103** (user found AB-100 prereq certs missing; sequence doesn't matter). AI-103 cache lives in `materials/ai-103/` (overview, study-guide, learning-paths). AI-103 suits user's Foundry strength; unit-level module content NOT yet cached — fetch on demand when AI-103 study starts.
- Exam weights: Deploy 40–45% is the biggest domain — bias the lesson sequence toward it once Plan/Design foundations exist.
- Exam intel (2026-08-17, verified on the AB-100 exam page): **free official practice assessment exists** on the exam page (Microsoft Learn-delivered); exam sandbox aka.ms/examdemo; English exam updates **Oct 14, 2026** — re-verify study guide if studying past that date; pass mark 700.
- Platform renames/refreshes (2026-08-17 research): "Copilot Studio Kit" → **Copilot Agent Kit** (batch tests + rubrics, Compliance Hub, Conversation KPIs auto-generated twice daily). Content-safety severity scale: 0 = strictest … 7 = most permissive. Session outcome Resolved includes the timed-out-implied-success case. Foundry: Provisioned Utilization ≥100% ⇒ 429; resource logs need diagnostic settings. DLP: tenant-wide since early 2025, no legacy exemptions. API-key auth: API plugins only, NOT MCP plugins.
- Dead URLs found in lessons (2026-08-17) and fixed inline: conversation-kpi-test-cases (→ guidance/kit-conversation-kpi), /azure/ai-foundry/observability/ (→ monitor-applications + monitor-models), /microsoft-copilot-studio/analytics-transcripts-powerapps variants still live. Any new material must use the successor URLs recorded in materials/quiz-research/.
- Course-video review (2026-01-10): the official AB-100 course video series (Georgia Kalyva, playlist PLWkuMDqdJEw4, 16 videos) was transcribed and reviewed against all repo materials. Verdict: caches/lessons/quizzes are faithful and deep; course-only additions were folded in as "Course-video checkpoints" sections in every materials/NN-*.md and as targeted lesson/glossary/quiz edits. Key gaps fixed: generative pages + agent feeds + canvas-AI method + PP WAF teaching + success criteria (lesson 0005 had none of these; PP WAF was quiz-only), module-4 course-video cost/router numbers (lesson 0004 recall box), five behavior patterns + computer-use scoring matrix (0005/0007), graceful degradation + general-knowledge-default-restricted (0008), A–G data gates + Foundry-agent human-validation gate + CX 4-tier/CAB (0011), audit metadata-not-content + Foundry activity-logs-vs-tracing + retention 90d/24mo/indefinite + dormant-agent liability + highest-classification rule (0012), quiz-05 extended to 10 questions. Transcripts + extraction notes + coverage report live in review-workspace/.
- Certification-prereq update (2026-01-10, verified on the AB-100 cert page): the **"prereq certs missing" note (2026-08-16) is stale** — the Agentic AI Business Solutions Architect **Expert** cert now requires passing AB-100 **plus at least one of 13 listed Associate certs** (MB-330, PL-400, MB-230, MB-310, MB-500, MB-800, MB-820, AI-300, AI-103, AB-620, AB-210, AB-410, AB-250). User's AI-103 plan still works — AI-103 is a qualifying prerequisite. Role-based certs renew **annually, free**, via Learn assessment.

## Material quality note (from full read-through, 2026-08-16)

Learning path units are high-level and repetitive; the meat is in their linked references (CAF AI agents, product docs). Lessons must compress + add scenario judgment the units lack. Full per-module exam-critical cores are in learning-records/0002.

## Materials cache (2026-08-16)

`materials/` holds one distilled-but-faithful markdown per module: `study-guide.md`, `learning-path.md`, `01-*.md` … `11-*.md`. Objectives, decision tables, limits, and reference URLs preserved. **Write lessons from these files; never re-fetch Microsoft Learn unless the cache looks stale or a gap is found.**

## Lesson sequence — content complete 2026-08-17, updated 2026-01-10 (lessons 0000–0012 = foundations + all 11 modules; M8 spread across 0009–0012; M3 U14 folded into lesson 0012; M3 U16/U17 folded into lesson 0003 on 2026-01-10)

0. ✅ 0000 Foundations: architect's role, transformation framework, Microsoft AI stack, OOB ecosystem + top-down mapping rule (NEW 2026-01-10 — teaches what quiz-01 tested but no lesson carried; covers course Episodes 1–2)
1. ✅ 0001 Platform decision ladder + prebuilt use-case scan + constraint pyramid (Plan; M3; Ep 4)
2. ✅ 0002 Requirements, agent-value judgment & grounding data (Plan; M2; Ep 3) — +AI-103: retrieval/indexing
3. ✅ 0003 AI strategy: CAF ↔ agent lifecycle (seven CAF stops reconciled with the course video), AI CoE, roles, multi-agent orchestration patterns, multi-D365 design, prompt training (Plan; M3; Ep 4–5) — +AI-103: orchestrated multi-agent
4. ✅ 0004 ROI/TCO + build-buy-extend + model router + SLM/custom-model economics (Plan; M4 + M3 U9/U11) — +AI-103: model choice, quotas/cost
5. ✅ 0005 Copilot Studio core: anatomy, orchestration modes, knowledge, topics, NLU/CLU/generative, reasoning modes, prompt actions, agent flows (Design; M5/M6) — +AI-103: CLU, prompt framework
6. ✅ 0006 D365 CX Copilot: business terms, customization, connectors, contact center, voice/IVR (Design; M5 + M6 U7 voice) — +AI-103: speech solutions, OBO/managed identity
7. ✅ 0007 Extensibility: custom models, 4 layers, M365 declarative agents, MCP, Computer Use, Teams/SharePoint agents (Design; M6) — +AI-103: tool schemas, fine-tuning paths
8. ✅ 0008 Prebuilt agents: D365 CS agent types, F&O plugins/knowledge, Copilot for Sales/Service, AI hub/AI Builder (Design; M7)
9. ✅ 0009 Monitoring, telemetry, tuning (Deploy; M8)
10. ✅ 0010 Testing AI solutions (Deploy; M9)
11. ✅ 0011 ALM: data, agents, models, D365 (Deploy; M10)
12. ✅ 0012 Security, governance, RAI, residency, audit trails (Deploy; M11 + M3 U14)
13. Spaced review sessions mixing domains; interleave earlier topics.

## Episode-mapping fix (2026-01-10, user-reported)

The user watched Episodes 1–5 and found the lessons thin. Verified and fixed:
- **Ep1–2 content (architect's role, transformation framework, scaling pillars, Microsoft AI stack, OOB ecosystem) was taught in NO lesson** — quiz-01 tested it against a lesson that didn't contain it. Fixed: new **lesson 0000** ("The architect's role and the Microsoft AI ecosystem"); quiz-01 subtitle now points to 0000+0001; index.html lists 0000 first with episode mapping annotations on every lesson.
- **Ep3's agent-value judgment** was minimized in lesson 0002 ("keep this light") — deepened: adaptive-vs-deterministic test, five agent components, decision-agent's three boundaries, analytics-agent fit criteria.
- **Ep4's CAF framing conflicted**: lesson 0003 said "six phases" and explicitly denied a seventh, while the course video (and CAF itself) teaches **seven stops incl. Adopt**. Reconciled: seven-stop framing quoted, Adopt's work mapped to Build/Operate stages; also added the strategy checklist (3 essentials), prebuilt use-case scan/blueprints + constraint pyramid (lesson 0001), and the pattern↔platform mapping (lesson 0003).
- **Ep5's multi-D365 design (M3 U16) and prompt training (M3 U17) were in no lesson** (previously deferred to spaced review) — both now compact sections in lesson 0003.
- Nothing needed to be removed: no lesson content contradicts Episodes 1–5; the only conflict was the CAF six-vs-seven phase count, reconciled rather than deleted.

## Quiz-page convention (2026-08-17)

- One quiz page per module: `quizzes/quiz-NN.html`, 8 scenario questions each (quiz-05 extended to 10 on 2026-01-10 to cover the generative-pages/agent-feeds/PP-WAF/success-criteria units that lesson 0005 now teaches), click-to-answer with live tally (quiz.js scoring), answer key + two task boxes at the end. quiz-06 covers lessons 0006+0007 together.
- Quiz questions verified against materials/quiz-research/* (16 Learn pages; several facts sharper than the module caches — Copilot Agent Kit rename, implied-success Resolved, severity 0–7, Provisioned Utilization 429, DLP tenant-wide enforcement, API-key-not-for-MCP).
- Next exam-prep move: take the official practice assessment (RESOURCES.md), then spaced review targeting missed skills.
