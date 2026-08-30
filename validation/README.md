# Validation evidence

Only synthetic identities/responses are used. Browser ordinary-mode synthetic_fixture=false denotes the ordinary runtime path, not a claim of human data. This evidence does not validate material naturalness, parsing preferences, 所 familiarity, normative ability or hardware timing.

Canonical native:T000131-garden-path-self-paced-reading-task. Isolated shared runtime sibling:psyflow-web-task131 at origin/main6a03630aa2bb11e532caa87cba06dc147fb21bde. Runtime source was not patched. The runtime may share a dependency junction; caches are under workspace/tmp/at131-vitest-cache, not H or shared node_modules.

The archived configs are the actual executed configs with paths resolved relative to this folder:

```
node ../../psyflow-web-task131/node_modules/typescript/bin/tsc -p tsconfig.json
node ../../psyflow-web-task131/node_modules/vitest/vitest.mjs run --config vitest.config.mjs
```

Typecheck includes main.ts,src and ALL owned TypeScript tests. Vitest includes6owned parity tests plus20relevant runtime tests,26passing. Python fixtures use actual native BlockUnit schedules; native semantic JSON comes from actualrun_trial with synthetic responder and canonical10s deadlines. Original purefixtures preserved independently. Canonical configuration compared byte-for-byte.

Production build used the runtime's standard manifest generator then vitebuild. Only expected generated-manifest files became dirty in that isolated worktree; no shared sources were changed. H TAPSvalidation passes with advisory absent assets/outputs directories because the repo uses config-defined text and validation evidence, not an app shell. Production preview uses127.0.0.1:4191.

Live deployment and repository publication are distinct. See final parent report for verified remote SHAs, notify workflow run and shared runner/catalog deployment status.
