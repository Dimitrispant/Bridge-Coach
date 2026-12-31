importScripts('cards.js','bids.js','dds.js','play.js');
const ready=loadDds().then(m=>{DD=new Dds(m)});
const DO={pick:a=>pick(a.v,a.n,a.ms),solve:a=>solve(a.hands,a.trump,a.leader,a.trick),table:a=>{const t=ddTable(a.hands);return{t:t.t,par:parOf(t.raw,a.dealer||0,a.vul||'None')}},
  // cost of each card actually played, seeing all hands
  review:a=>{const g=newPlay(a.hands,a.k),o=[];for(const c of a.cards){const s=toPlay(g),r=solve(g.hands,g.k.strain,g.leader,g.trick),b=Math.max(...Object.values(r));o.push({seat:s,card:c,cost:b-r[c],best:Object.keys(r).filter(x=>r[x]==b).map(Number)});put(g,c)}return o}};
onmessage=async e=>{await ready;let r=null,x='';try{r=DO[e.data.what](e.data.a)}catch(q){x=String(q.message||q)}postMessage({i:e.data.i,r,x})};
