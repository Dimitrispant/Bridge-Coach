// Card play. `solve` sees all cards (double dummy). `pick` sees only what a player at the table sees.
let DD=null;
const holding=h=>[3,2,1,0].map(s=>h.filter(c=>su(c)==s).sort((a,b)=>b-a).map(c=>RANK[rk(c)]).join('')).join('.');
const toPbn=h=>'N:'+[0,1,2,3].map(i=>holding(h[i])).join(' ');
const D3=s=>s==4?4:3-s;                                            // our suit order to the solver's
// Tricks that the side to move can still take with each legal card. hands: what each seat still holds.
function solve(hands,trump,leader,trick){
  const a=[0,0,0],b=[0,0,0];trick.forEach((c,i)=>{a[i]=D3(su(c));b[i]=rk(c)+2});
  const r=DD.SolveBoardPBN({trump:D3(trump),first:leader,currentTrickSuit:a,currentTrickRank:b,remainCards:toPbn(hands)},-1,3,1),o={};
  for(let i=0;i<r.cards;i++){const s=3-r.suit[i];o[s*13+r.rank[i]-2]=r.score[i];for(let q=2;q<15;q++)if(r.equals[i]&1<<q)o[s*13+q-2]=r.score[i]}return o}
const ddTable=h=>{const t=DD.CalcDDTablePBN({cards:toPbn(h)});return{t:[0,1,2,3,4].map(s=>t.resTable[D3(s)]),raw:t}};
const parOf=(raw,dealer,vul)=>{const p=DD.DealerPar(raw,dealer,{None:0,Both:1,NS:2,EW:3}[vul]);return{score:p.score,contracts:p.contracts}};

// ---------- rules of thumb ----------
const bySuit=h=>[0,1,2,3].map(s=>h.filter(c=>su(c)==s).sort((a,b)=>b-a));
function leadCard(h,trump,like=-1,avoid=[]){
  const g=bySuit(h),v=[];for(let s=0;s<4;s++){const c=g[s],n=c.length;if(!n)continue;const r=c.map(rk),seq=r[0]>=8&&r[1]==r[0]-1,seq3=seq&&n>2&&r[2]>=r[1]-2;let card,val;
    if(trump==4){card=seq3?c[0]:n>3?c[3]:n>1&&r[0]<9?c[0]:c[n-1];val=n*2+(seq3?3:0)+(r[0]>8?1:0)+(s==like?6:0)-(avoid.includes(s)?5:0)}
    else{if(s==trump){card=c[n-1];val=n>2&&r[0]<9?2:-1}else{card=r[0]==12&&r[1]==11?c[0]:seq?c[0]:r[0]==12?c[0]:n==1?c[0]:n==2?c[0]:n>3?c[3]:c[n-1];val=(r[0]==12&&r[1]==11?8:seq?6:n==1?5:r[0]==12?0:r[0]==11&&n<4?1:3)+(s==like?6:0)-(avoid.includes(s)?3:0)}}
    v.push([val,card])}
  return v.sort((a,b)=>b[0]-a[0])[0][1]}
// v: {seat,hand,trick,leader,trump,dummy,dummyHand,played,declSide,like}
function thumb(v){
  const opts=follow(v.hand,v.trick);if(opts.length==1)return opts[0];const n=v.trick.length,T=v.trump,low=a=>[...a].sort((x,y)=>rk(x)-rk(y))[0],decl=sideOf(v.seat)==v.declSide;
  const gone=new Set([...v.played,...v.trick,...v.hand,...(v.dummyHand||[])]),boss=c=>{for(let r=rk(c)+1;r<13;r++)if(!gone.has(su(c)*13+r))return false;return true};
  if(!n){
    if(decl){const pd=v.partnerHand||[],our=[...v.hand,...pd],out=T<4?[...Array(13).keys()].filter(r=>!v.played.includes(T*13+r)&&!our.includes(T*13+r)).length:0,g=bySuit(v.hand);
      if(out&&g[T].length)return boss(g[T][0])?g[T][0]:low(g[T]);
      const win=v.hand.filter(c=>su(c)!=T&&boss(c)&&our.filter(x=>su(x)==su(c)).length>1);if(win.length)return win.sort((a,b)=>our.filter(x=>su(x)==su(a)).length-our.filter(x=>su(x)==su(b)).length)[0];
      const p=bySuit(pd),s=[0,1,2,3].filter(s=>g[s].length&&(s!=T||!out)).sort((a,b)=>(p[b].length+g[b].length)-(p[a].length+g[a].length))[0];return low(g[s??su(v.hand[0])])}
    const weak=v.dummyHand&&v.seat==(v.dummy+1)%4?[]:v.dummyHand?[0,1,2,3].filter(s=>v.dummyHand.filter(c=>su(c)==s&&rk(c)>9).length>1):[];
    const win=v.hand.filter(c=>su(c)!=T&&boss(c));if(v.played.length>36&&win.length)return win[0];return leadCard(v.hand,T,v.like,weak)}
  const w=winner(v.trick,T),mine=(n-w)%2==0,best=v.trick[w],same=su(opts[0])==su(v.trick[0]),beats=opts.filter(c=>winner([...v.trick,c],T)==n);
  if(!same){                                                       // cannot follow suit
    if(beats.length&&!(mine&&(n==3||rk(best)>9)))return low(beats);const no=opts.filter(c=>su(c)!=T),k=no.length?no:opts,g=bySuit(k).filter(a=>a.length).sort((a,b)=>b.length-a.length);return low(g[0].filter(c=>!boss(c)).length?g[0]:k)}
  if(n==3)return mine||!beats.length?low(opts):low(beats);
  if(n==1){const led=v.trick[0];if(rk(led)>=8&&beats.length&&rk(low(beats))==rk(led)+1)return low(beats);const top=beats.filter(boss);if(top.length&&(T<4||v.played.length>28))return low(top);return low(opts)}
  if(mine&&(rk(best)>=10||boss(best)))return low(opts);if(!beats.length)return low(opts);
  const hi=[...beats].sort((a,b)=>b-a);let c=hi[0];while(hi.includes(c-1)&&su(c-1)==su(c))c--;return c}

