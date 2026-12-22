import { useState } from 'react';
import { View, Text, Image, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useApp } from '../context';
import { Screen, Txt, Btn, useColors } from '../components/ui';
const slides=[
  {title:'Cucian beres, hari lebih lega.',body:'Pilih layanan kiloan atau satuan sesuai kebutuhan.',icon:'shirt-outline',hint:'Pilih layanan & lihat estimasi harga'},
  {title:'Jemput di lokasimu.',body:'Tentukan alamat dan jadwal penjemputan.',icon:'location-outline',hint:'Tentukan titik jemput dari GPS'},
  {title:'Pantau tanpa repot.',body:'Lihat status cucian dan atur pengingat.',icon:'notifications-outline',hint:'Cek status pesanan kapan saja'},
] as const;
export default function Onboarding(){
  const [i,setI]=useState(0);const {finishOnboarding}=useApp();const c=useColors();const slide=slides[i];
  async function finish(){await finishOnboarding();router.replace('/login');}
  return <Screen top>
    <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between'}}><Text style={{color:c.primary,fontWeight:'800',letterSpacing:1}}>LAUNDRY SOLO</Text><Pressable accessibilityRole="button" onPress={()=>void finish()} style={{minHeight:44,justifyContent:'center',paddingHorizontal:8}}><Text style={{color:c.muted,fontWeight:'700'}}>Lewati</Text></Pressable></View>
    <View style={{backgroundColor:i===1?'#E8CA83':'#12546B',borderRadius:24,minHeight:260,alignItems:'center',justifyContent:'center',padding:24,gap:10}}>
      {i===0?<Image source={require('../../assets/hero.png')} style={{width:'100%',maxWidth:225,height:210}} resizeMode="contain"/>:<View style={{backgroundColor:i===1?'#FFF2D3':'#256C80',width:156,height:156,borderRadius:40,justifyContent:'center',alignItems:'center'}}><Ionicons name={slide.icon} size={88} color={i===1?'#785419':'#D6F4E9'}/></View>}
      <Text style={{color:i===1?'#4D391C':'#FFFFFF',textAlign:'center',fontWeight:'700',fontSize:14}}>{slide.hint}</Text>
    </View>
    <View style={{flexDirection:'row',alignItems:'center',gap:6}}>{slides.map((_,n)=><View key={n} style={{width:n===i?25:8,height:8,borderRadius:4,backgroundColor:n===i?c.primary:c.border}}/>)}<Text style={{marginLeft:8,color:c.muted,fontSize:12}}>{i+1} / 3</Text></View>
    <Txt kind="h1">{slide.title}</Txt><Txt>{slide.body}</Txt>
    <Btn title={i===2?'Mulai':'Lanjut'} onPress={()=>i===2?void finish():setI(i+1)}/>
    {i>0&&<Btn title="Kembali" secondary onPress={()=>setI(i-1)}/>}
  </Screen>;
}
