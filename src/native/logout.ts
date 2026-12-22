import { supabase } from '../lib/supabase';
import { bestEffort } from '../lib/session-cleanup';
import { stopGeofence } from './geofence';
import { clearNotifications } from './notifications';

export async function logoutDevice(uid: string) {
  // Native cleanup must never block the removal of the local auth session.
  const cleanupOk = await bestEffort([
    () => stopGeofence(),
    () => clearNotifications(uid),
  ], 4500);
  const { error } = await supabase.auth.signOut({ scope: 'local' });
  // The installed auth client removes the local session before revoking remotely.
  if (error) {
    const { data } = await supabase.auth.getSession();
    if (data.session) throw error;
  }
  return { cleanupOk, serverRevocationOk: !error };
}
