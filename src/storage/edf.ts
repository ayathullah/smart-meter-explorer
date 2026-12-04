import type {Challenge} from '../core/types';import type {EdfObservation} from '../core/edf';
const NAME='smart-meter-explorer-edf',VERSION=1;
function db():Promise<IDBDatabase>{return new Promise((resolve,reject)=>{const r=indexedDB.open(NAME,VERSION);r.onupgradeneeded=()=>{const d=r.result;d.createObjectStore('challenges',{keyPath:'id'});d.createObjectStore('observations',{keyPath:'id'});};r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});}
async function transact<T>(store:'challenges'|'observations',mode:IDBTransactionMode,act:(s:IDBObjectStore)=>IDBRequest<T>):Promise<T>{const d=await db();try{return await new Promise((resolve,reject)=>{const tx=d.transaction(store,mode);const r=act(tx.objectStore(store));r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);tx.onerror=()=>reject(tx.error);});}finally{d.close();}}
export const getChallenges=()=>transact<Challenge[]>('challenges','readonly',s=>s.getAll());
export const putChallenge=(v:Challenge)=>transact<IDBValidKey>('challenges','readwrite',s=>s.put(v));
export const removeChallenge=(id:string)=>transact<undefined>('challenges','readwrite',s=>s.delete(id));
export const getObservations=()=>transact<EdfObservation[]>('observations','readonly',s=>s.getAll());
export const putObservation=(v:EdfObservation)=>transact<IDBValidKey>('observations','readwrite',s=>s.put(v));
export const removeObservation=(id:string)=>transact<undefined>('observations','readwrite',s=>s.delete(id));
