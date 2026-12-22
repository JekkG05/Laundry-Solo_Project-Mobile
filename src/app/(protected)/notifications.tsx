import { useCallback, useState, useRef } from 'react';
import { View, Text, Linking } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Notifications from 'expo-notifications';
import { Screen, Txt, Btn, Card, State, useColors, SectionTitle } from '../../components/ui';
import { useApp } from '../../context';
import { request } from '../../lib/api';
import { useLoad } from '../../hooks/useLoad';
import { listReminders, scheduleReminder } from '../../native/notifications';
import { message } from '../../utils';

interface Notice {
  id: string; order_id: string | null; title: string; body: string;
  is_read: boolean; created_at: string;
}

export default function NoticeScreen() {
  const a = useApp(), c = useColors();
  const uid = a.session?.user.id;
  const load = useCallback((s: AbortSignal) => uid
    ? request<Notice[]>('notifications?user_id=eq.' + encodeURIComponent(uid) + '&order=created_at.desc', 'GET', undefined, s)
    : Promise.resolve([]), [uid]);
  const { data, busy, error, reload } = useLoad(load);
  const [err, E] = useState(''), [info, I] = useState(''), [working, W] = useState(false);
  const [scheduled, S] = useState<Notifications.NotificationRequest[]>([]);
  const lock = useRef(false);

  const refreshReminders = useCallback(async () => {
    if (uid) S(await listReminders(uid));
  }, [uid]);
  useFocusEffect(useCallback(() => {
    if (!a.active || !uid) return;
    void refreshReminders().catch(e => E(message(e)));
    const timer = setInterval(() => {
      if (!lock.current) void reload();
      void refreshReminders().catch(() => {});
    }, 20000);
    return () => clearInterval(timer);
  }, [a.active, uid, refreshReminders, reload]));

  async function action(fn: () => Promise<unknown>, success?: string) {
    if (lock.current) return;
    lock.current = true; W(true); E(''); I('');
    try { await fn(); if (success) I(success); }
    catch (e) { E(message(e)); }
    finally { lock.current = false; W(false); }
  }
  async function mark(n: Notice) {
    if (!uid || n.is_read) return;
    await request('notifications?id=eq.' + n.id + '&user_id=eq.' + uid, 'PATCH', { is_read: true });
    await reload();
  }
  const unread = data?.filter(n => !n.is_read).length ?? 0;

  return <Screen>
    <View style={{backgroundColor:'#12546B', borderRadius:18, padding:18, gap:7}}>
      <Ionicons name="notifications-outline" color="#BDE8DE" size={26}/>
      <Text style={{color:'#FFFFFF', fontSize:24, fontWeight:'800'}}>Kabar cucianmu</Text>
      <Text style={{color:'#D2EDE7', lineHeight:20}}>Ikuti pembaruan pesanan dan atur pengingat cucian.</Text>
    </View>
    <SectionTitle title={unread ? 'Pemberitahuan · ' + unread + ' baru' : 'Pemberitahuan'}
      action={busy ? undefined : 'Muat ulang'} onPress={() => void reload()}/>
    <State busy={busy && !data} error={error} retry={reload}/>
    {!!unread && <Btn title="Tandai semua dibaca" secondary disabled={working} onPress={() => void action(async () => {
      await request('notifications?is_read=eq.false&user_id=eq.' + uid, 'PATCH', {is_read:true}); await reload();
    }, 'Semua pemberitahuan ditandai dibaca.')}/>}
    {data?.map(n => <Card key={n.id}>
      <View style={{flexDirection:'row', gap:10, alignItems:'center'}}>
        <View style={{backgroundColor:c.soft, borderRadius:12, padding:10}}>
          <Ionicons name={n.is_read ? 'mail-open-outline' : 'mail-unread-outline'} size={23} color={c.primary}/>
        </View>
        <View style={{flex:1, gap:3}}><Txt kind="h2">{n.title}</Txt>
          {!n.is_read && <Text style={{color:c.primary, fontSize:12, fontWeight:'700'}}>Baru</Text>}
        </View>
      </View>
      <Txt>{n.body}</Txt><Txt kind="muted">{new Date(n.created_at).toLocaleString('id-ID')}</Txt>
      {n.order_id && <Btn title="Lihat pesanan" disabled={working} onPress={() => {
        const id = n.order_id!;
        void action(async () => { try { await mark(n); } finally { router.push({pathname:'/order/[id]',params:{id}}); } });
      }}/>}
      {!n.is_read && <Btn title="Tandai dibaca" secondary disabled={working} onPress={() => void action(() => mark(n))}/>}
    </Card>)}
    {!busy && !error && !data?.length && <State empty="Belum ada kabar baru. Pembaruan status cucian akan muncul di sini."/>}
    <SectionTitle title="Pengingat pribadi"/>
    <Card>
      <Txt kind="muted">Atur pengingat untuk mengecek atau menyiapkan cucianmu.</Txt>
      {a.prefs.notifications ? <>
        <Btn title="Ingatkan dalam 1 jam" disabled={working} onPress={() => void action(async () => {
          if (!uid) return; await scheduleReminder(undefined, 3600, uid); await refreshReminders();
        }, 'Pengingat sudah dijadwalkan.')}/>
        <Btn secondary title="Ingatkan besok" disabled={working} onPress={() => void action(async () => {
          if (!uid) return; const tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate()+1); tomorrow.setHours(9,0,0,0);
          await scheduleReminder(undefined, Math.ceil((tomorrow.getTime()-Date.now())/1000), uid); await refreshReminders();
        }, 'Pengingat besok pukul 09.00 sudah dijadwalkan.')}/>
      </> : <><Txt>Pengingat perangkat dinonaktifkan.</Txt><Btn secondary title="Buka pengaturan" onPress={() => router.push('/settings')}/></>}
      {scheduled.map(n => <View key={n.identifier} style={{gap:7,borderTopWidth:1,borderTopColor:c.border,paddingTop:10}}>
        <Txt>{n.content.title || 'Pengingat laundry'}</Txt>
        {typeof n.content.data?.dueAt === 'number' && <Txt kind="muted">{new Date(n.content.data.dueAt).toLocaleString('id-ID')}</Txt>}
        <Btn secondary title="Batalkan pengingat" disabled={working} onPress={() => void action(async () => {
          await Notifications.cancelScheduledNotificationAsync(n.identifier); await refreshReminders();
        }, 'Pengingat dibatalkan.')}/>
      </View>)}
    </Card>
    {!!info && <Text accessibilityRole="alert" style={{color:c.primary,fontWeight:'600'}}>{info}</Text>}
    <State error={err}/>
    {!!err && <Btn secondary title="Periksa izin notifikasi HP" onPress={() => void Linking.openSettings().catch(e => E(message(e)))}/>}
  </Screen>;
}
