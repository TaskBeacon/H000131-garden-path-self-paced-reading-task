# Parameter Mapping

## Mapping Table

| Parameter ID | Config Path | Implemented Value | Source Paper ID | Evidence (quote/figure/table) | Decision Type | Notes |
|---|---|---|---|---|---|---|
| method | task.response_mode | noncumulative moving window | J1982,H2009 | J abstract; H Exp1b p15 procedure | adapted | Keypress RT, not eye movement |
| contrast | task.conditions | ambiguous,early_cued,filler | H2009,F1982 | H pp14–16 no-suo/suo comparison | adapted | Authored Chinese |
| critical | task.items.*.critical_region | 4 (one-based) | H2009 | p16 region10 combines de+head | adapted | Identical pair strings |
| spillover | task.items.*.spillover_region | 5 | H2009 | p16 subsequent regions | inferred | A priori single following region |
| counts | task.total_trials | 36+2practice | H2009 | p14 24pairs+72fillers; practice p15 | inferred | Reduced pilot:12pairs+24fillers |
| list | task.overall_seed | 131031+subject+block | H2009 | p14 Latin-square and random order | inferred | Complementary parity lists |
| timing | timing | reading10s,question10s,feedback0.8s,ITI0.3s | H2009 | p15 self-paced and feedback; no deadlines stated | inferred | Safety limits explicit |
| fast | task.min_reading_rt_s | 0.1 | H2009 | p15 source exclusions differ | inferred | Retain RTs and flag; no winsorization |
| font | stimuli.*.font | SimHei | H2009 | Chinese characters p15 | inferred | Native+browser visual review |
