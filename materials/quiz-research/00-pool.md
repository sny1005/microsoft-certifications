# Quiz pool — MEASURE pattern, practice-assessment status, resources

## (a) The MEASURE pattern — how the Deploy domain phrases each module's skills

Deploy is the **largest AB-100 domain (40–45% of the exam)** (https://learn.microsoft.com/en-us/credentials/certifications/exams/AB-100/), and its verbs are *recommend*, *classify*, *identify*, and *first action*. Per module:

- **M8 (monitor/tune)** — asked as "which tool / which metric / how is it classified": *"Sessions where the user never answers the End of Conversation confirmation and the session times out are classified as Resolved (implied success)."* (https://learn.microsoft.com/en-us/microsoft-copilot-studio/guidance/measuring-outcomes)
- **M9 (testing)** — asked as "which test method / which tool fits this scenario": *"A response that must match approved legal wording character for character calls for the Exact match test method."* (https://learn.microsoft.com/en-us/microsoft-copilot-studio/analytics-agent-evaluation-overview)
- **M10 (ALM)** — asked as "which environment / which construct / which first action": *"Per-environment credentials are decoupled from agent logic with connection references and environment variables."* (https://learn.microsoft.com/en-us/training/modules/design-alm-ai-powered-business-solutions/)
- **M11 (RAI/security)** — asked as "which control blocks or enables X / why did publish fail": *"Blocking the Chat without Microsoft Entra ID authentication connector forces every agent to require user authentication."* (https://learn.microsoft.com/en-us/microsoft-copilot-studio/admin-data-loss-prevention)
- **Cross-cutting distractor logic**: options are usually four plausible platform answers; the discriminator is scope — business vs operational telemetry (M8), manual vs automated testing (M9), artifact-of-movement vs rebuild (M10), policy-level vs prompt-level control (M11).

## (b) Official AB-100 practice assessment — verified

**Yes — a free official practice assessment exists today.** The AB-100 exam page itself carries the "Take a free practice assessment" callout ("Test your skills with practice questions to help you prepare for the exam"), which is delivered through Microsoft Learn; Microsoft notes practice assessments mirror exam style/wording/difficulty but are not the actual items, and some questions are AI-generated and SME-reviewed. Paid **MeasureUp** practice tests are also linked from exam pages where available. Sources: https://learn.microsoft.com/en-us/credentials/certifications/exams/AB-100/ and https://learn.microsoft.com/en-us/credentials/certifications/prepare-exam

## (c) Other high-quality resources worth surfacing (6)

1. **AB-100 study guide** (aka.ms/AB100-StudyGuide) — the skills-measured source of truth; the English exam updates **October 14, 2026**, passing score 700. https://learn.microsoft.com/en-us/credentials/certifications/exams/AB-100/
2. **Exam sandbox** — demo the real UI and question types (build list, drag and drop) before test day. https://go.microsoft.com/fwlink/?linkid=2226877
3. **Exam Readiness Zone** — free MCT-led prep videos mapping to skills-measured sections. https://learn.microsoft.com/en-us/shows/exam-readiness-zone/
4. **Copilot Agent Kit guidance hub** — the M9/M11 testing-and-governance toolkit (batch tests + rubrics, Compliance Hub, Conversation KPIs, Agent Inventory); content heavily refreshed in 2026 (page last updated 2026-07-16). https://learn.microsoft.com/en-us/microsoft-copilot-studio/guidance/kit-overview
5. **Foundry monitoring pair** — application monitoring (Application Insights + Workbooks + KQL alerts) and model-deployment metrics (Provisioned Utilization/429, diagnostic settings) replace the 404 `/azure/ai-foundry/observability/` path. https://learn.microsoft.com/en-us/azure/ai-foundry/how-to/monitor-applications · https://learn.microsoft.com/en-us/azure/foundry/foundry-models/how-to/monitor-models
6. **CAF AI operational excellence (GenAIOps)** — the lifecycle/drift/rollback reference behind module 10's model-lifecycle unit. https://learn.microsoft.com/en-us/azure/cloud-adoption-framework/scenarios/ai/operational-excellence/machine-learning-operations-genaiops

## Fetch log (transparency)

16 learn.microsoft.com pages consulted; 404s found and documented: `/azure/ai-foundry/observability/`, `analytics-conversation-kpi-test-cases` + `guidance/conversation-kpi-test-cases` (both variants; successor = guidance/kit-conversation-kpi), `/copilot/microsoft-365/enterprise-authentication-microsoft-365-copilot` (successor = /microsoft-365/copilot/extensibility/plugin-authentication), `/microsoft-copilot-studio/security-data-loss-prevention` (successor = /admin-data-loss-prevention). `/azure/ai-foundry/how-to/monitor-applications` now serves the Foundry **classic** portal variant of the doc.
