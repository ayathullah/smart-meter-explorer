export type IssueCode='invalid_row'|'invalid_value'|'invalid_timestamp'|'ambiguous_dst'|'nonexistent_dst'|'duplicate_in_file'|'conflict'|'missing_interval';
export interface SourceRow {id:string;importId:string;line:number;deviceId:string;timestamp:string;rawValue:string;rawColumns:string[];kwh:number|null;endUtc:string|null;issue:IssueCode|null}
export interface ImportRecord {id:string;name:string;importedAt:string;rawCsv:string;rowCount:number}
export interface Reading {deviceId:string;endUtc:string;kwh:number;sources:string[]}
export interface Conflict {deviceId:string;endUtc:string;values:number[];sources:string[]}
export interface Gap {deviceId:string;afterUtc:string;beforeUtc:string;missing:number}
export interface Reconciliation {readings:Reading[];conflicts:Conflict[];gaps:Gap[];quarantined:SourceRow[];duplicateCount:number}
export interface Filter {startUtc?:string;endUtc?:string;days?:number[];startMinute?:number;endMinute?:number;peakOnly?:boolean;offPeakOnly?:boolean}
export interface Challenge {id:string;name:string;startUtc:string;endUtc:string;peakStartMinute:number;peakEndMinute:number;target:number;weekdays:number[]}
export interface CumulativePoint {cutoffUtc:string;weekdayKwh:number;peakKwh:number;offPeakKwh:number;percentage:number|null}
