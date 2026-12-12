import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {parsePsyflowConfig,TaskSettings,StimBank,TrialBuilder,resolveValue,type TrialSnapshot} from 'psyflow-web';
import {buildTrials} from '../main';
import {run_trial} from '../src/run_trial';
import {blockLabels,windowSpecs,scoreTrial,summarize,type Item} from '../src/utils';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const text=fs.readFileSync(root+'/config/config.yaml','utf8'),cfg=parsePsyflowConfig(text),settings=TaskSettings.from_dict(cfg.task_config);
settings.triggers=cfg.trigger_config;settings.add_subinfo({subject_id:131});
const bank=new StimBank(cfg.stim_config),items=settings.items as Record<string,Item>,fixtures=JSON.parse(fs.readFileSync(root+'/validation/python-parity-fixtures.json','utf8'));
const native=JSON.parse(fs.readFileSync(root+'/validation/native-semantics.json','utf8'));
const runtime={getReducedRows:()=>[],sumReducedField:()=>0};
function compiled(){const t=new TrialBuilder({trial_id:1,block_id:'reading',trial_index:0,condition:'p01_ambiguous'});run_trial(t,t.condition,{settings,stimBank:bank});return t.build();}
describe('T131 canonical and semantic parity',()=>{
 it('uses byte-identical canonical config and exact native BlockUnit schedules',()=>{
  expect(text).toBe(fs.readFileSync(path.resolve(root,'../T000131-garden-path-self-paced-reading-task/config/config.yaml'),'utf8'));
  for(const [subject,expected] of Object.entries(fixtures.schedules)){
   settings.add_subinfo({subject_id:Number(subject)});
   const trials=buildTrials(settings,bank).filter(t=>!t.exclude_from_reduced);
   expect(trials).toHaveLength(38);expect(trials.slice(2).map(t=>t.condition)).toEqual(expected);
  }
 });
 it('counterbalances answer keys inside each condition for100IDs, with no pair repeated',()=>{
  for(let subject=101;subject<=200;subject++){
   const labels=[...blockLabels(subject,0,6,12),...blockLabels(subject,1,6,12)];expect(new Set(labels.map(k=>items[k].pair_id)).size).toBe(36);
   for(const kind of ['ambiguous','early_cued'])for(const key of ['f','j'])expect(labels.filter(k=>items[k].kind===kind&&items[k].correct_key===key)).toHaveLength(3);
  }
 });
 it('preserves paired regions and masks without exposing future content',()=>{
  expect(windowSpecs(items.p01_ambiguous,settings)).toEqual(fixtures.windows);
  for(let i=1;i<=12;i++){
   const a=items[`p${String(i).padStart(2,'0')}_ambiguous`],u=items[`p${String(i).padStart(2,'0')}_early_cued`];
   expect(a.regions.slice(3)).toEqual(u.regions.slice(3));expect(u.regions[2]).toBe('所'+a.regions[2]);
   expect(windowSpecs(a,settings)[0].map(x=>x.pos)).toEqual(windowSpecs(u,settings)[0].map(x=>x.pos));
  }
 });
 it('preserves all stage windows, keys and raw region metadata',()=>{
  const t=compiled();expect(t.units.map(u=>u.unit_label)).toEqual(['ready',...Array.from({length:7},(_,i)=>`region_0${i+1}`),'comprehension','feedback','iti']);
  expect(t.units.map(u=>u.duration??null)).toEqual([null,...Array(7).fill(10),10,.8,.3]);
  expect(t.units[8].response_cfg?.keys).toEqual(['f','j']);expect(t.units[4].state_patch).toMatchObject({region_index:4,region_text:'的病人',character_count:3});
 });
 it('matches independent native scoring and summary fixtures',()=>{
  for(const c of fixtures.cases)expect(scoreTrial(items[c.key],c.reading_rts,c.complete,c.response,c.question_rt,.1)).toEqual(c.expected);
  expect(summarize(fixtures.cases.map((c:{key:string;expected:Record<string,unknown>})=>({kind:items[c.key].kind,...c.expected})))).toEqual(fixtures.summary);
 });
 it('replays actual native correct/wrong/read-timeout/question-timeout through web predicates, feedback and finalizer',()=>{
  for(const row of native.rows){
   const t=compiled(),state={...t.trial_state},s:TrialSnapshot={trial_id:1,block_id:'reading',trial_index:0,condition:t.condition,units:{},trial_state:state};
   const seen:string[]=[];
   for(const u of t.units){
    if(u.when!=null&&!resolveValue(u.when,s,runtime))continue;
    seen.push(u.unit_label);
    if(u.unit_label==='feedback')expect(resolveValue(u.stim_refs![0],s,runtime)).toEqual(bank.get(row.feedback_id));
    s.units[u.unit_label]={response:row[u.unit_label+'_response']??null,rt:row[u.unit_label+'_rt']??null};
   }
   for(const f of t.finalizers)f(s,runtime,{setTrialState:(k,v)=>{state[k]=v},getUnitState:(u,k)=>s.units[u]?.[k]});
   for(const k of Object.keys(fixtures.cases[0].expected))expect(state[k],row.case+':'+k).toEqual(row[k]);
   if(row.case==='reading_timeout'){expect(seen).not.toContain('region_04');expect(seen).not.toContain('comprehension');}
  }
 });
});

describe('reading eligibility and provenance',()=>{
 it('keeps missing or non-finite RTs out of means even after a correct answer',()=>{
  for(const rt of [null,NaN,Infinity,-1,10.1]){
   const row=scoreTrial(items.p01_ambiguous,[.3,.3,.3,rt,.3,.3,.3],true,'f',.2,.1);
   expect(row).toMatchObject({analysis_eligible:false,reading_region_count:6,critical_rt_s:null,comprehension_correct:1});
   expect(summarize([{kind:'ambiguous',...row}]).ambiguous).toMatchObject({n:0,critical_rt_s:null});
  }
  for(const n of [2,6,8])expect(scoreTrial(items.p01_ambiguous,Array(n).fill(.2),true,'f',.2,.1).analysis_eligible).toBe(false);
  expect(scoreTrial(items.p01_ambiguous,Array(7).fill(.1),true,'f',.2,.1).analysis_eligible).toBe(true);
  expect(scoreTrial(items.p01_ambiguous,Array(7).fill(.3),true,'f',.2,.1,.25).analysis_eligible).toBe(false);
 });
 it('exports actual seeds for practice and both reading blocks without merging demo and human',()=>{
  for(const demo of [false,true]){
   const s=TaskSettings.from_dict(cfg.task_config);s.triggers=cfg.trigger_config;
   s.add_subinfo({subject_id:999,...(demo?{preview_mode:'demo'}:{})});
   const rows=buildTrials(s,bank).filter(t=>!t.exclude_from_reduced).map(t=>t.trial_state);
   expect(s.block_seed).toEqual([132030,132031]);
   expect(rows).toHaveLength(38);
   rows.forEach((row,i)=>expect(row).toMatchObject({subject_id:999,run_mode:demo?'demo':'human',synthetic_fixture:demo,
     schedule_seed:i<2?131031:i<20?132030:132031}));
   s.practice_ids=['practice1','practice1'];
   expect(()=>buildTrials(s,bank)).toThrow(/practice/);
  }
 });
});
