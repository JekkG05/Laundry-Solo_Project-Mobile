import { useState, useRef } from 'react';
import { View, Text, Pressable, Image, useWindowDimensions } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Txt, Btn, Input, Card, State, useColors } from '../../components/ui';
import { configured, supabase } from '../../lib/supabase';
import { message } from '../../utils';
export default function Login() {
  const c=useColors();const {width,fontScale}=useWindowDimensions();
  const [email,E]=useState(''),[password,P]=useState(''),[show,S]=useState(false),[busy,B]=useState(false),[err,X]=useState('');const lock=useRef(false);
  async function login(){if(lock.current)return;if(!configured){X('Isi .env Supabase terlebih dahulu. Lihat README.');return;}if(!/^\S+@\S+\.\S+$/.test(email.trim())||password.length<6){X('Masukkan email dan kata sandi yang valid.');return;}lock.current=true;B(true);X('');try{const {error}=await supabase.auth.signInWithPassword({email:email.trim(),password});if(error)throw error;router.replace('/home');}catch(e){X(message(e));}finally{lock.current=false;B(false);}}
  return <Screen top>
    <View style={{backgroundColor:'#12546B',borderRadius:23,padding:20,overflow:'hidden',gap:14}}>
      <View style={{flexDirection:'row',alignItems:'center',gap:8}}><Ionicons name="water-outline" color="#AEE4D8" size={24}/><Text style={{color:'#FFFFFF',fontWeight:'800',letterSpacing:1}}>LAUNDRY SOLO</Text></View>
      <View style={{flexDirection:'row',alignItems:'center',gap:8}}><View style={{flex:1,gap:8}}><Text style={{color:'#FFFFFF',fontSize:28,lineHeight:33,fontWeight:'800'}}>Hari sibuk? Cucian tetap beres.</Text><Text style={{color:'#D2EDE7',fontSize:14,lineHeight:21}}>Bersih, rapi, tanpa repot.</Text></View>{width>=360&&fontScale<=1.25&&<Image source={require('../../../assets/hero.png')} style={{width:100,height:130}} resizeMode="contain"/>}</View>
    </View>
    <View style={{gap:4}}><Txt kind="h1">Selamat datang kembali</Txt><Txt kind="muted">Masuk untuk mengelola pesanan laundrymu.</Txt></View>
    {!configured&&<Card><Txt>Supabase belum dikonfigurasi. Katalog dan akun memerlukan koneksi server.</Txt></Card>}
    <Card>
      <Input label="Email" placeholder="nama@email.com" value={email} onChangeText={E} keyboardType="email-address" autoCapitalize="none" autoCorrect={false}/>
      <Input label="Kata sandi" placeholder="Masukkan kata sandi" value={password} onChangeText={P} secureTextEntry={!show}/>
      <View style={{flexDirection:'row',flexWrap:'wrap',alignItems:'center',justifyContent:'space-between',gap:8}}>
        <Pressable accessibilityRole="button" onPress={()=>S(!show)} style={{minHeight:44,justifyContent:'center',flexDirection:'row',alignItems:'center',gap:5}}><Ionicons name={show?'eye-off-outline':'eye-outline'} size={18} color={c.muted}/><Text style={{color:c.muted,fontSize:13}}>{show?'Sembunyikan':'Lihat sandi'}</Text></Pressable>
        <Pressable accessibilityRole="button" onPress={()=>router.push('/forgot-password')} style={{minHeight:44,justifyContent:'center'}}><Text style={{color:c.primary,fontWeight:'700',fontSize:13}}>Lupa kata sandi?</Text></Pressable>
      </View>
      <State error={err}/><Btn title={busy?'Memproses…':'Masuk'} disabled={busy} onPress={()=>void login()}/>
    </Card>
    <View style={{alignItems:'center',gap:10}}><Txt kind="muted">Belum memiliki akun?</Txt><View style={{width:'100%'}}><Btn secondary title="Buat akun baru" onPress={()=>router.push('/register')}/></View></View>
  </Screen>;
}
