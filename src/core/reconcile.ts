import type {SourceRow,Reconciliation,Reading,Conflict,Gap} from './types';
/** Exact matching values are deduplicated. Any disagreement excludes the entire interval from authoritative totals. */
export function reconcile(rows:SourceRow[]):Reconciliation{
 const buckets=new Map<string,SourceRow[]>();const quarantined=rows.filter(r=>r.issue!==null||r.endUtc===null||r.kwh===null);let duplicateCount=0;
 for(const row of rows){if(row.issue||!row.endUtc||row.kwh===null)continue;const key=`${row.deviceId}|${row.endUtc}`;const list=buckets.get(key)||[];list.push(row);buckets.set(key,list);}
 const readings:Reading[]=[];const conflicts:Conflict[]=[];
 for(const list of buckets.values()){
  const values=[...new Set(list.map(r=>r.kwh!))];duplicateCount+=list.length-1;
  if(values.length>1)conflicts.push({deviceId:list[0].deviceId,endUtc:list[0].endUtc!,values,sources:list.map(r=>r.id)});
  else readings.push({deviceId:list[0].deviceId,endUtc:list[0].endUtc!,kwh:values[0],sources:list.map(r=>r.id)});
 }
 readings.sort((a,b)=>a.endUtc.localeCompare(b.endUtc));const gaps:Gap[]=[];
 // Gap detection uses all valid timestamp positions, including conflicted intervals.
 const byDevice=new Map<string,number[]>();for(const list of buckets.values()){const r=list[0];const times=byDevice.get(r.deviceId)||[];times.push(Date.parse(r.endUtc!));byDevice.set(r.deviceId,times);}
 for(const [deviceId,times] of byDevice){times.sort((a,b)=>a-b);for(let i=1;i<times.length;i++){const missing=Math.round((times[i]-times[i-1])/1800000)-1;if(missing>0)gaps.push({deviceId,afterUtc:new Date(times[i-1]).toISOString(),beforeUtc:new Date(times[i]).toISOString(),missing});}}
 return {readings,conflicts,gaps,quarantined,duplicateCount};
}
