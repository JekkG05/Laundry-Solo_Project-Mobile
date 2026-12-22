import {Redirect} from 'expo-router';
import {useApp} from '../context';
import {Screen,State} from '../components/ui';
export default function Index(){const a=useApp();if(!a.ready)return <Screen><State busy/></Screen>;return <Redirect href={a.session?'/home':a.onboarded?'/login':'/onboarding'}/>}
