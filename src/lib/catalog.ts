import * as SQLite from 'expo-sqlite';
import type {LaundryService} from '../types';
import {request,ApiError} from './api';
let database:ReturnType<typeof SQLite.openDatabaseAsync>|undefined;
async function db(){const d=await(database??=SQLite.openDatabaseAsync('laundry-public.db'));await d.execAsync('CREATE TABLE IF NOT EXISTS catalog (id INTEGER PRIMARY KEY, json TEXT NOT NULL, updated TEXT NOT NULL)');return d;}
export async function fetchServices(signal?:AbortSignal){try{const data=await request<LaundryService[]>('laundry_services?active=eq.true&order=price', 'GET',undefined,signal);if(!Array.isArray(data))throw new Error('Respons tidak valid');try{await(await db()).runAsync('INSERT OR REPLACE INTO catalog VALUES (1,?,?)',JSON.stringify(data),new Date().toISOString());}catch{}return {data,cached:false};}catch(e){if(signal?.aborted||(e instanceof ApiError&&e.status<500))throw e;const row=await(await db()).getFirstAsync<{json:string}>('SELECT json FROM catalog WHERE id=1').catch(()=>null);if(!row)throw e;return {data:JSON.parse(row.json) as LaundryService[],cached:true};}}
