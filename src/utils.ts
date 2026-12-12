import type {TaskSettings} from 'psyflow-web';
export interface Item {pair_id:string;kind:string;regions:string[];slot_chars:number[];question:string;correct_key:string;critical_region:number|null;spillover_region:number|null}
export function blockLabels(subjectId:number,blockIdx:number,pairsPerBlock:number,fillersPerBlock:number):string[] {
 if(!Number.isInteger(subjectId)||subjectId<101||subjectId>999)throw new Error('subject_id must be a three-digit integer from101 to999');
 const pairs=Array.from({length:pairsPerBlock},(_,j)=>{const i=blockIdx*pairsPerBlock+j+1;return `p${String(i).padStart(2,'0')}_${(i+subjectId)%2===0?'ambiguous':'early_cued'}`;});
 return [...pairs,...Array.from({length:fillersPerBlock},(_,j)=>`f${String(blockIdx*fillersPerBlock+j+1).padStart(2,'0')}`)];
}
export function windowSpecs(item:Item,settings:TaskSettings):{text:string;pos:[number,number]}[][] {
 let left=Number(settings.region_left_px);
 const anchors=item.slot_chars.map(n=>{const width=n*Number(settings.region_char_px),center=left+width/2;left+=width+Number(settings.region_gap_px);return center;});
 return Array.from({length:item.regions.length+1},(_,screen)=>item.regions.map((word,j)=>({text:j===screen-1?word:String(settings.mask_char).repeat(word.length),pos:[anchors[j],0]})));
}
export function scoreTrial(item:Item,readingRts:(number|null)[],completed:boolean,response:string|null,questionRt:number|null,minRt:number,deadline=10) {
 readingRts=readingRts.map(rt=>typeof rt==='number'&&Number.isFinite(rt)&&rt>=0&&rt<=deadline?rt:null);
 const usable=readingRts.length===item.regions.length&&!readingRts.includes(null);
 const correct=completed&&response===item.correct_key,fast=readingRts.some(rt=>rt!==null&&rt<minRt),experimental=['ambiguous','early_cued'].includes(item.kind);
 return {reading_completed:completed,reading_timeout:!completed,reading_fast_flag:fast,reading_region_count:readingRts.filter(rt=>rt!==null).length,
 comprehension_presented:completed,comprehension_response:response,comprehension_rt_s:questionRt,comprehension_missing:completed&&response===null,comprehension_correct:Number(correct),
 critical_rt_s:item.critical_region?readingRts[item.critical_region-1]??null:null,spillover_rt_s:item.spillover_region?readingRts[item.spillover_region-1]??null:null,
 analysis_eligible:experimental&&completed&&correct&&usable&&!fast,feedback_id:!completed?'reading_timeout':response===null?'missing':correct?'correct':'incorrect'};
}
export function summarize(rows:Record<string,unknown>[]) {
 const main=rows.filter(r=>r.kind!=='practice');
 const result:Record<string,unknown>={n_trials:main.length,comprehension_accuracy:main.length?main.reduce((n,r)=>n+Number(r.comprehension_correct),0)/main.length:null,measurement:'software keypress reading time; not eye movements',material_pretested:false};
 const means:Record<string,Record<string,number|null>>={};
 for(const kind of ['ambiguous','early_cued']) {
  const subset=main.filter(r=>r.kind===kind&&r.analysis_eligible);
  means[kind]={n:subset.length};
  for(const key of ['critical_rt_s','spillover_rt_s'])means[kind][key]=subset.length?subset.reduce((n,r)=>n+Number(r[key]),0)/subset.length:null;
  result[kind]=means[kind];
 }
 for(const key of ['critical_rt_s','spillover_rt_s']){const a=means.ambiguous[key],u=means.early_cued[key];result['ambiguous_minus_early_cued_'+key]=a!==null&&u!==null?a-u:null;}
 return result;
}
