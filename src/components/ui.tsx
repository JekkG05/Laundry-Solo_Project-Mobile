import React, { memo, type ReactNode } from 'react';
import { View, Text, Pressable, TextInput, StyleSheet, ScrollView, KeyboardAvoidingView, Platform, ActivityIndicator, useWindowDimensions, type TextInputProps } from 'react-native';
import { useNetInfo } from '@react-native-community/netinfo';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context';
import type { LaundryService, LaundryOrder } from '../types';
import { labels, rupiah } from '../utils';

export const primary = '#176B87';
export type IconName = keyof typeof Ionicons.glyphMap;
export function useColors() {
  const { dark } = useApp();
  return dark
    ? { bg: '#13252B', surface: '#20363D', ink: '#F1F7F5', muted: '#B4C8C8', border: '#385057', primary: '#8BDED0', soft: '#294A4A', accent: '#F5D58A', warm: '#493F2C' }
    : { bg: '#F4F6F0', surface: '#FFFFFF', ink: '#17343A', muted: '#566C70', border: '#DCE5DF', primary, soft: '#E0F2ED', accent: '#94601B', warm: '#FFF0D0' };
}
export const styles = StyleSheet.create({
  content: { padding: 18, gap: 16 },
  card: { padding: 16, borderRadius: 15, borderWidth: 1, gap: 10 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  button: { minHeight: 48, borderRadius: 11, paddingHorizontal: 16, paddingVertical: 11, alignItems: 'center', justifyContent: 'center' },
  input: { borderWidth: 1, borderRadius: 11, padding: 13, minHeight: 48, fontSize: 16 },
  h1: { fontSize: 27, fontWeight: '800', letterSpacing: -0.6 },
  h2: { fontSize: 18, fontWeight: '700', letterSpacing: -0.2 },
  body: { fontSize: 15, lineHeight: 22 },
});
export function Txt({children, kind='body'}: {children:ReactNode;kind?:'h1'|'h2'|'body'|'muted'}) {
  const c = useColors();
  return <Text style={[kind==='h1'?styles.h1:kind==='h2'?styles.h2:styles.body,{color:kind==='muted'?c.muted:c.ink}]}>{children}</Text>;
}
export function Screen({children,scroll=true,top=false}: {children:ReactNode;scroll?:boolean;top?:boolean}) {
  const c=useColors();const {width}=useWindowDimensions();const network=useNetInfo();
  return <SafeAreaView edges={top?['top','bottom','left','right']:['bottom','left','right']} style={{flex:1,backgroundColor:c.bg}}>
    {network.isConnected===false&&<View accessibilityRole="alert" style={{backgroundColor:'#FFF0CC',padding:9}}><Text style={{color:'#71511B',textAlign:'center'}}>Tidak ada internet · data mungkin belum terbaru</Text></View>}
    <KeyboardAvoidingView style={{flex:1}} behavior={Platform.OS==='ios'?'padding':undefined}>
      {scroll?<ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[styles.content,{width:'100%',maxWidth:width>650?720:undefined,alignSelf:'center',paddingBottom:32}]}>{children}</ScrollView>:<View style={{flex:1,paddingHorizontal:16,paddingTop:12,width:'100%',maxWidth:width>900?900:undefined,alignSelf:'center'}}>{children}</View>}
    </KeyboardAvoidingView>
  </SafeAreaView>;
}
export function Card({children}: {children:ReactNode}) {const c=useColors();return <View style={[styles.card,{backgroundColor:c.surface,borderColor:c.border}]}>{children}</View>}
export function Btn({title,onPress,secondary=false,disabled=false}: {title:string;onPress:()=>void;secondary?:boolean;disabled?:boolean}) {
  const c=useColors();return <Pressable accessibilityRole="button" accessibilityLabel={title} accessibilityState={{disabled}} disabled={disabled} onPress={onPress} style={({pressed})=>[styles.button,{backgroundColor:secondary?c.soft:primary,opacity:disabled?0.45:pressed?0.78:1}]}><Text style={{color:secondary?c.ink:'#fff',fontSize:15,fontWeight:'700',textAlign:'center'}}>{title}</Text></Pressable>;
}
export function Input({label,...props}:TextInputProps&{label:string}) {const c=useColors();return <View style={{gap:6}}><Text style={{fontSize:13,fontWeight:'700',color:c.ink}}>{label}</Text><TextInput accessibilityLabel={label} placeholderTextColor={c.muted} {...props} style={[styles.input,{color:c.ink,borderColor:c.border,backgroundColor:c.surface},props.style]}/></View>}
export function SectionTitle({title,action,onPress}: {title:string;action?:string;onPress?:()=>void}) {
  const c=useColors();return <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:8}}><View style={{flex:1}}><Txt kind="h2">{title}</Txt></View>{action&&onPress&&<Pressable accessibilityRole="button" onPress={onPress} style={{minHeight:44,justifyContent:'center',paddingHorizontal:3}}><Text style={{color:c.primary,fontWeight:'700',fontSize:13}}>{action} ›</Text></Pressable>}</View>;
}
export function Chip({title,selected,onPress}: {title:string;selected:boolean;onPress:()=>void}) {
  const c=useColors();return <Pressable accessibilityRole="button" accessibilityState={{selected}} onPress={onPress} style={({pressed})=>({minHeight:44,justifyContent:'center',paddingHorizontal:14,paddingVertical:9,borderRadius:10,backgroundColor:selected?primary:c.surface,borderWidth:1,borderColor:selected?primary:c.border,opacity:pressed?0.75:1})}><Text style={{fontSize:13,fontWeight:'700',color:selected?'#fff':c.ink}}>{title}</Text></Pressable>;
}
export function MenuRow({title,detail,icon,onPress}: {title:string;detail?:string;icon:IconName;onPress:()=>void}) {
  const c=useColors();return <Pressable accessibilityRole="button" onPress={onPress} style={({pressed})=>[styles.row,{minHeight:58,paddingVertical:7,opacity:pressed?0.7:1}]}><View style={{width:42,height:42,borderRadius:11,alignItems:'center',justifyContent:'center',backgroundColor:c.soft}}><Ionicons name={icon} size={22} color={c.primary}/></View><View style={{flex:1,gap:2}}><Text style={{color:c.ink,fontWeight:'700',fontSize:15}}>{title}</Text>{detail&&<Text style={{color:c.muted,fontSize:12,lineHeight:17}}>{detail}</Text>}</View><Ionicons name="chevron-forward" size={17} color={c.muted}/></Pressable>;
}
export function State({busy,error,empty,retry}: {busy?:boolean;error?:string;empty?:string;retry?:()=>void}) {
  const c=useColors();if(busy)return <View accessibilityLabel="Memuat data" style={{alignItems:'center',padding:20,gap:8}}><ActivityIndicator color={c.primary}/><Txt kind="muted">Memuat data…</Txt></View>;
  if(!error&&!empty)return null;
  return <Card><View style={{alignItems:'center',paddingVertical:10,gap:8}}><View style={{backgroundColor:error?c.warm:c.soft,padding:13,borderRadius:16}}><Ionicons name={error?'alert-circle-outline':'file-tray-outline'} size={27} color={error?c.accent:c.primary}/></View><Text style={{color:c.ink,textAlign:'center',fontSize:14,lineHeight:21}}>{error||empty}</Text></View>{error&&retry&&<Btn title="Coba lagi" onPress={retry}/>}</Card>;
}
export function ServiceIcon({item,size=24}: {item:LaundryService;size?:number}) {
  const c=useColors();const icon=(Object.prototype.hasOwnProperty.call(Ionicons.glyphMap,item.icon)?item.icon:'shirt-outline') as IconName;
  return <View style={{backgroundColor:item.category==='Satuan'?c.warm:c.soft,borderRadius:13,width:size+25,height:size+25,alignItems:'center',justifyContent:'center'}}><Ionicons name={icon} size={size} color={item.category==='Satuan'?c.accent:c.primary}/></View>;
}
export const ServiceCard=memo(function ServiceCard({item,onPress}: {item:LaundryService;onPress:()=>void}) {
  const c=useColors();return <Pressable accessibilityRole="button" accessibilityHint="Buka detail layanan" onPress={onPress} style={({pressed})=>[styles.card,{backgroundColor:c.surface,borderColor:c.border,marginBottom:10,opacity:pressed?0.78:1}]}>
    <View style={styles.row}><ServiceIcon item={item}/><View style={{flex:1,gap:2}}><Text style={{color:c.ink,fontSize:16,fontWeight:'700'}}>{item.name}</Text><Text style={{color:c.muted,fontSize:12,lineHeight:18}}>{item.category} · {item.estimate}</Text></View><Ionicons name="chevron-forward" color={c.muted} size={18}/></View>
    <View style={{borderTopWidth:1,borderTopColor:c.border,paddingTop:10,flexDirection:'row',alignItems:'center',gap:4,flexWrap:'wrap'}}><Text style={{color:c.primary,fontSize:18,fontWeight:'800'}}>{rupiah(item.price)}</Text><Text style={{color:c.muted,fontSize:13}}>/ {item.unit}</Text></View>
  </Pressable>;
});
export function OrderStatus({status}: {status:LaundryOrder['status']}) {
  const c=useColors();const complete=status==='completed'||status==='ready';const warm=['pending','scheduled','cancelled'].includes(status);
  return <View style={{alignSelf:'flex-start',flexDirection:'row',alignItems:'center',gap:6,paddingHorizontal:10,paddingVertical:6,borderRadius:7,backgroundColor:warm?c.warm:c.soft}}><Ionicons name={complete?'checkmark-circle-outline':status==='cancelled'?'close-circle-outline':'time-outline'} size={15} color={warm?c.accent:c.primary}/><Text style={{fontWeight:'700',color:warm?c.accent:c.primary,fontSize:12,flexShrink:1}}>{labels[status]}</Text></View>;
}
export const OrderCard=memo(function OrderCard({item,onPress}: {item:LaundryOrder;onPress:()=>void}) {
  const c=useColors();return <Pressable accessibilityRole="button" onPress={onPress} style={({pressed})=>[styles.card,{backgroundColor:c.surface,borderColor:c.border,marginBottom:10,opacity:pressed?0.78:1}]}>
    <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:8}}><Text style={{color:c.muted,fontSize:12,flex:1}}>LS-{item.id.slice(0,8).toUpperCase()}</Text><Text style={{color:c.muted,fontSize:12}}>{new Date(item.created_at).toLocaleDateString('id-ID')}</Text></View>
    <View style={styles.row}><View style={{padding:12,borderRadius:12,backgroundColor:c.soft}}><Ionicons name="bag-handle-outline" size={24} color={c.primary}/></View><View style={{flex:1,gap:4}}><Txt kind="h2">{item.service_name}</Txt><Text style={{color:c.muted,fontSize:13}}>{item.quantity} {item.unit} · {item.method==='pickup'?'Jemput':'Antar sendiri'}</Text></View><Ionicons name="chevron-forward" size={18} color={c.muted}/></View>
    <View style={{borderTopWidth:1,borderTopColor:c.border,paddingTop:10,gap:8}}><OrderStatus status={item.status}/><Text style={{fontSize:18,fontWeight:'800',color:c.ink}}>{rupiah(item.total_price)}</Text></View>
  </Pressable>;
});
