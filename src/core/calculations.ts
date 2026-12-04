import {dayOfInterval,isPeak,localDateOfInterval,londonParts} from './time';
import type {Reading,Filter,Challenge,CumulativePoint} from './types';
export function filtered(readings:Reading[],f:Filter):Reading[]{return readings.filter(r=>{
 const t=Date.parse(r.endUtc);if(f.startUtc&&t<=Date.parse(f.startUtc))return false;if(f.endUtc&&t>Date.parse(f.endUtc))return false;
 const d=dayOfInterval(r.endUtc);if(f.days&&!f.days.includes(d))return false;
 const p=londonParts(new Date(t-1800000).toISOString());const minute=p.hour*60+p.minute;
 if(f.startMinute!==undefined&&f.endMinute!==undefined){const match=f.startMinute===f.endMinute?true:f.startMinute<f.endMinute?minute>=f.startMinute&&minute<f.endMinute:minute>=f.startMinute||minute<f.endMinute;if(!match)return false;}
 if(f.peakOnly&&!isPeak(r.endUtc))return false;if(f.offPeakOnly&&isPeak(r.endUtc))return false;return true;
 });}
export function total(readings:Reading[]){return readings.reduce((s,r)=>s+r.kwh,0);}
export function dailyTotals(readings:Reading[]){const map=new Map<string,number>();for(const r of readings){const d=localDateOfInterval(r.endUtc);map.set(d,(map.get(d)||0)+r.kwh);}return [...map].sort(([a],[b])=>a.localeCompare(b)).map(([date,kwh])=>({date,kwh}));}
export function cumulative(readings:Reading[],challenge:Challenge,cutoffUtc=challenge.endUtc):CumulativePoint[]{
 const start=Date.parse(challenge.startUtc),end=Math.min(Date.parse(challenge.endUtc),Date.parse(cutoffUtc));let weekdayKwh=0,peakKwh=0;
 return readings.filter(r=>{const t=Date.parse(r.endUtc);return t>start&&t<=end&&challenge.weekdays.includes(dayOfInterval(r.endUtc));}).sort((a,b)=>a.endUtc.localeCompare(b.endUtc)).map(r=>{
 weekdayKwh+=r.kwh;if(isPeak(r.endUtc,challenge.peakStartMinute,challenge.peakEndMinute))peakKwh+=r.kwh;
 return {cutoffUtc:r.endUtc,weekdayKwh,peakKwh,offPeakKwh:weekdayKwh-peakKwh,percentage:weekdayKwh===0?null:peakKwh/weekdayKwh*100};
 });
}
export function challengeAt(readings:Reading[],challenge:Challenge,cutoffUtc=challenge.endUtc){const points=cumulative(readings,challenge,cutoffUtc);return points.at(-1)||{cutoffUtc,weekdayKwh:0,peakKwh:0,offPeakKwh:0,percentage:null};}
