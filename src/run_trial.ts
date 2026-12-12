import {set_trial_context,type TrialBuilder,type TaskSettings,type StimBank,type StimRef,type StimSpec,type TrialSnapshot,type Resolvable} from 'psyflow-web';
import {scoreTrial,windowSpecs,type Item} from './utils';
export function run_trial(trial:TrialBuilder,condition:string,{settings,stimBank}:{settings:TaskSettings;stimBank:StimBank}):TrialBuilder {
 const item=(settings.items as Record<string,Item>)[condition],triggers=settings.triggers as Record<string,number>,space=String(settings.continue_key);
 const demo=settings.preview_mode==='demo';
 Object.entries({subject_id:Number(settings.subject_id),run_mode:demo?'demo':'human',item_id:condition,pair_id:item.pair_id,kind:item.kind,list_id:Number(settings.subject_id)%2,material_version:settings.material_version,material_pretested:false,sentence:item.regions.join(''),critical_region:item.critical_region,spillover_region:item.spillover_region,synthetic_fixture:demo||Boolean(settings.synthetic_fixture)}).forEach(([k,v])=>trial.setTrialState(k,v));
 const screens=windowSpecs(item,settings).map(screen=>screen.map(spec=>stimBank.rebuild('region',spec)));
 const unit=(phase:string,stimuli:Resolvable<StimRef|StimSpec|null>[],keys:string[]=[],duration:number|null=null,regionIndex:number|null=null)=>{
  const u=trial.unit(phase).addStim(...stimuli);set_trial_context(u,{trial_id:trial.trial_id,phase,deadline_s:duration,valid_keys:keys,block_id:trial.block_id,condition_id:condition,stim_id:`${condition}:${phase}`,task_factors:{kind:item.kind,pair_id:item.pair_id,region_index:regionIndex}});return u;
 };
 const completed=(s:TrialSnapshot)=>s.units.region_07?.response===space;
 const score=(s:TrialSnapshot)=>scoreTrial(item,item.regions.map((_,i)=>{const u=s.units[`region_${String(i+1).padStart(2,'0')}`];return u?.response===space&&typeof u.rt==='number'?u.rt:null;}),completed(s),typeof s.units.comprehension?.response==='string'?s.units.comprehension.response:null,typeof s.units.comprehension?.rt==='number'?s.units.comprehension.rt:null,Number(settings.min_reading_rt_s),Number(settings.reading_duration));
 unit('ready',[...screens[0],stimBank.get('ready_hint')],[space]).waitAndContinue({keys:[space]}).to_dict();
 item.regions.forEach((word,i)=>{
  const phase=`region_${String(i+1).padStart(2,'0')}`;
  unit(phase,screens[i+1],[space],Number(settings.reading_duration),i+1)
   .when(s=>i===0||s.units[`region_${String(i).padStart(2,'0')}`]?.response===space)
   .captureResponse({keys:[space],duration:Number(settings.reading_duration),terminate_on_response:true,onset_trigger:triggers.region_onset,response_trigger:triggers.region_response,timeout_trigger:triggers.region_timeout})
   .set_state({region_index:i+1,region_text:word,character_count:word.length}).to_dict();
 });
 const keys=settings.answer_keys as string[];
 unit('comprehension',[stimBank.get_and_format('question',{question:item.question})],keys,Number(settings.comprehension_duration)).when(completed)
  .captureResponse({keys,duration:Number(settings.comprehension_duration),terminate_on_response:true,onset_trigger:triggers.comprehension_onset,response_trigger:{[String(settings.yes_key)]:triggers.comprehension_yes,[String(settings.no_key)]:triggers.comprehension_no},timeout_trigger:triggers.comprehension_timeout}).to_dict();
 unit('feedback',[s=>stimBank.get(score(s).feedback_id)],[],Number(settings.feedback_duration)).show({duration:Number(settings.feedback_duration),onset_trigger:triggers.feedback_onset}).to_dict();
 unit('iti',[stimBank.get('blank')],[],Number(settings.iti_duration)).show({duration:Number(settings.iti_duration),onset_trigger:triggers.iti_onset}).to_dict();
 trial.finalize((s,_runtime,helpers)=>Object.entries(score(s)).forEach(([k,v])=>helpers.setTrialState(k,v)));
 return trial;
}
