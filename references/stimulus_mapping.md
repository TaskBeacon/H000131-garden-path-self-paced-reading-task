# Stimulus Mapping

## Mapping Table

| Condition | Stage/Phase | Stimulus IDs | Participant-Facing Content | Source Paper ID | Evidence (quote/figure/table) | Implementation Mode | Asset References | Notes |
|---|---|---|---|---|---|---|---|---|
| `ambiguous` | ready,region_01..07 | region | 护士 / 昨天 / 照顾 / 的病人 / 已经 / 完全 / 康复。 | H2009,J1982 | Exp1b pp14–15 no-suo RC and moving window | authored adaptation | config.items | Prefix can be matrix clause until 的; no human cloze pretest |
| `early_cued` | ready,region_01..07 | region | 护士 / 昨天 / 所照顾 / 的病人 / 已经 / 完全 / 康复。 | H2009 | Exp1b pp14–16 early suo cue | authored adaptation | config.items | Critical+spillover identical; cue region +1char |
| `filler` | ready,region_01..07 | region | ordinary seven-region sentences | H2009 | p15 filler trials | authored adaptation | config.items | No normative frequency matching |
| all | comprehension | question | 患者已经康复了吗？ (example: actual item question config-defined) | H2009 | p15 yes/no question after each sentence | authored adaptation | config.items | F=yes,J=no |
| all | feedback,iti | correct,incorrect,missing,reading_timeout,blank | 回答正确。 / 回答有误。 / 未作答。 / 本句阅读超时。 | H2009 | p15 visual feedback | adapted/inferred timeout | config.stimuli | No score/reward |
| all | instruction,block_notice,good_bye | same IDs | Chinese task instructions and breaks | H2009 | p15 practice | adapted | config.stimuli | No hypothesis labels exposed |

Complete item-level matched regions, parse descriptions, characters, questions and correct keys are archived in material_audit.csv after material assembly; no unresolved stimuli. All original authored text, no copyrighted stimulus appendix copied.
