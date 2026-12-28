import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const html=readFileSync(new URL('../crossroads-1866/index.html',import.meta.url),'utf8');
// Evaluate the game's actual inline code without launching its UI.
const script=html.match(/<script>\s*([\s\S]*?)<\/script>/)[1];
const startup=script.indexOf("$('resetProgress').onclick=");
assert.ok(startup>0);
const ctx={document:{getElementById:()=>({})},ResizeObserver:class{observe(){}},localStorage:{getItem:()=>null}};
vm.runInNewContext(script.slice(0,startup)+'globalThis.api={START,validGame,readGame,writeGame,SAVE_KEY,reportNews};\n}',ctx);
const {START,validGame,readGame,writeGame,SAVE_KEY,reportNews}=ctx.api;
const storage=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)}};
test('new game, result, policy, and report round-trip including chosen values',()=>{
 const s=storage(),g=START();assert.ok(writeGame(s,g));
 assert.deepEqual(JSON.parse(JSON.stringify(readGame(s).state)),JSON.parse(JSON.stringify(g)));
 g.ph='result';g.pick=1;assert.ok(writeGame(s,g));assert.equal(readGame(s).state.pick,1);
 g.ph='policy';g.p.land=12;assert.ok(writeGame(s,g));assert.equal(readGame(s).state.p.land,12);
 g.ph='report';g.rep={yrs:2,from:1866,avgR:10,avgG:1,avgPi:0,before:{g:10000,res:250,debt:0,price:100,tech:10,A:0,st:[40,50,0,35],inf:[35,5,0,0,0]},news:['report']};
 assert.ok(writeGame(s,g));assert.equal(readGame(s).state.rep.news[0],'report');
});
test('missing, corrupt, incompatible, invalid enum and non-finite state are rejected',()=>{
 const s=storage();assert.equal(readGame(s).state,null);
 for(const raw of ['{bad',JSON.stringify({version:2,state:START()}),JSON.stringify({version:1,state:{...START(),i:99}}),JSON.stringify({version:1,state:{...START(),tab:'bogus'}})]){
  s.setItem(SAVE_KEY,raw);assert.equal(readGame(s).state,null);
 }
 const g=START();g.e.price=Infinity;assert.equal(validGame(g),false);assert.equal(writeGame(s,g),false);
});
test('disabled or quota-exceeded storage never throws',()=>{
 const blocked={getItem(){throw Error('blocked')},setItem(){throw Error('quota')}};
 assert.equal(readGame(blocked).state,null);assert.equal(writeGame(blocked,START()),false);
});

test('stored report text cannot introduce HTML or event handlers',()=>{
 const raw='<img src=x onerror=alert(1)>';
 assert.ok(!reportNews(raw).includes('<img'));
 assert.ok(!reportNews('<b class="dn">'+raw+'</b>').includes('<img'));
});
