/** DCC timestamps denote the END of the preceding 30-minute consumption interval.
 * Source strings have no offset. Reject ambiguous and nonexistent Europe/London wall times.
 */
const fmt=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23',weekday:'short'});
export function londonParts(utc:string|number){const p=Object.fromEntries(fmt.formatToParts(new Date(utc)).filter(x=>x.type!=='literal').map(x=>[x.type,x.value]));return {date:`${p.year}-${p.month}-${p.day}`,hour:Number(p.hour),minute:Number(p.minute),day:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(p.weekday)};}
export function parseDccEnd(wall:string):{utc:string|null;error:null|'invalid_timestamp'|'ambiguous_dst'|'nonexistent_dst'}{
 const m=/^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2})$/.exec(wall.trim());if(!m)return {utc:null,error:'invalid_timestamp'};
 const [y,mo,d,h,mi]=m.slice(1).map(Number);const naive=Date.UTC(y,mo-1,d,h,mi);const check=new Date(naive);if(check.getUTCFullYear()!==y||check.getUTCMonth()!==mo-1||check.getUTCDate()!==d||h>23||mi>59||mi%30!==0)return {utc:null,error:'invalid_timestamp'};
 const candidates=[0,60].map(offset=>naive-offset*60000).filter(t=>{const p=londonParts(t);return p.date===`${m[1]}-${m[2]}-${m[3]}`&&p.hour===h&&p.minute===mi;});
 if(candidates.length===0)return {utc:null,error:'nonexistent_dst'};if(candidates.length>1)return {utc:null,error:'ambiguous_dst'};return {utc:new Date(candidates[0]).toISOString(),error:null};
}
export function intervalStart(endUtc:string){return new Date(Date.parse(endUtc)-1800000).toISOString();}
export function isPeak(endUtc:string,start=960,end=1140){const p=londonParts(intervalStart(endUtc));const minute=p.hour*60+p.minute;return start<=end?minute>=start&&minute<end:minute>=start||minute<end;}
export function dayOfInterval(endUtc:string){return londonParts(intervalStart(endUtc)).day;}
export function localDateOfInterval(endUtc:string){return londonParts(intervalStart(endUtc)).date;}
