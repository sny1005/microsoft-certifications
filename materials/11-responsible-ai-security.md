# Module 11: Design responsible AI, security, governance, risk, and compliance

Source: https://learn.microsoft.com/en-us/training/modules/design-responsible-secure-compliant-ai-solutions/ (11 units)
Learning stage: Guiding the journey (Deploy domain)

## Message
Responsible AI is distributed ownership in practice: it cannot be one person's afterthought. Microsoft's principles are operationalized as shared responsibilities spanning design, deployment, and operations, and the agent architecture (who owns what) determines whether principles actually get enforced.

## Purpose
Design security, governance, RAI, risk, and compliance for agents in business solutions. Core skills:

- **Security for agents**: build on zero-trust foundations — identity (Microsoft Entra ID, managed identity, RBAC), conditional access, network isolation, plus AI-specific controls (OWASP LLM threat categories, tool-permission scoping, threat modeling agents).
- **Governance for agents**: AI governance goes beyond standard IT governance — new roles (AI CoE, risk owners), plus policies that assign accountability for agent decisions and version history.
- **Model security**: manage model access and licensing; monitor model use; protect model endpoints; separate duties between model builders and reviewers; govern tuning-data access and provenance.
- **Model tuning**: training data needs governance (data contracts, access control on fine-tuning sets, provenance records).
- **Model dependencies**: inventory models and their data dependencies; watch licensing terms of each model vendor.
- **Vulnerability & abuse**: prompt injection / prompt manipulation is the canonical agent vulnerability: untrusted content instructs the agent; mitigations include prompt shields, input validation, least-privilege tool scoping, and human approval gates for high-impact actions.
- **Residency & movement compliance**: know where data is processed and stored per region/service; enforce with region pinning, residency policies, and connector DLP.
- **Access controls on grounding data + model tuning data**: users never gain broader data access through the agent than they have directly (permission-trimmed retrieval); tuning data access mirrors production data governance.
- **Audit trails for models + data changes**: log config changes, prompt/model versions, data-source changes; trace decisions for accountability (Foundry control plane + evaluation runs; Copilot Studio activity logs; Purview audit).

## Core facts (verified)
- Microsoft RAI principles (six): Fairness, Reliability & Safety, Privacy & Security, Inclusiveness, Transparency, Accountability.
- RAI review process: Impact Assessment → Risk prioritization → Mitigation → Measurement; iterate at design reviews.
- Mitigations for prompt injection: prompt shields, content filters + blocklists, tool permission scoping, and human-in-the-loop approval for consequential actions; validation of retrieved content as untrusted input.
- Transparency and accountability in practice: users can ask the agent to reveal its instructions; agent actions carry audit trails; system prompts are not secrets to hide from humans — clarity of what the agent is and does is a design requirement.
- Data governance for tuning: classification, labels, DLP; provenance of every training artifact; no PII without purpose and retention rules.
- Residency: service/region capabilities vary (Copilot Studio environments, Foundry regional deployments, D365 regional availability); validate compliance by mapping data flows service-by-service, not by assumption.

## Prompt library (retrieval practice)
1. Name all six RAI principles in order. (Fairness, Reliability & Safety, Privacy & Security, Inclusiveness, Transparency, Accountability.)
2. Which vulnerability class lets untrusted text steer your agent? (Prompt injection / prompt manipulation.)
3. What ensures the agent can't widen a user's data reach? (Permission-trimmed grounding + least-privilege tool scoping.)

## References
- Course unit: https://learn.microsoft.com/en-us/training/modules/design-responsible-secure-compliant-ai-solutions/
- Microsoft Responsible AI Standard: https://www.microsoft.com/en-us/ai/principles-and-approach
- CAF AI responsible AI: https://learn.microsoft.com/en-us/azure/cloud-adoption-framework/scenarios/ai/responsible-ai/
- Copilot Studio responsible AI overview: https://learn.microsoft.com/en-us/microsoft-copilot-studio/responsible-ai-overview
- Power Platform WAF security: https://learn.microsoft.com/en-us/power-platform/well-architected/security/
- Purview audit & compliance for AI: https://learn.microsoft.com/en-us/purview/audit-solutions-overview
- OWASP Top 10 for LLM applications: https://genai.owasp.org/llm-top-10/
