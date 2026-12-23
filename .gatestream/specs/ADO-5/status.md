---
id: ADO-5
stage: DONE
jira_status_at_pull: To Do
pipeline_metadata: {}
history:
- from: null
  to: BUILD
  trigger: GATE_A_APPROVED
  produced_by: sattip
  timestamp: '2026-12-23T07:37:34.990065+00:00'
  tokens_used: null
  skill_versions: null
  agent_version: null
  pr_urls: null
- from: BUILD
  to: CODE_REVIEW
  trigger: BUILD_COMPLETE
  produced_by: .claude/agents/builder-agent.md
  timestamp: '2026-12-23T07:41:04.252739+00:00'
  tokens_used: 158354
  skill_versions:
    test-case-builder: 9946530ec059
    code-builder: 5722457e6b46
    build-verification: a13d89202106
  agent_version: 5d93e1d1584a
  pr_urls: null
  detail: null
- from: CODE_REVIEW
  to: GATE_B
  trigger: REVIEW_READY
  produced_by: .claude/agents/code-reviewer-agent.md
  timestamp: '2026-12-23T07:42:19.823408+00:00'
  tokens_used: 103421
  skill_versions:
    review-checklist: d88d87706606
    acceptance-criteria-coverage-review: b8db66f2c458
    ac-fidelity-review: 8347ba89d44c
    plan-fidelity-review: c408dc24c63c
    plan-deviation-review: c6207dbbbe95
    goldfish-review: missing
  agent_version: c1d6fee54aa1
  pr_urls: null
  detail: null
- from: GATE_B
  to: PR
  trigger: GATE_B_APPROVED
  produced_by: sattip
  timestamp: '2026-12-23T07:46:25.481058+00:00'
  tokens_used: null
  skill_versions: null
  agent_version: null
  pr_urls: null
  detail: null
- from: PR
  to: DEV_DONE
  trigger: PR_RAISED
  produced_by: .claude/agents/pr-agent.md
  timestamp: '2026-12-23T07:46:59.539081+00:00'
  tokens_used: 5451
  skill_versions: &id001 {}
  agent_version: e7b526fffa6c
  pr_urls:
    todo-app: https://github.com/sattiPavan1999/todo-app/pull/1
  detail: null
- from: DEV_DONE
  to: GATE_C
  trigger: PRODUCTION_MERGE_CONFIRMED
  produced_by: sattip
- from: GATE_C
  to: DONE
  trigger: GATE_C_APPROVED
  produced_by: sattip
  timestamp: '2026-12-23T07:57:43.138398+00:00'
  tokens_used: null
  skill_versions: null
  agent_version: null
  pr_urls: null
  detail: null
reviewed_by: null
decision: null
override_reason: null
decision_detail: null
comments: []
modification_targets: []
gatestream_version: 0.10.2
produced_by: .claude/agents/pr-agent.md
skill_versions: *id001
---

Repo-level ledger for 'ADO-5'/'todo-app', seeded at GATE_A_APPROVED. See repo_pipeline_definition.yaml for this run's own graph.
