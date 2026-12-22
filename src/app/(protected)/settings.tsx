import { useState } from 'react';
import { Switch, View, Linking, Text } from 'react-native';
import { router } from 'expo-router';
import * as LocalAuthentication from 'expo-local-authentication';
import { useApp } from '../../context';
import { Screen, Txt, Btn, Card, State, useColors } from '../../components/ui';
import { message } from '../../utils';
import { clearNotifications, permission, canRegisterPush, registerPush } from '../../native/notifications';

export default function Settings() {
  const a = useApp(), c = useColors();
  const [err,E]=useState(''), [info,I]=useState(''), [busy,B]=useState(false);
  const uid=a.session?.user.id;
  async function changeNotifications(v:boolean) {
    if (!uid || busy) return;
    B(true); E(''); I('');
    try {
      if (v) {
        await permission();
        await a.updatePrefs({notifications:true});
        if (process.env.EXPO_PUBLIC_REMOTE_PUSH_ENABLED==='true' && canRegisterPush()) {
          try { await registerPush(uid); I('Notifikasi perangkat diaktifkan.'); }
          catch { I('Pengingat lokal aktif. Pemberitahuan jarak jauh belum terhubung.'); }
        } else I('Pengingat perangkat diaktifkan.');
      } else {
        await a.updatePrefs({notifications:false});
        try { await clearNotifications(uid); I('Pengingat perangkat dinonaktifkan.'); }
        catch { E('Preferensi sudah disimpan, tetapi sebagian notifikasi belum dapat dibersihkan.'); }
      }
    } catch(e) { E(message(e)); }
    finally { B(false); }
  }
  async function biometric(v:boolean) {
    E(''); I('');
    try {
      if(v) {
        if(!await LocalAuthentication.hasHardwareAsync() || !await LocalAuthentication.isEnrolledAsync())
          throw Error('Aktifkan sidik jari atau biometrik pada pengaturan HP dahulu.');
        const r=await LocalAuthentication.authenticateAsync({promptMessage:'Aktifkan kunci Laundry Solo'});
        if(!r.success) return;
      }
      await a.updatePrefs({biometric:v});
    } catch(e) { E(message(e)); }
  }
  return <Screen>
    <Txt kind="h1">Pengaturan</Txt>
    <Card><Txt kind="h2">Tampilan</Txt>
      {(['system','light','dark'] as const).map(t=><Btn key={t} title={{system:'Ikuti perangkat',light:'Terang',dark:'Gelap'}[t]} secondary={a.prefs.theme!==t} onPress={()=>void a.updatePrefs({theme:t}).catch(e=>E(message(e)))}/>)}
    </Card>
    <Card><Txt kind="h2">Preferensi perangkat</Txt>
      {([
        {label:'Getaran',value:a.prefs.haptics,change:(v:boolean)=>a.updatePrefs({haptics:v})},
        {label:'Pengingat dan notifikasi HP',value:a.prefs.notifications,change:changeNotifications},
        {label:'Kunci biometrik',value:a.prefs.biometric,change:biometric}
      ]).map(x=><View key={x.label} style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',minHeight:48,gap:10}}>
        <View style={{flex:1}}><Txt>{x.label}</Txt></View><Switch accessibilityLabel={x.label} disabled={busy} value={x.value} onValueChange={v=>void x.change(v).catch(e=>E(message(e)))}/>
      </View>)}
      <Txt kind="muted">Riwayat status cucian tetap tersedia di dalam aplikasi.</Txt>
      <Btn title="Izin notifikasi di HP" secondary onPress={()=>void Linking.openSettings().catch(e=>E(message(e)))}/>
      {process.env.EXPO_PUBLIC_REMOTE_PUSH_ENABLED==='true' && canRegisterPush() && a.prefs.notifications && <Btn title="Hubungkan notifikasi HP" secondary disabled={busy} onPress={()=>void changeNotifications(true)}/>}
    </Card>
    {__DEV__ && process.env.EXPO_PUBLIC_DEMO_TOOLS==='true' && <Btn title="Alat demonstrasi praktikum" secondary onPress={()=>router.push('/device-diagnostics')}/>}
    {!!info && <Text accessibilityRole="alert" style={{color:c.primary}}>{info}</Text>}<State error={err}/>
  </Screen>;
}
