// owner review 2026-12-14: a save that waited (sign-in down / offline) is MERGED with the server copy — only this device's own changes are applied.
import test from 'node:test';
import A from 'node:assert/strict';
import { between } from './lib.mjs';

const code = between('function obxMerge(c,d,base,mine,srv)', 'm.forEach(x=>{const k=obxK(x);if(seen.has(k))return;if(b&&BM.has(k))return;out.push(x)});return out}');
const { obxMerge } = new Function(code + '\nreturn {obxMerge};')();
const J = JSON.stringify, P = JSON.parse;

test('merge keeps other devices\' work and applies only this device\'s changes', () => {
  const L=(a)=>({j:J(a)});
  // list: device added e2 while offline; meanwhile Ghada added e3 and edited e1 → keep both
  let base=L([{id:1,a:10},{id:2,a:5}]),mine=L([{id:1,a:10},{id:2,a:5},{id:9,a:7}]),srv=L([{id:1,a:11},{id:2,a:5},{id:3,a:4}]);
  A.deepStrictEqual(P(obxMerge('costs','exg',base,mine,srv).j),[{id:1,a:11},{id:2,a:5},{id:3,a:4},{id:9,a:7}]);
  // device deleted id2 & edited id1 amount; server unchanged for those + added id3
  mine=L([{id:1,a:99}]);srv=L([{id:1,a:10},{id:2,a:5},{id:3,a:4}]);
  A.deepStrictEqual(P(obxMerge('costs','exg',base,mine,srv).j),[{id:1,a:99},{id:3,a:4}]);
  // server deleted id2 while device didn't touch it → stays deleted
  mine=L([{id:1,a:10},{id:2,a:5}]);srv=L([{id:1,a:10}]);
  A.deepStrictEqual(P(obxMerge('costs','exg',base,mine,srv).j),[{id:1,a:10}]);
  // supplier: device added a payment to supplier s1's ledger l; server added a purchase to same supplier
  base=L([{id:'s1',n:'x',l:[{ts:'a',a:1}]}]);mine=L([{id:'s1',n:'x',l:[{ts:'a',a:1},{ts:'b',a:2}]}]);srv=L([{id:'s1',n:'x',l:[{ts:'a',a:1},{ts:'c',a:3}]}]);
  A.deepStrictEqual(P(obxMerge('costs','sup',base,mine,srv).j),[{id:'s1',n:'x',l:[{ts:'a',a:1},{ts:'c',a:3},{ts:'b',a:2}]}]);
  // NTF object: device set key k1, server set k2 → both
  base={j:J({a:1})};mine={j:J({a:1,k1:{ts:1}})};srv={j:J({a:1,k2:{ts:2}})};
  A.deepStrictEqual(P(obxMerge('costs','ntf',base,mine,srv).j),{a:1,k2:{ts:2},k1:{ts:1}});
  // seq: counters take larger
  base={j:J({i:10,o:5})};mine={j:J({i:11,o:5})};srv={j:J({i:12,o:6})};
  A.deepStrictEqual(P(obxMerge('costs','seq',base,mine,srv).j),{i:12,o:6});
  // booking: device added a payment; office edited the bride name
  base={id:'b',gn:'x',bn:'y',pays:[{no:'R1',a:5}]};mine={id:'b',gn:'x',bn:'y',pays:[{no:'R1',a:5},{no:'R2',a:3}]};srv={id:'b',gn:'x',bn:'z',pays:[{no:'R1',a:5}]};
  A.deepStrictEqual(obxMerge('bookings','b',base,mine,srv),{id:'b',gn:'x',bn:'z',pays:[{no:'R1',a:5},{no:'R2',a:3}]});
  // new doc (no server copy) → mine
  A.deepStrictEqual(obxMerge('bookings','n',null,{id:'n'},null),{id:'n'});
  // no base (device never saw server) → device items added, nothing of server removed
  A.deepStrictEqual(P(obxMerge('costs','exg',null,L([{id:9}]),L([{id:1}])).j),[{id:1},{id:9}]);
});
