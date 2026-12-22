import test from 'node:test';
import assert from 'node:assert/strict';
import { bestEffort } from '../src/lib/session-cleanup.ts';
import { parsePickupTime, formatPickupTime } from '../src/utils.ts';

test('cleanup tetap menjalankan semua operasi saat satu gagal',async()=>{
  let done=false;
  assert.equal(await bestEffort([async()=>{throw Error('native unavailable')},async()=>{done=true}]),false);
  assert.equal(done,true);
});
test('cleanup sukses ketika seluruh operasi selesai',async()=>{
  assert.equal(await bestEffort([async()=>{},async()=>{}]),true);
});
test('cleanup tidak memblokir ketika operasi menggantung',async()=>{
  assert.equal(await bestEffort([()=>new Promise(()=>{})],10),false);
});
test('jadwal penjemputan format lokal dapat diputar balik',()=>{
  const d=parsePickupTime('23/12/2026 09:30');
  assert.ok(d);assert.equal(formatPickupTime(d),'23/12/2026 09:30');
});
test('jadwal menolak tanggal dan jam tidak valid',()=>{
  for(const input of ['31/02/2027 09:00','23/12/2026 24:00','23/13/2026 09:30','invalid','23/12/2026 09:99'])
    assert.equal(parsePickupTime(input),null);
});
