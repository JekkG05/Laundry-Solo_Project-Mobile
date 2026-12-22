import {Stack} from 'expo-router';
import {Provider} from '../context';
import {useColors} from '../components/ui';
import {StatusBar} from 'expo-status-bar';
import {NotificationRouter} from '../native/notifications';
import '../native/geofence';
function Nav(){const c=useColors();return <><StatusBar style="auto"/><NotificationRouter/><Stack screenOptions={{headerStyle:{backgroundColor:c.surface},headerTintColor:c.ink,contentStyle:{backgroundColor:c.bg},headerShadowVisible:false}}><Stack.Screen name="index" options={{headerShown:false}}/><Stack.Screen name="onboarding" options={{headerShown:false}}/><Stack.Screen name="(auth)" options={{headerShown:false}}/><Stack.Screen name="(protected)" options={{headerShown:false}}/></Stack></>}
export default function Root(){return <Provider><Nav/></Provider>}
