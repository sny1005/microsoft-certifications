# AB-100 Resources

## Knowledge

- [Official AB-100 course video series (YouTube playlist)](https://www.youtube.com/playlist?list=PLWkuMDqdJEw4)
  The recorded official course "Architecting agentic AI business solutions" (AB-100T00) presented by Georgia Kalyva, Microsoft Lead Technical Trainer — 16 videos: course preview + 15 sessions mapping 1:1 to the AB-100 skills-measured sections (intro → requirements → AI strategy ×2 → costs/benefits → AI agents ×2 → extensibility → prebuilt agents → monitoring → testing → ALM → responsible AI → closing). Verified 2026-01-10. Use for: presenter-level framing, decision-tree emphasis, and the course-only numeric checkpoints now folded into the `materials/*.md` caches ("Course-video checkpoints" sections). Full transcripts + extraction notes live in `review-workspace/`.
- [AB-100T00: Architecting agentic AI business solutions (course page)](https://www.globalknowledge.com/en-eg/courses/microsoft/data/m-ab100/p/langen)
  The instructor-led course the video series records; useful to confirm the official module structure and audience/prereq framing.
- [Study guide for Exam AB-100 — Microsoft Learn](https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/ab-100)
  The authoritative skills-measured list (updated 2026-07-22). Use for: scoping every lesson; checking domain weights (Plan 25–30%, Design 25–30%, Deploy 40–45%).
- [Learning path: Architect AI solutions for business productivity — Microsoft Learn](https://learn.microsoft.com/en-us/training/paths/architect-agentic-ai-business-solutions/)
  Official 11-module path aligned to the exam. Use for: primary reading source attached to each lesson.
- [Microsoft Copilot Studio documentation](https://learn.microsoft.com/en-us/microsoft-copilot-studio/)
  Use for: topics, actions, generative orchestration, MCP extensibility, Computer Use, agent flows.
- [Microsoft 365 Copilot extensibility documentation](https://learn.microsoft.com/en-us/microsoft-365-copilot/extensibility/overview)
  Use for: declarative agents, connectors, when to extend vs build.
- [Azure AI Foundry documentation](https://learn.microsoft.com/en-us/azure/ai-foundry/)
  Use for: Foundry Agent Service, model catalog/router, custom models. (User's strong area — reference only.)
- [Microsoft Power Platform documentation](https://learn.microsoft.com/en-us/power-platform/)
  Use for: ALM, environments, Well-Architected Framework, AI hub.
- [Cloud Adoption Framework — AI agents](https://learn.microsoft.com/en-us/azure/cloud-adoption-framework/ai-agents/)
  Technology plan (SaaS vs custom decision tree), single-vs-multi-agent guidance, governance/operations. Use for: Plan domain lessons; the exam's favorite decision trees live here.
- [Copilot Studio architecture guidance](https://learn.microsoft.com/en-us/microsoft-copilot-studio/guidance/architecture/)
  Fit-for-purpose, operability, trust/traceability principles for agent solutions. Use for: Design domain lessons.
- [Azure AI Foundry model router concepts](https://learn.microsoft.com/en-us/azure/ai-foundry/openai/concepts/model-router)
  Use for: ROI/cost lesson — routing criteria, static/weighted/fallback rules.
- [Dynamics 365 Copilot documentation](https://learn.microsoft.com/en-us/dynamics365/copilot/)
  Per-app Copilot features (Sales, Customer Service, Finance, Supply Chain). Use for: D365 design/orchestration lessons.
- [Microsoft 365 Copilot Agent Management Essentials](https://learn.microsoft.com/en-us/copilot/microsoft-365/agent-essentials/agent-essentials-overview)
  Prereqs, blueprint, checklist, admin guide for M365 agent deployment. Use for: Deploy-domain governance lessons.
- [Copilot Studio analytics documentation](https://learn.microsoft.com/en-us/microsoft-copilot-studio/analytics-overview)
  Use for: monitoring/tuning lessons (Deploy domain).
- [Exam sandbox](https://aka.ms/examdemo)
  Use for: familiarizing with question formats before exam day.
- [Free official AB-100 practice assessment](https://learn.microsoft.com/en-us/credentials/certifications/exams/ab-100/)
  Use for: full-length exam-style rehearsal — the AB-100 exam page carries the "Take a free practice assessment" callout delivered through Microsoft Learn (mirrors exam style/wording/difficulty; some items AI-generated, SME-reviewed). Verified 2026-08-17.
- [Exam Readiness Zone](https://learn.microsoft.com/en-us/shows/exam-readiness-zone/)
  Use for: free MCT-led prep videos mapped to the skills-measured sections.
- [Copilot Agent Kit guidance hub](https://learn.microsoft.com/en-us/microsoft-copilot-studio/guidance/kit-overview)
  Use for: the testing-and-governance toolkit behind M9/M11 — batch tests with rubrics, Compliance Hub, Conversation KPIs, Agent Inventory. (Formerly "Copilot Studio Kit"; heavily refreshed 2026.)
- [Foundry model-deployment monitoring](https://learn.microsoft.com/en-us/azure/foundry/foundry-models/how-to/monitor-models)
  Use for: model telemetry — Provisioned Utilization ≥100% ⇒ HTTP 429 throttling; resource logs require diagnostic settings while metrics are automatic. (The old /azure/ai-foundry/observability/ path is gone.)
- [M365 Copilot plugin authentication](https://learn.microsoft.com/en-us/microsoft-365/copilot/extensibility/plugin-authentication)
  Use for: auth schemes for API and MCP plugins — API key is API-plugins-only, never MCP plugins; Entra SSO/OAuth 2.0 for MCP. (Successor to a dead enterprise-authentication URL.)
- [Copilot Studio data loss prevention](https://learn.microsoft.com/en-us/microsoft-copilot-studio/admin-data-loss-prevention)
  Use for: DLP data policies — tenant-wide enforcement since early 2025 (no legacy exemptions), Business/Non-business/Blocked connector groups, capability-scoped blocks (unauthenticated chat, knowledge sources, HTTP, channels, triggers). (Successor to a dead security-data-loss-prevention URL.)

## Wisdom (Communities)

- [Microsoft Q&A](https://learn.microsoft.com/en-us/answers/products/)
  Use for: specific product behaviour questions; answered by MS engineers and MVPs.
- [Microsoft Learn community — Tech Community](https://techcommunity.microsoft.com/t5/microsoft-learn/ct-p/MicrosoftLearn)
  Use for: exam experiences, study strategies from other AB-100 candidates.
- [MVP Program community hub](https://techcommunity.microsoft.com/category/mvp)
  Use for: deep practitioner write-ups on Copilot Studio / Dynamics 365 agents.

## Gaps

- ~~No official AB-100 practice assessment found yet — search for one as exam approaches.~~ Resolved 2026-08-17: free official practice assessment confirmed on the AB-100 exam page (see Knowledge list).
