import {describe,it,expect} from 'vitest';import {parseDccEnd,isPeak,dayOfInterval} from '../src/core/time';import {parseDccCsv} from '../src/core/importer';import {reconcile} from '../src/core/reconcile';import {dailyTotals,filtered,cumulative,total} from '../src/core/calculations';import type{Challenge}from '../src/core/types';
const csv=(rows:string[])=>'Device Id,Timestamp,Value,\n'+rows.map(r=>'M,'+r+',').join('\n');
const parse=(rows:string[],id='a')=>parseDccCsv(csv(rows),'fixture.csv',id).rows;
const challenge:Challenge={id:'x',name:'Test',startUtc:'2026-11-23T00:00:00Z',endUtc:'2026-11-30T00:00:00Z',peakStartMinute:960,peakEndMinute:1140,target:9,weekdays:[1,2,3,4,5]};
describe('DCC timestamp and calendar rules',()=>{
 it('interprets end timestamps, including winter peak boundaries',()=>{expect(isPeak('2026-11-23T16:00:00Z')).toBe(false);expect(isPeak('2026-11-23T16:30:00Z')).toBe(true);expect(isPeak('2026-11-23T19:00:00Z')).toBe(true);expect(isPeak('2026-11-23T19:30:00Z')).toBe(false);});
 it('resolves GMT and BST',()=>{expect(parseDccEnd('2026-12-02 16:30').utc).toBe('2026-12-02T16:30:00.000Z');expect(parseDccEnd('2026-09-04 16:30').utc).toBe('2026-09-04T15:30:00.000Z');});
 it('quarantines ambiguous autumn hour and nonexistent spring hour',()=>{expect(parseDccEnd('2026-10-25 01:30').error).toBe('ambiguous_dst');expect(parseDccEnd('2026-03-29 01:30').error).toBe('nonexistent_dst');});
 it('uses interval start for local day and weekday',()=>{expect(dayOfInterval('2026-11-23T00:00:00Z')).toBe(0);});
});
describe('import and reconciliation',()=>{
 it('reads real header layout and preserves source row',()=>{const r=parse(['2026-11-23 16:30,0.250'])[0];expect(r.rawColumns).toEqual(['M','2026-11-23 16:30','0.250','']);expect(r.kwh).toBe(.25);});
 it('accepts zero, decimals, rejects blank and negatives',()=>{const rows=parse(['2026-11-23 16:30,0','2026-11-23 17:00,1.25','2026-11-23 17:30,','2026-11-23 18:00,-1']);expect(rows.map(r=>r.issue)).toEqual([null,null,'invalid_value','invalid_value']);});
 it('deduplicates overlap without double-counting',()=>{const a=parse(['2026-11-23 16:30,0.25'],'a');const b=parse(['2026-11-23 16:30,0.25'],'b');const r=reconcile([...a,...b]);expect(total(r.readings)).toBe(.25);expect(r.duplicateCount).toBe(1);});
 it('preserves conflicts and excludes unresolved interval',()=>{const r=reconcile([...parse(['2026-11-23 16:30,0.25'],'a'),...parse(['2026-11-23 16:30,0.5'],'b')]);expect(r.conflicts).toHaveLength(1);expect(r.readings).toHaveLength(0);});
 it('detects gaps without substituting zero',()=>{const r=reconcile(parse(['2026-11-23 16:30,0.25','2026-11-23 18:00,0.5']));expect(r.gaps[0].missing).toBe(2);expect(total(r.readings)).toBe(.75);});
 it('reports incomplete days as observed totals only',()=>{const r=reconcile(parse(['2026-11-23 16:30,0.25']));expect(dailyTotals(r.readings)).toEqual([{date:'2026-11-23',kwh:.25}]);});
});
describe('weekday cumulative challenge',()=>{
 const readings=reconcile(parse(['2026-11-23 16:00,2','2026-11-23 16:30,1','2026-11-23 17:00,1','2026-11-28 16:30,20'])).readings;
 it('excludes weekends from numerator and denominator',()=>{const p=cumulative(readings,challenge).at(-1)!;expect(p.weekdayKwh).toBe(4);expect(p.peakKwh).toBe(2);expect(p.percentage).toBe(50);});
 it('uses inclusive interval-end cut-off, exclusive start',()=>{expect(cumulative(readings,challenge,'2026-11-23T16:00:00Z')).toHaveLength(1);expect(cumulative(readings,challenge,'2026-11-23T16:30:00Z')).toHaveLength(2);});
 it('filters individual weekdays and peak periods',()=>{expect(filtered(readings,{days:[1],peakOnly:true})).toHaveLength(2);});
 it('handles zero consumption without divide by zero',()=>{const r=reconcile(parse(['2026-11-23 16:30,0'])).readings;expect(cumulative(r,challenge)[0].percentage).toBeNull();});
});
import {dailyChallenge,matchingCutoffs} from '../src/core/edf';
describe('EDF Weekend Saver Stage 5',()=>{
 const readings=reconcile(parse(['2026-11-23 16:00,2','2026-11-23 16:30,1','2026-11-23 17:00,1','2026-11-28 16:30,20'])).readings;
 it('computes weekday daily peak percentage without weekend contamination',()=>{const days=dailyChallenge(readings,challenge);expect(days).toHaveLength(1);expect(days[0].total).toBe(4);expect(days[0].peak).toBe(2);expect(days[0].percentage).toBe(50);});
 it('matches rounded EDF display only at cutoffs not later than observation',()=>{const points=cumulative(readings,challenge);const matches=matchingCutoffs(points,{id:'a',challengeId:'x',observedUtc:'2026-11-23T17:00:00Z',reported:50,decimals:0,notes:''});expect(matches).toHaveLength(1);expect(matches[0].point.cutoffUtc).toBe('2026-11-23T17:00:00.000Z');});
});
