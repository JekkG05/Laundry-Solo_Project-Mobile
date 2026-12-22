import {router} from 'expo-router';import {Screen,Txt,Btn} from '../components/ui';
export default function Missing(){return <Screen><Txt kind="h1">Halaman tidak ditemukan</Txt><Btn title="Kembali ke awal" onPress={()=>router.replace('/')}/></Screen>}
