"""Verify the real UI-downloaded synthetic exports against canonical Python scoring."""
import sys,json,csv,hashlib,math
from pathlib import Path
from collections import Counter
root=Path(__file__).resolve().parents[1];canonical=root.parent/'T000131-garden-path-self-paced-reading-task'
sys.path.insert(0,str(canonical))
from src.utils import score_trial,summarize
import yaml
v=root/'validation';items=yaml.safe_load((canonical/'config/config.yaml').read_text(encoding='utf8'))['task']['items']
rows=json.loads((v/'browser-reduced.json').read_text(encoding='utf8'));raw=[json.loads(line) for line in (v/'browser-raw.jsonl').read_text(encoding='utf8').splitlines()]
with (v/'browser-reduced.csv').open(encoding='utf-8-sig',newline='') as f:csvrows=list(csv.DictReader(f))
assert len(rows)==len(csvrows)==38 and len(raw)==422
assert Counter(r['kind'] for r in rows)=={'practice':2,'filler':24,'ambiguous':6,'early_cued':6}
assert len({r['item_id'] for r in rows})==38
checks=0
for row,csvrow in zip(rows,csvrows):
    item=items[row['item_id']]
    assert row['item_id']==csvrow['item_id'] and row['sentence']==csvrow['sentence']==''.join(item['regions']);checks+=2
    rts=[row.get(f'region_{i:02d}_rt') for i in range(1,8)]
    expected=score_trial(item,rts,row['reading_completed'],row['comprehension_response'],row['comprehension_rt_s'],.1)
    for k,value in expected.items():assert row[k]==value,(row['item_id'],k);checks+=1
    units=[r for r in raw if r['trial_id']==row['trial_id']]
    assert len(units)==11;checks+=1
    for i,word in enumerate(item['regions'],1):
        phase=f'region_{i:02d}';unit=next(u for u in units if u['unit_label']==phase)
        assert unit['rt']==row[phase+'_rt'] and unit['response']=='space';checks+=1
        assert row[phase+'_region_text']==word;checks+=1
    assert int(csvrow['comprehension_correct'])==row['comprehension_correct'];checks+=1
    if item['kind'] in ('ambiguous','early_cued'):
        assert math.isclose(float(csvrow['critical_rt_s']),row['critical_rt_s']);checks+=1
expected_summary=summarize(rows)
assert rows[-1]['session_summary']==expected_summary;checks+=1
report=dict(passed=True,assertions=checks,identity='synthetic131',reduced_json_rows=len(rows),reduced_csv_rows=len(csvrows),raw_rows=len(raw),conditions=dict(Counter(r['kind'] for r in rows)),feedback=dict(Counter(r['feedback_id'] for r in rows)),console_errors=json.loads((v/'browser-console-errors.json').read_text(encoding='utf8')),tool_interruption='One30s automation batch timed out and reset tool bindings; recovered same existing tab. All38trials completed without trial timeouts; no rerun/fabricated exports.',screenshots_reviewed=['browser-instruction.png','browser-critical.png','browser-early-cue.png','browser-correct.png','browser-incorrect.png','browser-completed.png'],exports={name:dict(sha256=hashlib.sha256((v/name).read_bytes()).hexdigest(),bytes=(v/name).stat().st_size,source='Real end-screen button download from C:/Users/frued/Downloads') for name in ['browser-reduced.json','browser-reduced.csv','browser-raw.jsonl']},limitations=['Synthetic all-F comprehension responses intentionally create19correct/19incorrect; no empirical reading result.','Defaultsynthetic_fixture=false indicates ordinarybrowsermode only.','Per-stage softwaretiming, no hardware calibration or eyemovements.'])
assert report['console_errors']==[]
(v/'browser-validation.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8')
print(f'PASS: {checks}cross-export/canonical assertions;38JSON/38CSV/422raw;19correct19incorrect;0consoleerrors')
