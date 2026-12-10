# Module 10: Design the ALM process for AI-powered business solutions

Source: https://learn.microsoft.com/en-us/training/modules/design-alm-ai-powered-business-solutions/ (9 units)
Learning stage: Guiding the journey (Deploy domain)

## Message
Moving solutions between environments — dev → test → prod — needs both **effective environment setup** and **disciplined solution flow**: the agent's source of truth travels inside solution files, then platform tooling (pipelines) moves and manages the updates.

## Purpose
Design repeatable ALM for agents and their AI parts: environments as the delivery mechanism, solution packages as the unit of movement, pipelines as automation, and per-artifact lifecycle management (data, connectors, agents, prompts, models, D365 AI features). Core skills:

- Environment strategy: dev / UAT / prod split with real data in UAT; use managed environments for governance (purpose + data policies); pipelines promote between them.
- ALM for the *data* used by agents and models: sensitivity labels, source refresh, residency constraints, and controlled test-data provisioning — validation data must match production purpose.
- ALM for agents (Copilot Studio): managed solutions carry agents/topics/knowledge configs/actions; environment variables + connection references for environment-specific config.
- ALM for connectors/actions: connection references decouple creds/instances per environment; secrets in Key Vault or env vars, never hard-coded.
- ALM for custom AI models: model versioning per environment (dev/experiment, UAT/pre-release, prod stable); controlled evaluation before and after deployment; retraining triggers documented.
- ALM for D365 AI features: feature enablement per environment; patch/version harmonization with release waves; regression-testing coordinated with D365 updates.
- Rollback: last-known-good versioning via solution versioning + import history; database/data rollback decoupled from solution rollback.

## Core facts (verified)
- Environments are the primary management containers: dev, UAT, prod; managed environments add governance (DLP, usage insights, controlled sharing).
- **Solution + data movement**: solutions + Dataverse data move dev→UAT→prod via **Dataflows, Power Query, and pipelines**; use **Dataverse solutions** to move agents between environments.
- Environment tiers and their purpose: **dev** (source of objects), **UAT/test** (realistic-data validation: performance + E2E + regression before release), **prod** (stable, governed, monitored).
- A solution's import into a target is tracked in import history; pipeline automation (Azure DevOps releases or Power Platform pipelines) executes the promotion at scale.
- Pipelines automate: prototype solution in dev → **solutions pipeline stage** (build/test/release) → QA approval gates; deployment via UI or API per pipeline; scale the approach to *all* agents and flows.
- Realistic accelerators exist: Microsoft-grade **pipelines in Power Platform** provide out-of-the-box stages (dev pipelines to test and prod) — prefer them over hand-rolled scripts for low-code audiences.
- Calibration: large D365/AI projects still favor DevOps tooling (Azure DevOps/GitHub) integrated to Power Platform build tools; the decision hinges on team skills, not tool marketing.
- Model lifecycle: choose + validate model → pin version per environment → release → monitor → retrain/replace — with documented rollback criteria (see module 10 U9: version history, automated rollback mechanisms, staged re-introduction).
- Rollback triggers: degraded accuracy, unexpected behavior, safety/guardrail violations, performance regression, integration failures.

## Prompt library (retrieval practice)
1. Which artifact moves a Copilot Studio agent between environments? (A managed solution carried by a pipeline.)
2. What decouples per-environment credentials from agent logic? (Connection references / environment variables.)
3. Name three rollback triggers for a released agent. (Degraded accuracy, guardrail violations, integration failure — plus perf regression, unexpected behavior.)

## References
- Course unit: https://learn.microsoft.com/en-us/training/modules/design-alm-ai-powered-business-solutions/
- Power Platform ALM environments strategy: https://learn.microsoft.com/en-us/power-platform/alm/environment-strategy
- Power Platform pipelines: https://learn.microsoft.com/en-us/power-platform/alm/pipelines-overview
- Copilot Studio ALM guidance (source-control strategy): https://learn.microsoft.com/en-us/microsoft-copilot-studio/guidance/alm-accelerator-source-control-strategy
- CAF AI operational excellence (GenAIOps): https://learn.microsoft.com/en-us/azure/cloud-adoption-framework/scenarios/ai/operational-excellence/machine-learning-operations-genaiops
- Module 10 ALM accelerator monitoring: https://learn.microsoft.com/en-us/microsoft-copilot-studio/guidance/alm-accelerator-monitor-telemetry
- Rollback/versioning approach: https://learn.microsoft.com/en-us/microsoft-copilot-studio/guidance/versioning-approach
- Model catalog & deployment (Foundry): https://learn.microsoft.com/en-us/azure/ai-foundry/how-to/model-catalog-overview
- D365 F&O Copilot ALM/architecture: https://learn.microsoft.com/en-us/dynamics365/fin-ops-core/dev-itpro/copilot/copilot-architecture

