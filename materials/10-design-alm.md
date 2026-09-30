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
