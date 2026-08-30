import {BlockUnit,StimBank,SubInfo,TaskSettings,TrialBuilder,mountTaskApp,next_trial_id,parsePsyflowConfig,reset_trial_counter,type CompiledTrial} from 'psyflow-web';
import {run_trial} from './src/run_trial';
import {blockLabels,summarize} from './src/utils';
export function buildTrials(settings:TaskSettings,stimBank:StimBank):CompiledTrial[] {
 reset_trial_counter();const trials:CompiledTrial[]=[];
 const wait=(id:string,blockNumber?:number)=>{const t=new TrialBuilder({trial_id:`${id}_${blockNumber??0}`,block_id:id,trial_index:-1,condition:id}).excludeFromReduced();t.unit(id).addStim(blockNumber?stimBank.get_and_format(id,{block_number:blockNumber}):stimBank.get(id)).waitAndContinue({keys:[String(settings.continue_key)]});trials.push(t.build());};
 const append=(labels:string[],blockId:string,blockIdx:number,lastBlock=false)=>labels.forEach((condition,index)=>{
  const t=new TrialBuilder({trial_id:next_trial_id(),block_id:blockId,trial_index:index,condition});t.setTrialState('block_idx',blockIdx);
  run_trial(t,condition,{settings,stimBank});
  if(lastBlock&&index===labels.length-1)t.finalize((s,r,h)=>h.setTrialState('session_summary',summarize([...r.getReducedRows(),s.trial_state])));
  trials.push(t.build());
 });
 wait('instruction');append(settings.practice_ids as string[],'practice',-1);
 for(let b=0;b<settings.total_blocks;b++){
  wait('block_notice',b+1);
  const labels=blockLabels(Number(settings.subject_id),b,Number(settings.pairs_per_block),Number(settings.fillers_per_block));
  const blockSettings=TaskSettings.from_dict({...settings,conditions:labels});
  const block=new BlockUnit({block_id:`reading_${b+1}`,block_idx:b,settings:blockSettings,n_trials:labels.length});block.seed=Number(settings.overall_seed)+Number(settings.subject_id)+b;
  block.generate_conditions({weights:null});append(block.conditions,block.block_id,b,b===settings.total_blocks-1);
 }
 wait('good_bye');return trials;
}
export async function main(root:HTMLElement):Promise<unknown> {
 const response=await fetch(new URL('./config/config.yaml',import.meta.url));if(!response.ok)throw new Error(`Config load failed: ${response.status}`);
 const parsed=parsePsyflowConfig(await response.text(),import.meta.url),settings=TaskSettings.from_dict(parsed.task_config);settings.triggers=parsed.trigger_config;
 const subInfo=new SubInfo(parsed.subform_config),stimBank=new StimBank(parsed.stim_config);
 return mountTaskApp({root,task_id:'H000131-garden-path-self-paced-reading-task',task_name:String(settings.task_name),settings,subInfo,stimBank,buildTrials:()=>buildTrials(settings,stimBank)});
}
export default main;
