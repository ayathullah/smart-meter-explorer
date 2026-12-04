import Papa from 'papaparse';
import {parseDccEnd} from './time';
import type {ImportRecord,SourceRow} from './types';
export interface ParsedImport {record:ImportRecord;rows:SourceRow[];fatalErrors:string[]}
export function parseDccCsv(rawCsv:string,name:string,id:string):ParsedImport {
 const record:ImportRecord={id,name,importedAt:new Date().toISOString(),rawCsv,rowCount:0};
 const parsed=Papa.parse<string[]>(rawCsv,{skipEmptyLines:'greedy'});const table=parsed.data;
 const header=(table[0]||[]).map(s=>s.trim().replace(/^\uFEFF/,''));
 const columns=['Device Id','Timestamp','Value'];const fatalErrors=columns.filter(c=>!header.includes(c)).map(c=>`Missing required column: ${c}`);
 if(fatalErrors.length)return {record,rows:[],fatalErrors};
 const idx=columns.map(c=>header.indexOf(c));const rows:SourceRow[]=[];
 for(let i=1;i<table.length;i++){
  const cells=table[i];const deviceId=(cells[idx[0]]||'').trim();const timestamp=(cells[idx[1]]||'').trim();const rawValue=(cells[idx[2]]||'').trim();const number=Number(rawValue);
  const validValue=rawValue!==''&&Number.isFinite(number)&&number>=0;
  const time=parseDccEnd(timestamp);let issue:SourceRow['issue']=!deviceId?'invalid_row':!validValue?'invalid_value':time.error;
  rows.push({id:`${id}:${i+1}`,importId:id,line:i+1,deviceId,timestamp,rawValue,rawColumns:[...cells],kwh:validValue?number:null,endUtc:time.utc,issue});
 }
 record.rowCount=rows.length;return {record,rows,fatalErrors};
}
