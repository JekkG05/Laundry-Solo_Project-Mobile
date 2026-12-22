import {useCallback,useEffect,useRef,useState} from 'react';
import {useFocusEffect} from 'expo-router';
import {message} from '../utils';
import {useApp} from '../context';
export function useLoad<T>(loader:(signal:AbortSignal)=>Promise<T>){
 const {active}=useApp();const [data,setData]=useState<T|null>(null),[busy,setBusy]=useState(true),[error,setError]=useState('');
 const controller=useRef<AbortController|null>(null);
 const reload=useCallback(async()=>{controller.current?.abort();const c=new AbortController();controller.current=c;setBusy(true);setError('');try{const d=await loader(c.signal);if(!c.signal.aborted)setData(d);}catch(e){if(!c.signal.aborted)setError(message(e));}finally{if(!c.signal.aborted)setBusy(false);}},[loader]);
 useFocusEffect(useCallback(()=>{if(active)void reload();return()=>controller.current?.abort();},[active,reload]));
 useEffect(()=>()=>controller.current?.abort(),[]);
 return {data,busy,error,reload};
}
