# Canonical alignment

Canonical:T000131-garden-path-self-paced-reading-task v0.1.0. Port began only after native build and actual plot review passed. No framework changes required; validated against isolated fresh origin/main6a03630.

| Contract | Native / web |
|---|---|
| Configuration | Identical full YAML; no preview trial/timing shortening |
| Materials / lists | Same12pairs,24fillers,2practice; parity list, per-condition3F3J |
| Scheduling | Native built-in BlockUnit, web built-in BlockUnit/PythonRandom; same explicit seed131031+subject+block |
| Practice | Native sequential BlockUnit, web fixed same configured sequence |
| Phases | ready,7regions,question,feedback,ITI; identical when reading timeout skips future regions and question |
| Keys / timing | SPACE/F/J;10s/10s/.8s/.3s unchanged |
| Data | One logical trial per reduced row,38rows including practice; same task scoring/region columns; raw unit events |
| Clocks | Per-stage software keypressRT, seconds; native flip clock/web performance clock; not physical display onset or eye tracking |
| Summary | Eligible critical/spillover descriptive means and difference, counts and missing nulls |
| Browser-only | Shared start/form/fullscreen/quit/export UI, software trigger events instead of hardware; no per-H app shell |

Unpretested Mandarin materials and 所 lexical/register/length/carryover limitations preserved. No real human participant records or validity claims. Native/gate/browser synthetic evidence is labelled by validation documentation; default synthetic_fixture=false in browser means ordinary runtime, not that a human produced validation records.

Notify workflow dispatches html-task-updated to TaskBeacon/psyflow-web. TASKBEACON_ORG_DISPATCH_TOKEN requires target repo Contents:Read and write (Actions:write alone insufficient) and possible org approval. Shared runner URL:https://taskbeacon.github.io/psyflow-web/?task=H000131-garden-path-self-paced-reading-task. Catalog deployment owned by parent; publication status must be reported separately from live deployment.
