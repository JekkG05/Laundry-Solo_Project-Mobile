import { useEffect, useState, useRef } from 'react';
import { Stack, Redirect } from 'expo-router';
import * as LocalAuthentication from 'expo-local-authentication';
import { Alert } from 'react-native';
import { useApp } from '../../context';
import { Screen, Txt, Btn, State, useColors } from '../../components/ui';
import { logoutDevice } from '../../native/logout';
import { message } from '../../utils';

export default function Protected() {
  const a=useApp(), c=useColors();
  const [locked,L]=useState(true), [busy,B]=useState(false), [err,E]=useState('');
  const authenticating=useRef(false);
  useEffect(()=>{ if(!a.active && a.prefs.biometric && !authenticating.current) L(true); },[a.active,a.prefs.biometric]);
  useEffect(()=>{ L(true); },[a.session?.user.id]);
  if(!a.ready)return <Screen><State busy/></Screen>;
  if(!a.session)return <Redirect href="/login"/>;
  async function unlock(){
    if(authenticating.current)return;
    authenticating.current=true; B(true); E('');
    try {
      const r=await LocalAuthentication.authenticateAsync({promptMessage:'Buka Laundry Solo',disableDeviceFallback:true});
      if(r.success)L(false);
      else E('Verifikasi belum berhasil. Coba lagi.');
    }catch(e){E(message(e));}
    finally{authenticating.current=false; B(false);}
  }
  async function logout(){
    if(busy||!a.session)return;
    B(true);E('');
    try{
      const result=await logoutDevice(a.session.user.id);
      if(!result.cleanupOk||!result.serverRevocationOk)Alert.alert('Sudah keluar','Sebagian pembersihan notifikasi atau pencabutan sesi server belum dapat dikonfirmasi.');
    }catch(e){E(message(e));}finally{B(false);}
  }
  if(a.prefs.biometric&&locked)return <Screen><Txt kind="h1">Aplikasi terkunci</Txt><Txt>Verifikasi identitas untuk melanjutkan.</Txt><Btn title="Buka dengan biometrik" disabled={busy} onPress={()=>void unlock()}/><Btn secondary title="Keluar dari akun" disabled={busy} onPress={()=>void logout()}/><State error={err}/></Screen>;
  return <Stack screenOptions={{headerTintColor:c.ink,headerStyle:{backgroundColor:c.surface},headerShadowVisible:false}}>
    <Stack.Screen name="(tabs)" options={{headerShown:false}}/>
    <Stack.Screen name="services/index" options={{title:'Pilih layanan'}}/>
    <Stack.Screen name="services/[id]" options={{title:'Detail layanan'}}/>
    <Stack.Screen name="order/create" options={{title:'Pesan laundry'}}/>
    <Stack.Screen name="order/[id]" options={{title:'Detail pesanan'}}/>
    <Stack.Screen name="camera" options={{title:'Foto cucian',presentation:'modal'}}/>
    <Stack.Screen name="checklist" options={{title:'Checklist cucian'}}/>
    <Stack.Screen name="notifications" options={{title:'Notifikasi'}}/>
    <Stack.Screen name="settings" options={{title:'Pengaturan'}}/>
    <Stack.Screen name="admin" options={{title:'Admin Laundry'}}/>
    <Stack.Screen name="device-diagnostics" options={{title:'Alat demonstrasi'}}/>
    <Stack.Screen name="addresses" options={{title:'Alamat tersimpan'}}/>
    <Stack.Screen name="pickup-location" options={{title:'Alamat penjemputan'}}/>
  </Stack>;
}