## Course-video checkpoints (official AB-100 video series, Ep 13 — Georgia Kalyva)
- Framing rule: "data is the foundation of every AI solution — if your data is ungoverned, your AI is ungoverned." Versioned, promotable AI-data artifacts: training/fine-tuning datasets, evaluation/**golden test sets**, grounding knowledge (SharePoint/Dataverse), **prompt assets (system prompts, templates)**, policies/guardrails (DLP, sensitivity labels), **run telemetry** (latency, token costs, safety events).
- **AI-data ALM lifecycle (phases A–G)**: A Plan & catalog (data contracts: purpose/fields/retention/owners; sensitivity labels; central catalog; KPIs & risk posture) → B Ingest & prepare (profiling, lineage, schema versions + hashes, deterministic pipelines) → C Develop & evaluate (**never train on production knowledge**; golden-dataset evals covering accuracy/safety/robustness/cost; model + data cards) → D Stage & approve (privacy/security/compliance reviews; masked production-like data; canary testing; **freeze gold datasets**; CAB approval + runbooks + rollback plans) → E Deploy & serve (promote gold datasets/indexes; residency + connector allow/deny lists; catalog registration; consumer contracts) → F Operate & monitor (**latency p95, cost per token, success rate, safety violations, data-access denials**; drift beyond threshold → auto-open incident, route to data owner, pause affected actions; nightly/weekly re-evals vs golden sets) → G Evolve & retire (retrain on updated gold sets and retest before promotion; retention/deletion; preserve lineage for auditors).
- Every promotion gate requires **evidence**: quality reports, bias checks, lineage documentation, security sign-off; gate controls: validation, approval, immutable snapshot creation, catalog updates.
- Residency rules: default **in-region processing**; **overflow to another region needs explicit approval**; align mailbox region/environment geography; define exceptions + purge schedules; "default to the most restrictive setting and relax only with documented approval."
- Copilot Studio ALM specifics: **add/test knowledge sources only in dev**, never directly in production; connectors are a **security surface** — build in dev, validate auth flows, **apply DLP at the test stage**, publish only after full security review; use **Visual Studio Code** for connector development; track configuration drift (export solutions to repos); maintain release cadence **plus an emergency patch path**; solution layering isolates changes; monitor agent session success rate, action execution health, connector performance, prompt regression, user satisfaction.
- Foundry Agent Service ALM: seven versioned components (agent logic/orchestration; prompts/behavioral rules; action handlers/workflows; data & grounding config; security/permission mappings; connectors/integrations; policies/safety controls); **dev→test gate** = functional validation + initial safety/guardrail checks + data-source mappings + connector/action config review + prompt/code reviews; **test→prod gate** adds regression tests, data-access/policy approval, performance & cost assessment, **human validation of agent reasoning**, and documented version dependencies + risk analysis. Secrets: production keys never in dev; environment-specific vaults + rotation. Release pipeline: authoring → packaging → validation → deployment → monitoring → optimization.
- Custom-model ALM: **four pillars — consistency, compliance, repeatability, operational readiness**; model card = "the model's resume" (metrics, constraints, recommended usage boundaries); **model registries with version locking + rollback**; "if you cannot roll back within minutes, your deployment process needs improvement — rollback speed determines blast radius"; drift triggers retraining; retirement is a planned lifecycle stage.
- D365 Finance & Supply Chain ALM: no direct prod edits; **environment variables** for endpoints/model names/connection strings; **synthetic datasets** for safe testing of financial AI; data contracts define entities, valid ranges, sensitivity labels, schema versions aligned to gates; prompts must use **ERP vocabulary (vendor, ledger, work order, production order)**; Gate 2 (test→prod): accuracy/relevancy/stability thresholds met, no bias/unsafe output, performance under ERP workload constraints, security/compliance/residency reviews, package approval by architecture & governance; release readiness checklist (model/prompt versions, env vars, eval results from synthetic + real data, backout/rollback plans, activated dashboards) — "a failed deployment can disrupt journal posting or PO approvals"; watch **prediction drift** (wrong forecasts, misclassified transactions).
- D365 customer-experience ALM: **four environment tiers — dev, test, pre-production, production**; pre-prod carries business acceptance + integration testing against live-like service queues; ALM asset list includes Copilot prompts/agent behaviors, knowledge + semantic-index configs, model configs (classification/summarization/extraction/prediction), Power Automate flows/plugins, data contracts, system messages/routing/context rules/**conversation boosters**, environment variables for API keys/model endpoints/**vector index references**; **CAB reviews for high-risk AI releases**; RAI controls must ensure prompts cannot trigger disclosure of sensitive customer information.
