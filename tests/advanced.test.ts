import {describe,it,expect} from 'vitest';import {aggregate,anomalies,baseline,compare,cutReadings,distribution} from '../src/core/advanced';import {csv,readingsCsv} from '../src/core/export';import type {Reading} from '../src/core/types';
const mk=(endUtc:string,kwh:number):Reading=>({deviceId:'test',endUtc,kwh,sources:['fixture']});
const readings=[mk('2026-11-23T16:00:00Z',2),mk('2026-11-23T16:30:00Z',1),mk('2026-11-23T17:00:00Z',0),mk('2026-11-28T16:30:00Z',20)];
describe('Stage 6 advanced analysis',()=>{
 it('filters peak by interval start and weekdays',()=>{expect(cutReadings(readings,{days:[1],classification:'peak'}).map(r=>r.kwh)).toEqual([1,0]);});
 it('groups source intervals into daily sums',()=>{expect(aggregate(readings,'day')).toEqual([{period:'2026-11-23',kwh:3},{period:'2026-11-28',kwh:20}]);});
 it('compares absolute and percentage differences',()=>{expect(compare([readings[0]],[readings[1]])).toEqual({first:2,second:1,difference:1,percent:100});});
 it('returns null percentage for zero comparison denominator',()=>{expect(compare(readings,[]).percent).toBeNull();});
 it('computes histogram counts',()=>{expect(distribution(readings,1).find(b=>b.lower===0)?.count).toBe(1);});
 it('keeps missing baseline slots null',()=>{const b=baseline([readings[1]]);expect(b[32].mean).toBe(1);expect(b[31].mean).toBeNull();});
 it('does not invent spikes with zero MAD',()=>{expect(anomalies([mk('2026-11-23T16:00:00Z',1),mk('2026-11-23T16:30:00Z',1),mk('2026-11-23T17:00:00Z',20)])).toHaveLength(0);});
 it('escapes CSV text safely',()=>{expect(csv(['name'],[['a,"b"']])).toContain('"a,""b"""');expect(readingsCsv(readings)).toContain('Interval end UTC');});
});
