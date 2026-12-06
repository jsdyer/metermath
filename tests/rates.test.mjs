import test from 'node:test';
import assert from 'node:assert/strict';
import {cities,estimate} from '../web/rates.mjs';
const cost=(...a)=>estimate(...a).map(x=>x.cents);
test('Halifax matches each published full weekday total and crosses midday changes',()=>{
  assert.deepEqual(cost('halifax','weekday',480,1080),[2400,3525,3525,3750,2400,2400,2400,2775]);
  assert.deepEqual(cost('halifax','weekday',630,690).slice(1,3),[475,400]);
  assert.equal(cost('halifax','weekday',1079,1140)[0],3);
  assert.equal(cost('halifax','weekday',1020,1036)[0],75);
});
test('Saturday starts with one registered hour inside paid hours in B, C, H only',()=>{
  assert.deepEqual(cost('halifax','sat',660,750),[0,100,100,0,0,0,0,100]);
  const b=estimate('halifax','sat',450,540)[1];
  assert.equal(b.cents,0);
  assert.match(b.notes.join(' '),/Register/);
});
test('Victoria Sunday changes limits and rates',()=>{
  assert.equal(estimate('victoria','sat',660,780)[0].over,true);
  assert.equal(estimate('victoria','sun',660,780)[0].over,false);
  assert.deepEqual(cost('victoria','sun',660,780),[500,300,300,300,300]);
});
test('St John’s matches active zones and splits at 18:00',()=>{
  const rows=estimate('st-johns','weekday',960,1110);
  assert.equal(rows.length,43);
  assert.equal(rows.find(r=>r.name.startsWith('1392')).cents,200);
  assert.equal(rows.find(r=>r.name.startsWith('1305')).cents,350);
  assert(!rows.some(r=>/^139[49]/.test(r.name)));
});
test('Fredericton distinguishes half-hour units and duration limits',()=>{
  assert.deepEqual(cost('fredericton','weekday',600,630),[150,125,125,100]);
  assert.deepEqual(estimate('fredericton','weekday',600,690).map(r=>r.over),[true,true,false,false]);
});
test('Winnipeg includes free time only outside hospital areas and handles an extension',()=>{
  assert.deepEqual(cost('winnipeg','sat',600,780),[175,275,825]);
  const row=estimate('winnipeg','weekday',600,750)[0];
  assert(!row.over);assert.match(row.notes.join(' '),/extension/);
  assert(estimate('winnipeg','weekday',600,751)[0].over);
});
test('Regina closes at five and Saskatoon charges app minimums and fees',()=>{
  assert.deepEqual(cost('regina','weekday',960,1080),[250,150]);
  assert.deepEqual(cost('saskatoon','weekday',510,570),[125,140]);
  assert.deepEqual(cost('saskatoon','sat',540,541),[25,65]);
  assert.deepEqual(cost('saskatoon','sat',540,721),[754,830]);
  assert.deepEqual(cost('saskatoon','sat',450,480),[0,0]);
});
test('confirmed free holidays waive payment and invalid intervals fail',()=>{
  for(const k of Object.keys(cities).slice(1)){
    assert(cost(k,'holiday',600,720).every(x=>x===0));
    assert.throws(()=>estimate(k,'weekday',720,600));
  }
});
