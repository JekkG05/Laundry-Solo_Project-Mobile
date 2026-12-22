import test from 'node:test';import assert from 'node:assert/strict';
import {calculateLaundryPrice,validQuantity,validateDraft,distance,canCancel,summarize,rupiah} from '../src/utils.ts';
test('harga kiloan',()=>assert.equal(calculateLaundryPrice(2.5,7000,false),17500));
test('biaya jemput',()=>assert.equal(calculateLaundryPrice(3,9000,true),32000));
test('validasi satuan dan pecahan',()=>{assert.equal(validQuantity(1.5,1,'pcs'),false);assert.equal(validQuantity(1.25,1,'kg'),true);assert.equal(validQuantity(NaN,1,'kg'),false);assert.equal(validQuantity(0,1,'kg'),false);assert.equal(validQuantity(1.001,1,'kg'),false)});
test('promise resolve/reject',async()=>{await validateDraft(2,1,'kg','Jalan Solo',true);await assert.rejects(validateDraft(2,1,'kg','',true));});
test('jarak geofence',()=>{assert.equal(distance(0,0,0,0),0);assert.ok(Math.abs(distance(0,0,0,1)-111195)<2)});
test('aturan batal',()=>{assert.equal(canCancel('pending'),true);assert.equal(canCancel('washing'),false);assert.equal(canCancel('completed'),false);});
test('ringkasan dan format',()=>{assert.equal(summarize([{total_price:1000},{total_price:2000}]),3000);assert.equal(rupiah(7000),'Rp7.000')});