// ---------- imagining the hidden hands ----------
// known: cards each seat certainly holds now (null if hidden), left: how many cards each hidden seat has, gone: cards already seen from each seat
function sample(hidden,pool,left,voids,K,gone){
  const seats=hidden,allow=c=>seats.filter(s=>!voids[s][su(c)]);
  for(let tries=0,best=null,bs=99;;tries++){
    const cards=[...pool];for(let i=cards.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[cards[i],cards[j]]=[cards[j],cards[i]]}
    cards.sort((a,b)=>allow(a).length-allow(b).length);const h={};let room={...left},ok=true;for(const s of seats)h[s]=[];
    for(const c of cards){const a=allow(c).filter(s=>room[s]>0);if(!a.length){ok=false;break}let t=a.reduce((n,s)=>n+room[s],0)*Math.random(),s=a[0];for(const q of a){t-=room[q];if(t<=0){s=q;break}}h[s].push(c);room[s]--}
    if(ok){let bad=0;if(K)for(const s of seats){const x=info([...h[s],...gone[s]]),k=K[s];bad+=Math.max(0,k.lo-1-x.pts)+Math.max(0,x.hcp-k.hi);for(let u=0;u<4;u++)bad+=2*Math.max(0,k.min[u]-x.len[u])+Math.max(0,x.len[u]-k.max[u])}
      if(!bad)return h;if(bad<bs){bs=bad;best=h}}
    if(tries>=120&&best||tries>2000)return best}}
// v adds: known[seat] hands or null, left, voids, K, gone, won (tricks of the mover's side), goal (tricks the mover's side wants)
function pick(v,n,ms){
  const opts=follow(v.hand,v.trick),tip=thumb(v);if(opts.length==1||!n)return{card:opts.length==1?opts[0]:tip,list:[],n:0};
  const hidden=[0,1,2,3].filter(s=>!v.known[s]),seen=new Set([...v.played,...v.trick]);for(const h of v.known)if(h)for(const c of h)seen.add(c);
  const pool=[];for(let c=0;c<52;c++)if(!seen.has(c))pool.push(c);const sum={},end=Date.now()+ms;let k=0;for(const c of opts)sum[c]=[0,0];
  for(;k<n&&(k<3||Date.now()<end);k++){const h=hidden.length?sample(hidden,pool,v.left,v.voids,v.K,v.gone):{};if(!h)break;const all=[0,1,2,3].map(s=>v.known[s]||h[s]),r=solve(all,v.trump,v.leader,v.trick);
    for(const c of opts){sum[c][0]+=r[c];if(v.won+r[c]>=v.goal)sum[c][1]++}if(!hidden.length){k++;break}}
  if(!k)return{card:tip,list:[],n:0};
  const list=opts.map(c=>({c,t:sum[c][0]/k,p:sum[c][1]/k,u:sum[c][0]/k+4*sum[c][1]/k})).sort((a,b)=>b.u-a.u||rk(a.c)-rk(b.c)),top=list.filter(x=>x.u>=list[0].u-.1);
  return{card:(top.find(x=>x.c==tip)||top.sort((a,b)=>rk(a.c)-rk(b.c))[0]).c,list,n:k}}

// ---------- a hand in progress ----------
const newPlay=(hands,k)=>({hands:hands.map(h=>[...h]),orig:hands.map(h=>[...h]),k,leader:nxt(k.declarer),trick:[],done:[],won:[0,0],voids:[0,1,2,3].map(()=>[false,false,false,false])});
const toPlay=g=>(g.leader+g.trick.length)%4;
function put(g,c){const s=toPlay(g);if(g.trick.length&&su(c)!=su(g.trick[0]))g.voids[s][su(g.trick[0])]=true;g.hands[s]=g.hands[s].filter(x=>x!=c);g.trick.push(c);
  if(g.trick.length==4){const w=(g.leader+winner(g.trick,g.k.strain))%4;g.done.push({leader:g.leader,cards:g.trick,win:w});g.won[sideOf(w)]++;g.leader=w;g.trick=[]}}
// What the player at `seat` can see. K: what the bidding told everyone.
function seen(g,seat,K,like=-1){
  const d=ptn(g.k.declarer),opened=g.done.length||g.trick.length,decl=sideOf(seat)==sideOf(g.k.declarer),known=[null,null,null,null];known[seat]=g.hands[seat];if(opened)known[d]=g.hands[d];if(decl){known[d]=g.hands[d];known[g.k.declarer]=g.hands[g.k.declarer]}
  const need=g.k.level+6;return{seat,hand:g.hands[seat],trick:g.trick,leader:g.leader,trump:g.k.strain,dummy:d,dummyHand:known[d],partnerHand:decl?g.hands[ptn(seat)]:null,played:g.done.flatMap(t=>t.cards),declSide:sideOf(g.k.declarer),like,
    known,left:Object.fromEntries([0,1,2,3].map(s=>[s,g.hands[s].length])),voids:g.voids,K,gone:[0,1,2,3].map(s=>g.orig[s].filter(c=>!g.hands[s].includes(c))),won:g.won[sideOf(seat)],goal:decl?need:14-need}}
const STYLE=[{t:'1. Relaxed',n:0},{t:'2. Steady',n:6,ms:500},{t:'3. Strong',n:16,ms:1200},{t:'4. Expert',n:40,ms:3000}];
