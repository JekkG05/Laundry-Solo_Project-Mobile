
import { useCallback, useState } from 'react';
import { Alert, Linking } from 'react-native';

import {
  router,
  useLocalSearchParams,
} from 'expo-router';

import {
  Screen,
  Txt,
  Btn,
  Card,
  State,
} from '../../../components/ui';

import { useLoad } from '../../../hooks/useLoad';

import {
  fetchOrder,
  history,
  rpc,
} from '../../../services/orders';

import { supabase } from '../../../lib/supabase';

import {
  labels,
  rupiah,
  canCancel,
  message,
} from '../../../utils';

import { useApp } from '../../../context';

import {
  scheduleReminder,
  cancelOrderReminders,
} from '../../../native/notifications';

export default function Detail() {
  const { id } = useLocalSearchParams<{
    id: string;
  }>();

  const a = useApp();

  const load = useCallback(
    async (s: AbortSignal) =>
      Promise.all([
        fetchOrder(id, s),
        history(id),
      ]),
    [id]
  );

  const {
    data,
    busy,
    error,
    reload,
  } = useLoad(load);

  const o = data?.[0]?.[0];

  const [err, E] = useState('');
  const [saving, S] = useState(false);

  const isOwner =
    !!o && o.user_id === a.session?.user.id;

  const isDraft =
    o?.status === 'draft';

  const canSetReminder =
    !!o &&
    isOwner &&
    !['completed', 'cancelled', 'draft'].includes(
      o.status
    );

  const pickupTime = o?.pickup_at
    ? Date.parse(o.pickup_at)
    : 0;

  const hasFuturePickup =
    Number.isFinite(pickupTime) &&
    pickupTime > Date.now();

  // Menjalankan tindakan terhadap pesanan
  async function action(name: string) {
    if (saving) {
      return;
    }

    S(true);
    E('');

    try {
      await rpc(name, {
        p_id: id,
      });

      if (
        name === 'cancel_order' ||
        name === 'delete_draft'
      ) {
        await cancelOrderReminders(id).catch(
          () => {}
        );
      }

      if (name === 'delete_draft') {
        router.replace('/orders');
      } else {
        await reload();
      }
    } catch (e) {
      E(message(e));
    } finally {
      S(false);
    }
  }

  // Membuka foto atau dokumen dari Supabase
  async function open(path: string) {
    E('');

    try {
      const { data, error } = await supabase
        .storage
        .from('laundry-private')
        .createSignedUrl(path, 60);

      if (error) {
        throw error;
      }

      if (!data?.signedUrl) {
        throw new Error(
          'Lampiran tidak dapat dibuka.'
        );
      }

      await Linking.openURL(data.signedUrl);
    } catch (e) {
      E(message(e));
    }
  }

  // Membuat pengingat pesanan
  async function remind(seconds: number) {
    const uid = a.session?.user.id;

    if (!uid || !a.prefs.notifications) {
      return;
    }

    E('');

    try {
      await scheduleReminder(
        id,
        seconds,
        uid
      );

      Alert.alert(
        'Pengingat dijadwalkan',
        'Kami akan mengingatkan kamu sesuai jadwal.'
      );
    } catch (e) {
      E(message(e));
    }
  }

  return (
    <Screen>
      <State
        busy={busy}
        error={error}
        retry={reload}
      />

      {o ? (
        <>
          <Txt kind="muted">
            LS-{o.id.slice(0, 8).toUpperCase()}
          </Txt>

          <Txt kind="h1">
            {labels[o.status]}
          </Txt>

          {/* Informasi pesanan */}
          <Card>
            <Txt kind="h2">
              {o.service_name}
            </Txt>

            <Txt>
              {o.quantity} {o.unit} ×{' '}
              {rupiah(o.unit_price)}
            </Txt>

            <Txt kind="h1">
              {rupiah(o.total_price)}
            </Txt>

            <Txt>
              Metode:{' '}
              {o.method === 'pickup'
                ? 'Penjemputan'
                : 'Antar sendiri'}
            </Txt>

            <Txt>
              {o.address || 'Antar ke outlet'}
            </Txt>

            {o.pickup_at ? (
              <Txt>
                Jadwal penjemputan:{' '}
                {new Date(
                  o.pickup_at
                ).toLocaleString('id-ID')}
              </Txt>
            ) : null}

            <Txt>
              {o.notes || 'Tidak ada catatan'}
            </Txt>

            <Txt kind="muted">
              Pembayaran dilakukan di outlet.
            </Txt>
          </Card>

          {/* Riwayat status pesanan */}
          <Txt kind="h2">
            Riwayat status
          </Txt>

          {data?.[1]?.map((h) => (
            <Card key={h.id}>
              <Txt>
                {labels[h.status]}
              </Txt>

              <Txt kind="muted">
                {new Date(
                  h.created_at
                ).toLocaleString('id-ID')}
              </Txt>
            </Card>
          ))}

          {/* Lampiran foto */}
          {o.photo_path ? (
            <Btn
              secondary
              title="Buka foto"
              onPress={() =>
                void open(o.photo_path!)
              }
            />
          ) : null}

          {/* Lampiran dokumen */}
          {o.document_path ? (
            <Btn
              secondary
              title="Buka dokumen"
              onPress={() =>
                void open(o.document_path!)
              }
            />
          ) : null}

          {/* Pengelolaan draf */}
          {isOwner && isDraft ? (
            <>
              <Btn
                title="Edit draf"
                secondary
                onPress={() =>
                  router.push({
                    pathname: '/order/create',
                    params: {
                      editId: id,
                    },
                  })
                }
              />

              <Btn
                title="Hapus draf"
                disabled={saving}
                secondary
                onPress={() =>
                  Alert.alert(
                    'Hapus draf?',
                    'Draf akan dihapus.',
                    [
                      {
                        text: 'Batal',
                        style: 'cancel',
                      },
                      {
                        text: 'Hapus',
                        style: 'destructive',
                        onPress: () =>
                          void action('delete_draft'),
                      },
                    ]
                  )
                }
              />
            </>
          ) : null}

          {/* Pembatalan pesanan */}
          {isOwner &&
          !isDraft &&
          canCancel(o.status) ? (
            <Btn
              title="Batalkan pesanan"
              disabled={saving}
              secondary
              onPress={() =>
                Alert.alert(
                  'Batalkan pesanan?',
                  'Tindakan ini tidak bisa dikembalikan.',
                  [
                    {
                      text: 'Kembali',
                      style: 'cancel',
                    },
                    {
                      text: 'Batalkan',
                      style: 'destructive',
                      onPress: () =>
                        void action('cancel_order'),
                    },
                  ]
                )
              }
            />
          ) : null}

          {/* Pengingat pesanan */}
          {canSetReminder ? (
            <Btn
              title="Ingatkan saya dalam 1 jam"
              disabled={!a.prefs.notifications}
              secondary
              onPress={() =>
                void remind(3600)
              }
            />
          ) : null}

          {/* Pengingat penjemputan */}
          {canSetReminder && hasFuturePickup ? (
            <Btn
              title="Ingatkan saat jadwal penjemputan"
              disabled={!a.prefs.notifications}
              secondary
              onPress={() =>
                void remind(
                  Math.max(
                    1,
                    Math.ceil(
                      (pickupTime - Date.now()) / 1000
                    )
                  )
                )
              }
            />
          ) : null}
        </>
      ) : !busy && !error ? (
        <Txt>
          Pesanan tidak ditemukan atau akses ditolak.
        </Txt>
      ) : null}

      <State error={err} />
    </Screen>
  );
}
