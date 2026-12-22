import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useColors } from '../../../components/ui';
export default function TabsLayout() {
  const c = useColors();
  const tabs = [
    {name:'home',title:'Beranda',icon:'home-outline',active:'home'},
    {name:'orders',title:'Pesanan',icon:'receipt-outline',active:'receipt'},
    {name:'location',title:'Lokasi',icon:'location-outline',active:'location'},
    {name:'profile',title:'Profil',icon:'person-outline',active:'person'},
  ] as const;
  return <Tabs screenOptions={{headerStyle:{backgroundColor:c.surface},headerTintColor:c.ink,headerShadowVisible:false,tabBarStyle:{backgroundColor:c.surface,borderTopColor:c.border},tabBarActiveTintColor:c.primary,tabBarInactiveTintColor:c.muted,tabBarLabelStyle:{fontSize:11,fontWeight:'600'}}}>
    {tabs.map(tab=><Tabs.Screen key={tab.name} name={tab.name} options={{title:tab.title,headerShown:tab.name!=='home',tabBarIcon:({color,size,focused})=><Ionicons name={focused?tab.active:tab.icon} color={typeof color==='string'?color:c.primary} size={size}/>}}/>)}
  </Tabs>;
}
