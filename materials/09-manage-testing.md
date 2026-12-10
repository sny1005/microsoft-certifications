# Module 9: Manage testing of AI-powered business solutions

Source: https://learn.microsoft.com/en-us/training/modules/manage-testing-ai-powered-business-solutions/ (8 units)
Learning stage: Guiding the journey (Deploy domain)

## Message
An AI solution must be validated for accuracy before release and re-validated during development — that's exactly what testing does, and Copilot Studio provides the tooling to keep it honest. Perfection at first pass is not achievable; testing is how the design earns confidence, and the goal is harm prevention, not zero-error promises.

## Purpose
Give a testing strategy for agents (conversational agents as the focal example) covering form and function with continuous evaluation. Core skills:

- Classify what to test across the agent's surface: what users see (chat-client interactions, per-topic failures, conversation-flow defects) and what only ops sees (data and analytics: conversation transcripts in Dataverse, latency/ops metrics).
- Conversational agent validation: bench topics (baseline object flows: sub-topic orchestration, slot filling, trigger phrases), conversation flows, agent flows, prompt actions — evolve through insight-driven design.
- Effectiveness testing: navigation and disambiguation quality, relevance, accuracy benchmarks (accuracy vs safety; precision/recall trade-offs), groundedness against known answers; set targets per outcome (Resolve, Escalate, Abandon).
- Regression: automated re-execution of known-good conversations after each change; the Copilot Studio Kit automates regression via Conversation KPI test cases + regression suite runs.
- Safety: validate against unsafe inputs and unsafe outputs; guardrails protect both the agent platform and the consumers of its outputs.
- Reliability: response consistency, environment readiness, whether users encounter errors.
- Performance: latency thresholds, throughput, and the effectiveness/efficiency/cost impact of each new tool call.
- Security validation incl. prompt abuse and governance constraints enforced; don't let system users break governance rules.
- Transparency: document intent, results; users deserve to know what they're conversing with; keep the controls: the agent answers with actions only where appropriate.
- Coverage: ensure test-case corpus covers topics, tools, fallback, and edge paths — coverage is measured by % of conversation paths rehearsed / functionality exercised by tests.

## Core facts (verified)
- Test-case coverage is a quality gate: percentage of functionality (topics, tools, flows, fallback) exercised by tests before promotion.
- Conversation KPI test cases exist as an automated test artifact: they replay user/bot turns and assert **per-turn KPI thresholds** (e.g., latency and intent accuracy per turn).
- Floating-point latency isn't the goal — assert thresholds, not exact values.
- Effectiveness ≠ accuracy: a topically correct answer can still abandon/escalate; measure per-outcome targets (Resolve / Escalate / Abandon) rather than only factuality.
- Outcomes come from the analytics definitions: session outcomes are classified Resolved, Escalated, or Abandoned (see Monitor overview).
- The Copilot Studio Kit is the regression harness: it automates validation/regression of agent changes using Conversation KPI test cases; report analytics covers retention/outcomes without Kit installed.
- Prompt-validation loop for generative prompts: iterate variants, compare against fixed evaluation criteria (accuracy, relevance, groundedness, tone), or A/B against the current prompt in a controlled cohort.
- Test-canvas conversations don't pollute Monitor analytics: the Monitor page does not show analytics for test-panel sessions.
- Sequence: validate manually in the test canvas first, then automate the labeled cases through the Kit.

## Prompt library (retrieval practice)
1. Which KPI asserts "per user-turn latency and intent accuracy"? (Conversation KPI test case in the Copilot Studio Kit.)
2. What's the outcome triplet used as effectiveness targets? (Resolve / Escalate / Abandon.)
3. Which tool auto-runs regression when an agent changes? (Copilot Studio Kit regression suite.)

## References
- Course unit: https://learn.microsoft.com/en-us/training/modules/manage-testing-ai-powered-business-solutions/
- Copilot Studio Kit overview: https://learn.microsoft.com/en-us/microsoft-copilot-studio/guidance/kit-overview
- Conversation KPI test cases: https://learn.microsoft.com/en-us/microsoft-copilot-studio/guidance/conversation-kpi-test-cases
- Monitor overview (outcomes & test-panel exclusion): https://learn.microsoft.com/en-us/microsoft-copilot-studio/analytics-overview
- Measuring outcomes guidance: https://learn.microsoft.com/en-us/microsoft-copilot-studio/guidance/measuring-outcomes

## Course-video checkpoints (official AB-100 video series, Ep 12 — Georgia Kalyva)
- Test plan answers **four questions** — scope, test data, test roles, success criteria — "define all four before testing begins; a vague test plan produces vague results."
- **Four test types, layered** ("no single test type catches everything"): **scenario-based** (real workflows, ambiguous/incomplete inputs, multi-turn reasoning, business users co-design scenarios); **performance & reliability** (high volume, long interactions, concurrent sessions, peak/worst-case loads); **safety & compliance** (RBAC enforcement, DLP, restricted actions, **adversarial attempts to bypass guardrails** — "if you can bypass a guardrail in testing, a real user or bad actor will find it too"); **usability** (concise/accurate/understandable answers; excessive reprompting; test across skill levels).
- Core metric set: accuracy/relevance, response time, success rates, failure rates, **token efficiency** + behavioral (satisfaction, conversation quality, knowledge coverage) + operational (stability, load handling, guardrail-compliance counts). "Build monitoring dashboards from Day 1." Governance rule: "no agent goes live without approval."
- **Custom-model validation criteria**: six quantitative metrics — accuracy rates, latency/response time, throughput, error rates, **token efficiency**, **drift indicators** (baseline at initial validation, monitor continuously); qualitative review by **SMEs** (relevance/completeness, reasoning consistency, grounding integrity, UX quality); **safety validation is a hard gate** (RBAC enforcement, DLP respect, prohibited-content prevention, auditability/traceability; human-in-the-loop for sensitive workflows; grounding exclusively in authorized sources); **operational validation** in production-mirroring environments: scalability, resilience, integration reliability, monitoring support.
- **Prompt validation lifecycle (8 steps)**: define goal → add context → apply structure → run prompt → evaluate output → refine and retest → approve for use → document. Enterprise prompt formula: **goal → context → constraints, always in that order**; validate across multiple phrasings/user types ("never approve a prompt after a single test run"); prompt scorecard metrics: accuracy, consistency, relevance, format compliance, tone alignment; success signals = reprompts decrease, clarification requests drop, hallucinations decline. Two methods: **A/B testing** (two variations side by side) vs **scenario-based testing** (multiple user types/contexts).
- **E2E multi-D365 testing**: name the cross-app processes (**Order to Cash**, **Case to Resolution**); map every data dependency **before** designing a single test case; build an **integration test matrix** (tells you exactly which tests to rerun when one system changes); test data synchronization across entities (accounts, orders, cases, journals), AI predictions on multi-app data, Power Automate/plugin/event-trigger automations, external connectors (ERP/CRM/data lakes), and security-role enforcement; step structure includes **exception paths and negative tests** ("negative testing is just as important as positive testing"); validation categories: **functional / non-functional / outcome** with pass/fail defined before running; repeatability rule: "if a test can't be repeated with the same results, it's not a valid test."
- **Copilot-assisted test-case strategy**: "Copilot drafts; you validate — never deploy a Copilot-generated test without human review" (the architect is the quality gate). Blueprint template: test ID, purpose/description, preconditions, inputs/parameters, execution steps, expected results, edge-case variations, external dependencies. Validate drafts on **completeness, accuracy, clarity, maintainability**. Scale-up order: reusable prompt library → version control → CI/CD integration → regression triggers.
