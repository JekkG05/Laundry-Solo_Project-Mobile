import {createContext,useContext,useEffect,useState,useCallback,type ReactNode} from 'react';
import {AppState,useColorScheme} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type {Session} from '@supabase/supabase-js';
import {authLifecycle,configured,supabase} from './lib/supabase';
import type {Profile,Attachment} from './types';
type Prefs={theme:'system'|'light'|'dark';haptics:boolean;notifications:boolean;biometric:boolean};
type Draft={photo?:Attachment;document?:Attachment;location?:{latitude?:number;longitude?:number;address:string}};
type Ctx={session:Session|null;ready:boolean;profile:Profile|null;refreshProfile:()=>Promise<void>;prefs:Prefs;updatePrefs:(p:Partial<Prefs>)=>Promise<void>;dark:boolean;onboarded:boolean;finishOnboarding:()=>Promise<void>;draft:Draft;setDraft:React.Dispatch<React.SetStateAction<Draft>>;active:boolean};
const Context=createContext<Ctx|null>(null);
const defaults:Prefs={theme:'system',haptics:true,notifications:true,biometric:false};
export function Provider({children}:{children:ReactNode}){
 const [session,setSession]=useState<Session|null>(null),[ready,setReady]=useState(false),[profile,setProfile]=useState<Profile|null>(null),[prefs,setPrefs]=useState(defaults),[onboarded,setOnboarded]=useState(false),[draft,setDraft]=useState<Draft>({}),[active,setActive]=useState(AppState.currentState == null || AppState.currentState==='active');
 const scheme=useColorScheme();
 useEffect(()=>{let alive=true;const app=AppState.addEventListener('change',s=>setActive(s==='active'));
 const auth=configured?authLifecycle():null;
 const sub=configured?supabase.auth.onAuthStateChange((_event,s)=>{if(alive){setSession(s);if(!s||_event==='SIGNED_IN'){setProfile(p=>p?.id===s?.user.id?p:null);if(!s)setDraft({});}}}).data.subscription:null;
 Promise.allSettled([configured?supabase.auth.getSession().then(r=>{if(alive)setSession(r.data.session)}):Promise.resolve(),AsyncStorage.getItem('prefs').then(v=>{if(v&&alive)setPrefs({...defaults,...JSON.parse(v)})}),AsyncStorage.getItem('onboarded').then(v=>{if(alive)setOnboarded(v==='yes')})]).finally(()=>{if(alive)setReady(true)});
 return()=>{alive=false;app.remove();auth?.remove();sub?.unsubscribe();};},[]);
 const uid=session?.user.id;
 const refreshProfile=useCallback(async()=>{if(!uid)return;const {data,error}=await supabase.from('profiles').select('*').eq('id',uid).single();if(error)throw error;setProfile(data as Profile);},[uid]);
 useEffect(()=>{let alive=true;if(uid)supabase.from('profiles').select('*').eq('id',uid).single().then(({data})=>{if(alive&&data)setProfile(data as Profile)});return()=>{alive=false};},[uid,active]);
 async function updatePrefs(p:Partial<Prefs>){const next={...prefs,...p};await AsyncStorage.setItem('prefs',JSON.stringify(next));setPrefs(next);}
 async function finishOnboarding(){await AsyncStorage.setItem('onboarded','yes');setOnboarded(true);}
 return <Context.Provider value={{session,ready,profile,refreshProfile,prefs,updatePrefs,dark:prefs.theme==='dark'||(prefs.theme==='system'&&scheme==='dark'),onboarded,finishOnboarding,draft,setDraft,active}}>{children}</Context.Provider>;
}
export function useApp(){const c=useContext(Context);if(!c)throw new Error('Provider missing');return c;}
