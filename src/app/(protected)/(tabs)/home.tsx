import { View, Text, Pressable, useWindowDimensions } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { request } from '../../../lib/api';
import { useApp } from '../../../context';
import { Screen, Txt, Btn, Card, State, OrderCard, SectionTitle, ServiceIcon, useColors, type IconName } from '../../../components/ui';
import { useLoad } from '../../../hooks/useLoad';
import { fetchServices } from '../../../lib/catalog';
import { fetchOrders } from '../../../services/orders';
import { rupiah } from '../../../utils';

export default function Home() {
  const { profile, session, active: appActive } = useApp();
  const [unread, setUnread] = useState(false);
  useFocusEffect(useCallback(() => {
    if (!session?.user.id || !appActive) return;
    const uid=session.user.id; let live=true; let controller:AbortController|undefined;
    const check=async()=>{controller?.abort();controller=new AbortController();const signal=controller.signal;try{const rows=await request<{id:string}[]>('notifications?select=id&user_id=eq.'+uid+'&is_read=eq.false&limit=1','GET',undefined,signal);if(live&&!signal.aborted)setUnread(rows.length>0);}catch{}};
    void check(); const timer=setInterval(()=>void check(),20000);
    return()=>{live=false;clearInterval(timer);controller?.abort();};
  },[session?.user.id,appActive]));
  const c = useColors();
  const { width, fontScale } = useWindowDimensions();
  const compact = width < 360 || fontScale > 1.25;
  const load = useCallback(async (s: AbortSignal) => Promise.all([fetchServices(s), fetchOrders(s)]), []);
  const { data, busy, error, reload } = useLoad(load);
  const ownOrders = data?.[1].filter(o => o.user_id === session?.user.id);
  const active = ownOrders?.filter(o => !['completed','cancelled','draft'].includes(o.status));
  const completed = ownOrders?.filter(o => o.status==='completed');
  const name = profile?.name || session?.user.email?.split('@')[0] || 'Pelanggan';
  const actions: {title:string;icon:IconName;onPress:()=>void;warm?:boolean}[] = [
    {title:'Pesan laundry',icon:'shirt-outline',onPress:()=>router.push('/services')},
    {title:'Cek pesanan',icon:'receipt-outline',onPress:()=>router.push('/orders')},
    {title:'Lokasi jemput',icon:'location-outline',onPress:()=>router.push('/location'),warm:true},
    {title:'Checklist',icon:'list-outline',onPress:()=>router.push('/checklist'),warm:true},
  ];
  return <Screen top>
    <View style={{flexDirection:'row',alignItems:'center',gap:12}}>
      <View style={{width:44,height:44,borderRadius:13,backgroundColor:'#176B87',alignItems:'center',justifyContent:'center'}}><Ionicons name="water-outline" size={25} color="#FFFFFF"/></View>
      <View style={{flex:1,gap:2}}><Text style={{color:c.primary,fontSize:12,fontWeight:'800',letterSpacing:1}}>LAUNDRY SOLO</Text><Text style={{color:c.ink,fontSize:17,fontWeight:'700'}} numberOfLines={2}>Halo, {name}!</Text></View>
      <Pressable accessibilityRole="button" accessibilityLabel="Buka notifikasi" onPress={()=>router.push('/notifications')} style={{width:48,height:48,borderRadius:14,backgroundColor:c.surface,borderColor:c.border,borderWidth:1,alignItems:'center',justifyContent:'center'}}><Ionicons name="notifications-outline" size={23} color={c.ink}/>{unread&&<View style={{position:'absolute',top:8,right:8,width:10,height:10,borderRadius:5,backgroundColor:'#D45B38',borderWidth:1,borderColor:c.surface}}/>}</Pressable>
    </View>
    <View style={{borderRadius:22,backgroundColor:'#12546B',padding:20,overflow:'hidden'}}>
      <View pointerEvents="none" style={{position:'absolute',right:-42,top:-52,width:184,height:184,borderRadius:92,backgroundColor:'#236E80'}}/>
      <View style={{flexDirection:compact?'column':'row',alignItems:compact?'flex-start':'center',gap:8}}>
        <View style={{flex:compact?0:1,gap:9}}><Text style={{color:'#C6EDE4',fontSize:12,fontWeight:'700',letterSpacing:0.8}}>BERSIH, RAPI, TANPA REPOT.</Text><Text style={{color:'#FFFFFF',fontSize:26,lineHeight:31,fontWeight:'800',letterSpacing:-0.7}}>Cucian beres, hari lebih lega.</Text><Text style={{color:'#D9EEE9',fontSize:14,lineHeight:20}}>Pilih layanan sesuai kebutuhanmu. Antar sendiri atau jadwalkan penjemputan.</Text></View>
        {!compact&&<Image source={require('../../../../assets/hero.png')} style={{width:108,height:125}} contentFit="contain"/>}
      </View>
      <Pressable accessibilityRole="button" onPress={()=>router.push('/services')} style={({pressed})=>({backgroundColor:'#F8D98B',alignSelf:'flex-start',minHeight:46,marginTop:16,paddingHorizontal:15,paddingVertical:12,borderRadius:10,flexDirection:'row',alignItems:'center',gap:12,opacity:pressed?0.8:1})}><Text style={{color:'#263B35',fontWeight:'800',fontSize:14}}>Pesan sekarang</Text><Ionicons name="arrow-forward" size={18} color="#263B35"/></Pressable>
    </View>
    <SectionTitle title="Mau melakukan apa?"/>
    <View style={{flexDirection:'row',flexWrap:'wrap',gap:8}}>{actions.map(a=><Pressable key={a.title} accessibilityRole="button" onPress={a.onPress} style={({pressed})=>({flexBasis:compact?'47%':'22%',flexGrow:1,minHeight:92,alignItems:'center',justifyContent:'center',padding:9,gap:7,backgroundColor:c.surface,borderRadius:14,borderWidth:1,borderColor:c.border,opacity:pressed?0.72:1})}><View style={{width:40,height:40,borderRadius:12,alignItems:'center',justifyContent:'center',backgroundColor:a.warm?c.warm:c.soft}}><Ionicons name={a.icon} size={22} color={a.warm?c.accent:c.primary}/></View><Text style={{fontSize:12,lineHeight:17,fontWeight:'700',color:c.ink,textAlign:'center'}}>{a.title}</Text></Pressable>)}</View>
    <SectionTitle title="Pesananmu" action="Riwayat" onPress={()=>router.push('/orders')}/>
    <Card><View style={{flexDirection:'row',gap:12}}><View style={{flex:1,gap:4}}><Text style={{fontSize:12,color:c.muted}}>Sedang berjalan</Text><Text style={{fontWeight:'800',fontSize:28,color:c.primary}}>{active?.length??'—'}</Text></View><View style={{width:1,backgroundColor:c.border}}/><View style={{flex:1,gap:4}}><Text style={{fontSize:12,color:c.muted}}>Selesai</Text><Text style={{fontWeight:'800',fontSize:28,color:c.ink}}>{completed?.length??'—'}</Text></View></View></Card>
    <State busy={busy} error={error} retry={reload}/>
    {active?.slice(0,2).map(item=><OrderCard key={item.id} item={item} onPress={()=>router.push({pathname:'/order/[id]',params:{id:item.id}})}/>)}
    {active?.length===0&&!busy&&!error&&<Card><Txt>Belum ada cucian aktif</Txt><Txt kind="muted">Pesanan yang sedang dikerjakan akan muncul di sini.</Txt><Btn secondary title="Mulai pesan" onPress={()=>router.push('/services')}/></Card>}
    <SectionTitle title="Pilihan layanan" action="Lihat semua" onPress={()=>router.push('/services')}/>
    {data?.[0].cached&&<Txt kind="muted">Katalog offline · harga mungkin berubah</Txt>}
    <View style={{flexDirection:'row',flexWrap:'wrap',gap:10}}>{data?.[0].data.slice(0,4).map(item=><Pressable key={item.id} accessibilityRole="button" onPress={()=>router.push({pathname:'/services/[id]',params:{id:item.id}})} style={({pressed})=>({flexBasis:compact?'100%':'46%',flexGrow:1,backgroundColor:c.surface,borderWidth:1,borderColor:c.border,borderRadius:15,padding:13,gap:9,opacity:pressed?0.78:1})}><ServiceIcon item={item}/><Text style={{color:c.ink,fontWeight:'700',fontSize:15,lineHeight:20}}>{item.name}</Text><Text style={{fontSize:12,color:c.muted}}>{item.estimate}</Text><Text style={{fontSize:17,fontWeight:'800',color:c.primary}}>{rupiah(item.price)}<Text style={{fontSize:12,fontWeight:'400',color:c.muted}}> / {item.unit}</Text></Text></Pressable>)}</View>
    <View style={{backgroundColor:c.warm,borderRadius:14,padding:15,flexDirection:'row',gap:12,alignItems:'flex-start'}}><Ionicons name="bulb-outline" size={24} color={c.accent}/><View style={{flex:1,gap:4}}><Text style={{fontWeight:'800',color:c.ink,fontSize:14}}>Tips sebelum laundry</Text><Text style={{color:c.ink,fontSize:13,lineHeight:19}}>Kosongkan saku dan pisahkan pakaian yang mudah luntur sebelum diserahkan.</Text></View></View>
  </Screen>;
}
