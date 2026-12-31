// ---------- state ----------
const KEY='bridge-coach-1',$=i=>document.getElementById(i);
const S={app:'bridge',t:0,tab:'plan',sys:'sa',stage:0,lesson:0,step:0,kind:'open',idx:{},done:{},right:{},mine:[],mode:'easy',style:0,warn:true,coach:true,four:true,talk:true,on:'',board:0,game:null,log:{hands:{easy:0,full:0},made:{},score:0},summary:{}};
let V=null,run=0,busy=false,net=null,saveT=0,dirty=false,choice=null,G=null,Q=null,hintN=0,ctl=null,talkCtl=null,sel=null;
async function send(leaving){clearTimeout(saveT);dirty=false;
  try{const r=await fetch('api/progress',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(S),keepalive:!!leaving});await r.text();if(!r.ok)throw 0}
  catch(e){dirty=true;clearTimeout(saveT);saveT=setTimeout(()=>send(),10000)}}
addEventListener('pagehide',()=>{if(dirty)send(true)});
function save(){S.t=Date.now();const p=steps();S.summary={updated:new Date().toISOString(),stage:STAGES[S.stage],biddingSystem:SYSN[S.sys],stageProgress:p.filter(isDone).length+' of '+p.length,nextTask:(nextTask()||[]).at(-1)||'Stage complete',handsPlayed:S.log.hands.easy+S.log.hands.full,totalScore:S.log.score};
  try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}dirty=true;clearTimeout(saveT);saveT=setTimeout(()=>send(),700)}
// The plan gets a few extra lessons when the Greek federation system is chosen.
function steps(){const p=PLAN[S.stage][1];return S.sys=='gr'?[...PLAN_GR[S.stage],...p]:p}
const SYSN={sa:'Standard American (generic)',gr:'Greek federation (ΕΟΜ yellow card)'},sysSel=i=>`<label>Bidding system<select id="${i}">${Object.entries(SYSN).map(([k,t])=>`<option value="${k}" ${k==S.sys?'selected':''}>${t}</option>`).join('')}</select></label>`;
const stepOf=st=>S.sys=='gr'&&st.gr?{...st,...st.gr}:st;
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),wait=t=>new Promise(r=>setTimeout(r,t));
const say=(h,c='')=>{$('say').innerHTML=c?`<span class="${c}">${h}</span>`:h},talk=h=>{$('talk').innerHTML=h};
const SY=['♣','♦','♥','♠'].map(x=>x+'\uFE0E'),sy=s=>`<span class="s${s}">${SY[s]}</span>`;
const callHtml=c=>c=='P'?'Pass':c=='X'?'Double':c=='XX'?'Redouble':lvl(c)+(str(c)==4?'NT':sy(str(c))),cardHtml=c=>`<b>${rk(c)==8?10:RANK[rk(c)]}${sy(su(c))}</b>`;
const callText=c=>c=='P'?'pass':c=='X'?'double':c=='XX'?'redouble':`${lvl(c)} ${SONE[str(c)]}${lvl(c)>1&&str(c)<4?'s':''}`;
const conHtml=k=>`${k.level}${k.strain==4?'NT':sy(k.strain)}${k.dbl==1?' doubled':k.dbl==2?' redoubled':''}`;

// ---------- engine worker ----------
const W=new Worker('worker.js'),jobs={};let wid=0;W.onmessage=e=>{const j=jobs[e.data.i];delete jobs[e.data.i];if(e.data.x)j.no(Error(e.data.x));else j.ok(e.data.r)};
W.onerror=()=>say('The card engine could not start in this browser. Lessons still work.','bad');
const ask1=(what,a)=>new Promise((ok,no)=>{jobs[++wid]={ok,no};W.postMessage({i:wid,what,a})});

// ---------- table ----------
// V: {hands:[..], show:[..], trick:[{seat,c}], calls, dealer, turn, legal:[cards], click, info, note, names}
function card(c,o=''){return`<span class="card s${su(c)} ${o}"><b>${rk(c)==8?10:RANK[rk(c)]}</b><i>${SY[su(c)]}</i></span>`}
function fan(seat){
  const h=V.hands[seat]||[];if(!h.length)return'';
  if(!V.show[seat])return`<div class="back" aria-label="${SEAT[seat]} has ${h.length} hidden cards">${h.length} cards</div>`;
  const tr=V.trump,ord=[3,2,1,0].sort((a,b)=>(b==tr)-(a==tr)||[3,2,0,1].indexOf(a)-[3,2,0,1].indexOf(b)),sorted=ord.flatMap(s=>h.filter(c=>su(c)==s).sort((a,b)=>b-a));
  if(seat%2)return`<div class="side">${ord.map(s=>`<div>${sy(s)} ${h.filter(c=>su(c)==s).sort((a,b)=>b-a).map(c=>rk(c)==8?10:RANK[rk(c)]).join(' ')||'–'}</div>`).join('')}</div>`;
  const live=V.click&&V.turn==seat;
  return`<div class="fan">${sorted.map(c=>{const ok=live&&(!V.legal||V.legal.includes(c)),n=cardName(c);return ok?`<button data-card="${c}" aria-label="${n}" class="${V.mark==c?'mark':''}">${card(c)}</button>`:`<span class="slot ${live?'dim':''}">${card(c,V.mark==c?'mark':'')}</span>`}).join('')}</div>`}
function auctionHtml(calls,dealer){
  const pad=(dealer+1)%4,cells=[];for(let i=0;i<pad;i++)cells.push('<td></td>');calls.forEach((c,i)=>cells.push(`<td><button data-call="${i}" aria-label="${SEAT[(dealer+i)%4]}: ${callText(c)}. Explain">${callHtml(c)}</button></td>`));
  if(V.asking)cells.push('<td class="now">?</td>');let r='';for(let i=0;i<cells.length||i<4;i+=4)r+=`<tr>${[0,1,2,3].map(j=>cells[i+j]||'<td></td>').join('')}</tr>`;
  return`<table class="auc"><thead><tr><th>West</th><th>North</th><th>East</th><th>South</th></tr></thead><tbody>${r}</tbody></table>`}
function draw(){
  const t=$('table'),mid=V.calls?auctionHtml(V.calls,V.dealer):`<div class="trick">${[0,1,2,3].map(s=>{const x=(V.trick||[]).find(q=>q.seat==s);return`<div class="t${s}">${x?card(x.c,V.win==s?'mark':''):V.turn==s?'<span class="wait"></span>':''}</div>`}).join('')}</div>`;
  const nm=s=>`<div class="nm ${V.turn==s?'on':''}">${V.names?.[s]||SEAT[s]}</div>`;
  t.className=S.four?'four':'';t.innerHTML=`<div class="N">${nm(0)}${fan(0)}</div><div class="W">${nm(3)}${fan(3)}</div><div class="C">${mid}</div><div class="E">${nm(1)}${fan(1)}</div><div class="Sx">${fan(2)}${nm(2)}</div>`;
  $('mat').innerHTML=V.info||''}
const blank=x=>({hands:[[],[],[],[]],show:[1,1,1,1],trick:[],turn:-1,...x});
$('table').onclick=e=>{const b=e.target.closest('[data-card]');if(b&&V.click){V.click(+b.dataset.card);return}
  const q=e.target.closest('[data-call]');if(q){const i=+q.dataset.call,r=readAuction(V.calls.slice(0,i+1),V.dealer).hist[i];say(`<b>${SEAT[r.seat]}: ${callHtml(r.call)}</b>. ${esc(r.rule.why||'')}`)}};

// ---------- plan ----------
const solvedN=k=>S.right[k]||0;
const made=s=>Object.entries(S.log.made).reduce((n,[k,v])=>+k>=s?n+v:n,0);
const have=x=>x[0]=='p'?[solvedN(x[1]),PRAC[x[1]]?Math.min(x[2],PRAC[x[1]].length):x[2]]:x[0]=='h'?[S.log.hands[x[1]]||0,x[2]]:x[0]=='m'?[made(x[1]),x[2]]:null;
const isDone=x=>x[0]=='l'?!!S.done['l'+x[1]]:have(x)[0]>=have(x)[1];
const nextTask=()=>steps().find(x=>!isDone(x));
function start(x){if(x[0]=='l'){S.lesson=x[1];S.step=0;go('learn')}else if(x[0]=='p'){S.kind=x[1];go('prac')}else{if(x[0]=='h')S.mode=x[1];else S.style=x[1];S.game=null;go('play')}}
function planView(){
  const P=[PLAN[S.stage][0],steps()],n=nextTask(),d=P[1].filter(isDone).length;
  $('panel').innerHTML=`<h2>Your training plan</h2><label>Your level<select id="stage">${STAGES.map((p,i)=>`<option value="${i}" ${i==S.stage?'selected':''}>${p}</option>`).join('')}</select></label><div style="height:12px"></div>${sysSel('sys')}<p style="margin-top:12px">${P[0]}</p>
  <div class="bar" role="img" aria-label="${d} of ${P[1].length} steps done"><i style="width:${d/P[1].length*100}%"></i></div><p class="note">${d} of ${P[1].length} steps done</p>
  <div class="row">${n?`<button class="go" id="cont">${d?'Continue':'Start here'}: ${esc(n.at(-1))}</button>`:S.stage<4?'<button class="go" id="up">Move up to the next level</button>':'<p>You have finished the whole plan. Keep playing and reviewing.</p>'}</div>
  <ul class="list">${P[1].map((x,i)=>`<li><button data-task="${i}" ${x==n?'aria-current="true"':''}><span>${esc(x.at(-1))}</span>${isDone(x)?'<i>Done</i>':have(x)&&have(x)[0]?`<span class="note">${have(x).join(' of ')}</span>`:''}</button></li>`).join('')}</ul>`;
  V=blank({hands:LESSONS[0][2][0].hands.map(HD),show:[0,0,1,0],names:['North, your partner','East','South, you','West'],info:`Hands played: ${S.log.hands.easy+S.log.hands.full}. Total score: ${S.log.score}.`});draw()}

// ---------- lessons ----------
function boxHtml(calls,dealer){const a=auction(calls,dealer);return`<div class="box">${[1,2,3,4,5,6,7].map(l=>[0,1,2,3,4].map(s=>{const c=mk(l,s);return`<button data-bid="${c}" ${a.legal(c)?'':'disabled'} aria-label="${callText(c)}">${callHtml(c)}</button>`}).join('')).join('')}</div><div class="row three"><button data-bid="P">Pass</button><button data-bid="X" ${a.legal('X')?'':'disabled'}>Double</button><button data-bid="XX" ${a.legal('XX')?'':'disabled'}>Redouble</button></div>`}
const handLine=h=>{const x=info(h);return`${x.hcp} points, shape ${x.len.slice().reverse().join('-')}`};
function learnView(){
  const[name,st0,parts]=LESSONS[S.lesson],st=stepOf(parts[S.step]);sel=null;Q=null;let ok=st.g=='info';
  const finish=t=>{ok=true;say(t||st.ok||'Right.','good');if(S.step==parts.length-1){S.done['l'+S.lesson]=1;save()}panel()};
  const panel=()=>{
    let mid='';if(!ok){if(st.g=='choice')mid=`<div class="opts">${st.o.map((o,i)=>`<button data-opt="${i}">${esc(o)}</button>`).join('')}</div>`;if(st.g=='num')mid=`<div class="row">${numOpts(hcpOf(HD(st.hand))).map(n=>`<button data-num="${n}">${n}</button>`).join('')}</div>`;if(st.g=='call')mid=boxHtml(V.calls,V.dealer)}
    $('panel').innerHTML=`<h2>${name}</h2><p>${st.t}</p>${mid}<div class="row">${ok?`<button class="go" id="lnext">${S.step<parts.length-1?'Next step':'Back to my plan'}</button>`:''}<button id="lagain">${ok&&st.g!='info'?'Do it again':'Reset'}</button>${!ok&&st.g!='choice'&&st.g!='num'?'<button id="lshow">Show me</button>':''}<span class="note mid">Step ${S.step+1} of ${parts.length}</span></div>
    ${STAGES.map((p,g)=>`<details ${g==st0?'open':''}><summary>${p}</summary><ul class="list">${LESSONS.map((x,i)=>x[1]!=g||x[3]=='gr'&&S.sys!='gr'?'':`<li><button data-l="${i}" ${i==S.lesson?'aria-current="true"':''}><span>${x[0]}</span>${S.done['l'+i]?'<i>Done</i>':''}</button></li>`).join('')}</ul></details>`).join('')}<details><summary>Bridge words explained</summary><dl>${WORDS.map(w=>`<dt>${w[0]}</dt><dd>${w[1]}</dd>`).join('')}</dl></details><details><summary>Greek bridge words</summary><dl lang="el">${GREEK.map(w=>`<dt>${w[1]}</dt><dd lang="en">${w[0]}</dd>`).join('')}</dl></details>`;
    if($('lshow'))$('lshow').onclick=async()=>{if(st.g=='call')say(`The answer is <b>${callHtml(st.a)}</b>. ${st.ok}`);else if(st.g=='end'){const r=await ask1('solve',endArg());const b=bestOf(r);V.mark=b;draw();say(`Play the ${cardHtml(b)}.`)}else{V.mark=CD(st.a[0]);draw();say(`Play the ${cardHtml(V.mark)}.`)}}};
  Q={num:n=>{const a=hcpOf(HD(st.hand));n==a?finish(`${a}. ${st.ok}`):say(`${n} is not it. Ace 4, king 3, queen 2, jack 1.`,'bad')},
    opt:i=>i==st.a?finish():say('Not quite. Read the question once more and try another answer.','bad'),
    bid:c=>c==st.a?finish(`<b>${callHtml(c)}</b>. ${st.ok}`):say(`<b>${callHtml(c)}</b> is not the best choice here. Count your points and look at your longest suits.`,'bad')};
  if(st.g=='end')startEnd(st.e.map(HD),st.trump,st.l,st.go,()=>finish(),()=>panel());
  else if(st.g=='call'){const c=st.c?st.c.split(' '):[],d=st.d??((2-c.length%4+4)%4);V=blank({hands:[[],[],HD(st.hand),[]],calls:c,dealer:d,asking:true,info:handLine(HD(st.hand))+'. Tap a bid on the table to see what it means.'});draw()}
  else if(st.g=='trick'||st.g=='lead'){const tk=(st.trick||[]).map(CD),n=tk.length,h=HD(st.hand),dm=st.dummy?HD(st.dummy):[],ds=n==1?3:n?1:0;
    V=blank({hands:[0,1,2,3].map(s=>s==2?h:s==ds&&dm.length?dm:[]),trick:tk.map((c,i)=>({seat:(2-n+i+4)%4,c})),turn:2,trump:st.trump,info:`Trumps: ${st.trump==4?'none':SNAME[st.trump]}`,
      click:c=>{if(!follow(h,tk).includes(c)){say('You must follow suit if you can.','bad');return}if(st.a.map(CD).includes(c)){V.trick.push({seat:2,c});V.hands[2]=h.filter(x=>x!=c);V.click=null;V.turn=-1;draw();finish()}else say(`The ${cardHtml(c)} is legal, but there is a better card.`,'bad')}});draw()}
  else{V=blank({hands:(st.hands||[]).length?[0,1,2,3].map(s=>st.hands[s]?HD(st.hands[s]):[]):st.hand?[[],[],HD(st.hand),[]]:[[],[],[],[]]});draw()}
  if(st.g=='info'&&S.step==parts.length-1){S.done['l'+S.lesson]=1;save()}
  panel()}
const numOpts=n=>{const o=new Set([n]);while(o.size<5)o.add(Math.max(0,n+(Math.random()*9|0)-4));return[...o].sort((a,b)=>a-b)};

// ---------- endings: all cards visible, the defenders play perfectly ----------
let EN=null;const endArg=()=>({hands:EN.hands,trump:EN.k.strain,leader:EN.leader,trick:EN.trick});
const bestOf=r=>{const m=Math.max(...Object.values(r));return Object.keys(r).map(Number).filter(c=>r[c]==m).sort((a,b)=>rk(a)-rk(b))[0]};
function startEnd(hands,trump,leader,goal,win,lose){
  EN=newPlay(hands,{level:1,strain:trump,declarer:2,dbl:0});EN.leader=leader;const id=run,n0=hands[0].length;let first=null;
  const info=()=>`Trumps: ${trump==4?'none':SNAME[trump]}. Win ${goal} of ${n0} tricks. You have ${EN.won[0]}, they have ${EN.won[1]}.`;
  const paint=(tk,w)=>{V=blank({hands:EN.hands,trump,trick:tk||EN.trick.map((c,i)=>({seat:(EN.leader+i)%4,c})),turn:tk?-1:toPlay(EN),win:w,info:info(),names:['North, yours','East','South, you','West']});const s=toPlay(EN);if(!tk&&s%2==0){V.click=play;V.legal=follow(EN.hands[s],EN.trick)}draw()};
  const after=async()=>{const t=EN.done.at(-1);if(!EN.trick.length&&t){paint(t.cards.map((c,i)=>({seat:(t.leader+i)%4,c})),t.win);await wait(1000);if(id!=run)return}
    if(EN.won[0]>=goal){paint();V.click=null;draw();win();return}
    if(EN.won[0]+EN.hands[toPlay(EN)].length+(EN.trick.length?0:0)<goal){V.click=null;draw();say(`Not this way: ${goal} tricks are out of reach now.${first?` The key was the first card, the ${cardHtml(first)}.`:''} Press Reset to try again.`,'bad');lose&&lose();return}
    paint();const s=toPlay(EN);if(s%2){const r=await ask1('solve',endArg());if(id!=run)return;await wait(450);if(id!=run)return;put(EN,bestOf(r));after()}};
  async function play(c){if(first===null){first=0;const r=await ask1('solve',endArg());if(id!=run)return;const b=bestOf(r);if(r[c]<Math.max(...Object.values(r)))first=b}V.click=null;put(EN,c);after()}
  after()}

// ---------- practice ----------
const TXT={open:'What do you open, or do you pass?',resp:'Partner opened. What do you answer?',rebid:'You opened. What is your second bid?',comp:'The opponents opened. What do you do?',conv:'Which bid fits the agreement?',lead:'You are on lead against this contract. Pick your card.'};
function makeQuiz(kind){
  for(let n=0;n<4000;n++){const h=deal(),d=Math.random()*4|0,c=[];let a;
    while(!(a=auction(c,d)).over){const s=suggest(c,d,h[a.turn]);if(a.turn==2&&kind!='lead'){const{hist,K}=readAuction(c,d),A=view(hist,K,d),bid=s.call!='P',mine=A.my.length,ps=A.ps.length,opp=A.first&&A.first.seat%2,tg=s.rule.tag||'',pt=A.ps.at(-1)?.rule.tag||'';let ok=false;
        if(kind=='open')ok=!A.first&&(bid||Math.random()<.12&&info(h[2]).hcp>7);
        if(kind=='resp')ok=A.first&&A.first.seat==0&&!mine&&!A.opp.length&&pt!='nt'&&(bid||Math.random()<.15);
        if(kind=='rebid')ok=A.first&&A.first.seat==2&&mine==1&&ps==1&&pt!='xfer'&&pt!='stay'&&(bid||Math.random()<.2);
        if(kind=='comp')ok=opp&&!mine&&(bid?Math.random()<.7:Math.random()<.05);
        if(kind=='conv')ok=/xfer|stay|quant|bw|ace|jac/.test(tg+' '+pt)||A.my[0]&&/xfer|stay/.test(A.my[0].rule.tag||'')&&mine==1;
        if(ok&&(kind!='conv'||bid||Math.random()<.3))return{hand:h[2],calls:[...c],d,a:s.call,why:s.why}}
      c.push(s.call)}
    if(kind=='lead'&&a.contract&&a.contract.declarer==1)return{hands:h,calls:c,d,k:a.contract}}return null}
const good=(k,first)=>{if(first)S.right[k]=(S.right[k]||0)+1;save()};
function kindSel(){const g=[['Bidding',0,5],['Card play',5,12],['Your own',12,13]];return`<label>What to practise<select id="kind">${g.map(([t,a,b])=>`<optgroup label="${t}">${KINDS.slice(a,b).map(([k,n])=>`<option value="${k}" ${k==S.kind?'selected':''}>${(t=>t[0].toUpperCase()+t.slice(1))(n.replace('Bidding: ',''))}${solvedN(k)?` (${solvedN(k)} right)`:''}</option>`).join('')}</optgroup>`).join('')}</select></label><div style="height:16px"></div>`}
function pracView(fresh){
  const k=S.kind,id=run;let first=true,open=true;hintN=0;say('');
  const panel=(title,text,mid,btn)=>{$('panel').innerHTML=kindSel()+`<h2>${title}</h2><p>${text}</p>${mid||''}<div class="row">${btn}</div>`};
  if(k[0]=='k'&&k.length==2){useSys('sa');const P=PRAC[k],i=(S.idx[k]||0)%P.length,z=P[i];V=blank({hands:z.h.map(HD),show:[0,0,1,0],calls:z.c.split(' '),dealer:z.d});const a=auction(V.calls,z.d);V.info=`You are declarer in ${conHtml(a.contract)}: ${a.contract.level+6} tricks needed.`;draw();
    panel(`Make ${conHtml(a.contract)}`,`You need ${a.contract.level+6} tricks. ${['','A careful player makes this one comfortably.','Simple rules of thumb fail here, but a good plan works.','Even strong players go down in this one sometimes.'][+k[1]]}`,'','<button class="go" id="kplay">Play it</button><button id="pnext">Skip</button>')
    +$('panel').insertAdjacentHTML('beforeend',`<p class="note">Contract ${i+1} of ${P.length}.</p>`);
    $('kplay').onclick=()=>{S.tab='play';nav();startGame({hands:z.h.map(HD),dealer:z.d,calls:z.c.split(' '),vul:'None',mode:'full',prac:k,n:i})};return}
  if(k[0]=='e'){const P=PRAC[k],i=(S.idx[k]||0)%P.length,z=P[i];const pn=t=>{panel(`Win ${z.g} of the last ${HD(z.h[0]).length} tricks`,'You see all the cards and play both South and North. The defenders make no mistakes. Only one start works.','',`<button class="${t?'go':''}" id="pnext">${t?'Next ending':'Skip'}</button><button id="ehint">Hint</button><button id="pagain">Reset</button>`);$('panel').insertAdjacentHTML('beforeend',`<p class="note">Ending ${i+1} of ${P.length}.</p>`);
      $('ehint').onclick=async()=>{first=false;if(toPlay(EN)%2)return;const b=bestOf(await ask1('solve',endArg()));if(hintN++%2){V.mark=b;draw();say(`Play the ${cardHtml(b)}.`)}else say(`Think about ${SNAME[su(b)]}. Press Hint again to see the card.`)}};
    pn(0);startEnd(z.h.map(HD),z.t,2,z.g,()=>{const w=!S.done[k+i];S.done[k+i]=1;good(k,first&&w);say(`Solved, with all ${z.g} tricks.${first?'':' You used help, so try it again another day.'}`,'good');pn(1)},()=>{first=false});return}
  let z;if(k=='mine'){if(!S.mine.length){V=blank({});draw();panel('No mistakes saved yet','Play a hand and press Review this hand. Bids and cards that could have been better are saved here.','','<button class="go" id="toplay">Play a hand</button>');return}z=S.mine[(S.idx.mine||0)%S.mine.length];useSys(z.sys);if(z.cards)return replayMine(z,panel)}
  else{V=V||blank({});z=makeQuiz(k);if(!z){say('No example found. Try again.','bad');return}}
  if(k=='lead')return leadQuiz(z,panel);
  V=blank({hands:[[],[],z.hand,[]],calls:z.calls,dealer:z.d,asking:true,info:handLine(z.hand)+'. Tap a bid on the table to see what it means.'});draw();
  const foot=d=>`<button class="${d?'go':''}" id="pnext">${d?'Next question':'Skip'}</button>${d?'':'<button id="bshow">Show answer</button>'}`;
  const paint=d=>{panel(k=='mine'?'Find a better bid':'Your call',k=='mine'?`Last time you chose ${callText(z.yours)}.`:TXT[k],d?'':boxHtml(z.calls,z.d),foot(d));if($('bshow'))$('bshow').onclick=()=>{open=false;say(`The system bid is <b>${callHtml(z.a)}</b>. ${esc(z.why)}`);paint(true)}};
  paint(false);Q={bid:c=>{if(!open)return;if(c==z.a){open=false;good(k,first);if(k=='mine')S.mine=S.mine.filter(m=>m!=z);say(`<b>${callHtml(c)}</b> is right. ${esc(z.why)}`,'good');V.calls=[...z.calls,c];V.asking=false;draw();paint(true)}
    else{const m=meaning2(z.calls,z.d,c);say(`<b>${callHtml(c)}</b> would mean: ${esc(m)}${first?' Try once more.':` The system bid is <b>${callHtml(z.a)}</b>. ${esc(z.why)}`}`,'bad');if(!first){open=false;paint(true)}first=false}}}}
const meaning2=(calls,d,c)=>readAuction([...calls,c],d).hist.at(-1).rule.why;
async function leadQuiz(z,panel){
  const id=run,g=newPlay(z.hands,z.k),{K}=readAuction(z.calls,z.d);V=blank({hands:z.hands,show:[0,0,1,0],calls:z.calls,dealer:z.d,turn:2,info:`East plays ${conHtml(z.k)}. You lead.`});
  const foot=d=>panel(`Lead against ${conHtml(z.k)}`,d?'Dummy would come down now. All four hands are shown, but the verdict only uses what you could know.':TXT.lead,'',`<button class="${d?'go':''}" id="pnext">${d?'Next question':'Skip'}</button>`);
  V.click=async c=>{V.click=null;V.mark=c;draw();say('Checking your lead against many possible layouts…');const r=await ask1('pick',{v:seen(g,2,K),n:60,ms:4000});if(id!=run)return;const me=r.list.find(x=>x.c==c),b=r.list[0],top=r.list.filter(x=>x.u>=b.u-.12),ok=me.u>=b.u-.25;
    good('lead',ok);V.show=[1,1,1,1];draw();const names=[...new Set(top.slice(0,3).map(x=>cardHtml(x.c)))].join(', ');
    say(ok?`The ${cardHtml(c)} is a good lead.${top.some(x=>x.c==c)?'':` The ${names} did very slightly better on average.`}`:`The ${cardHtml(c)} costs about ${(b.t-me.t).toFixed(1)} tricks on average. Better: ${names}. ${leadWhy(z.hands[2],z.k.strain,b.c)}`,ok?'good':'bad');foot(1)};
  draw();foot(0)}
function leadWhy(h,T,c){const g=h.filter(x=>su(x)==su(c)).sort((a,b)=>b-a);if(su(c)==T)return'A trump lead cuts down ruffs.';if(g.length==1)return'A singleton may give you a ruff.';if(g[0]==c&&g.includes(c-1))return'It is the top of touching cards, so it is safe and builds tricks.';if(g.length>3&&T==4)return'It comes from your longest suit, where small cards can become winners.';if(g.length==2)return'It is a short suit and gives little away.';return'It gives away the least.'}
async function replayMine(z,panel){const id=run,g=newPlay(z.h.map(HD),z.k);for(const c of z.cards)put(g,c);const s=toPlay(g),{K}=readAuction(z.calls,z.d);V=viewOf(g,z.calls,z.d);V.turn=s;V.legal=follow(g.hands[s],g.trick);
  const foot=d=>panel('Find a better card',`Contract ${conHtml(z.k)} by ${SEAT[z.k.declarer]}. Last time you played the ${cardHtml(z.yours)}.`,'',`<button class="${d?'go':''}" id="pnext">${d?'Next':'Skip'}</button>`);
  V.click=async c=>{V.click=null;V.mark=c;draw();say('Checking…');const r=await ask1('pick',{v:seen(g,s,K),n:50,ms:4000});if(id!=run)return;const me=r.list.find(x=>x.c==c),b=r.list[0];
    if(me.u>=b.u-.25){good('mine',true);S.mine=S.mine.filter(m=>m!=z);save();say(`The ${cardHtml(c)} is a good card here. It ${why(g,s,c)}.`,'good')}else say(`Still not it. The ${cardHtml(b.c)} does better: it ${why(g,s,b.c)}.`,'bad');foot(1)};draw();foot(0)}

// ---------- playing a hand ----------
const human=s=>s==2||s==0&&G.g&&G.g.k.declarer%2==0;
const vulText=v=>v=='None'?'Nobody is vulnerable':v=='Both'?'Both sides are vulnerable':v=='NS'?'You are vulnerable':'They are vulnerable';
async function newDeal(){const id=++run;useSys(S.sys);choice=null;S.board++;const b=S.board-1,dealer=b%4,vul=['None','NS','EW','Both'][(b+(b>>2))%4];
  if(S.mode=='easy'){say('Dealing…');for(let n=0,tried=0;n<6000;n++){let h=deal();if(hcpOf(h[0])+hcpOf(h[2])<23)continue;const c=[];let a;while(!(a=auction(c,2)).over)c.push(a.turn%2?'P':suggest(c,2,h[a.turn]).call);const k=a.contract;if(!k||k.level>4)continue;if(k.declarer==0){h=[h[2],h[3],h[0],h[1]]}const kk={...k,declarer:2,dbl:0};
      // Only deal contracts that can be made with a trick to spare.
      if(tried++<25){const r=await ask1('solve',{hands:h,trump:kk.strain,leader:3,trick:[]});if(id!=run)return;if(13-Math.max(...Object.values(r))<kk.level+7)continue}
      return startGame({hands:h,dealer:2,calls:null,vul:'None',mode:'easy',k:kk})}}
  startGame({hands:deal(),dealer,calls:[],vul,mode:'full'})}
function startGame(o){run++;busy=false;choice=null;hintN=0;say('');talk('');talkCtl?.abort();clearAns();S.game={h:o.hands.map(holding),d:o.dealer,c:o.calls,v:o.vul,m:o.mode,k:o.k||null,cards:[],sys:o.sys||(o.prac?'sa':S.sys),prac:o.prac,n:o.n,style:o.prac?2:S.style};save();loadGame()}
function loadGame(){const z=S.game;useSys(z.sys);G={hands:z.h.map(HD),g:null,z};const a=z.c?auction(z.c,z.d):null,k=z.k||a?.contract;G.K=z.c?readAuction(z.c,z.d).K:null;
  if(k&&(z.k||a.over)){G.g=newPlay(G.hands,k);for(const c of z.cards)put(G.g,c)}step()}
function viewOf(g,calls,d){const dm=ptn(g.k.declarer),op=g.done.length||g.trick.length,ns=g.k.declarer%2==0;return blank({hands:g.hands,trump:g.k.strain,show:[0,1,2,3].map(s=>s==2||op&&s==dm||s==0&&ns&&(op||g.k.declarer==0)),trick:g.trick.map((c,i)=>({seat:(g.leader+i)%4,c})),turn:toPlay(g),
  names:[0,1,2,3].map(s=>SEAT[s]+(s==2?', you':'')+(s==g.k.declarer?', declarer':s==dm?', dummy':'')),info:`${conHtml(g.k)} by ${SEAT[g.k.declarer]}. Your side has ${g.won[0]} trick${g.won[0]==1?'':'s'}, they have ${g.won[1]}. ${ns?`You need ${g.k.level+6}`:`You need ${8-g.k.level} to beat it`}.`})}
async function step(){
  const id=run,z=S.game;
  if(!G.g){                                                        // bidding
    const a=auction(z.c,z.d);G.K=readAuction(z.c,z.d).K;
    if(a.over){if(!a.contract){V=blank({hands:G.hands,calls:z.c,dealer:z.d,info:'Everybody passed.'});draw();z.over=1;playPanel();say('Everybody passed, so nobody scores. Deal again.');save();return}
      G.g=newPlay(G.hands,a.contract);const k=a.contract;say(`The contract is <b>${conHtml(k)}</b> by ${SEAT[k.declarer]}. ${k.declarer%2==0?`Your side needs ${k.level+6} tricks.`:`You defend, and need ${8-k.level} tricks to beat it.`}`);await wait(700);if(id!=run)return;return step()}
    V=blank({hands:G.hands,show:[0,0,1,0],calls:z.c,dealer:z.d,asking:true,turn:a.turn,info:`${handLine(G.hands[2])}. ${vulText(z.v)}. System: ${z.sys=='gr'?'Greek federation':'Standard American'}.`});draw();playPanel();
    if(a.turn!=2){await wait(500);if(id!=run)return;z.c.push(suggest(z.c,z.d,G.hands[a.turn]).call);save();return step()}return}
  const g=G.g;if(g.done.length==13)return finish();
  V=viewOf(g,z.c,z.d);const s=toPlay(g);busy=!human(s);
  if(human(s)){V.click=userCard;V.legal=follow(g.hands[s],g.trick)}draw();playPanel();
  if(!human(s)){const st=STYLE[s==0?Math.max(1,z.style):z.style],t=Date.now(),r=await ask1('pick',{v:seen(g,s,G.K),n:st.n,ms:st.ms||0});if(id!=run)return;await wait(Math.max(0,550-(Date.now()-t)));if(id!=run)return;commit(r.card)}}
async function commit(c){const g=G.g,id=run;V.click=null;put(g,c);S.game.cards.push(c);save();const t=g.done.at(-1);
  if(!g.trick.length&&t){const b=viewOf(g);V={...b,trick:t.cards.map((c,i)=>({seat:(t.leader+i)%4,c})),turn:-1,win:t.win};draw();playPanel();await wait(1150);if(id!=run)return}step()}
// Why a card is sensible, in words.
function why(g,s,c){
  const T=g.k.strain,tk=g.trick,n=tk.length,gone=new Set([...g.done.flatMap(t=>t.cards),...tk]),mineS=sideOf(s)==sideOf(g.k.declarer)?[...g.hands[s],...g.hands[ptn(s)]]:g.hands[s],boss=c=>{for(let r=rk(c)+1;r<13;r++){const x=su(c)*13+r;if(!gone.has(x)&&!mineS.includes(x))return false}return true};
  const out=T<4?13-[...Array(13).keys()].filter(r=>gone.has(T*13+r)||mineS.includes(T*13+r)).length:0;
  if(!n){if(su(c)==T)return out?'draws their trumps, so they cannot ruff your winners':'uses a trump winner';if(boss(c))return'is a sure winner now';const p=g.hands[ptn(s)].filter(x=>su(x)==su(c));if(sideOf(s)==sideOf(g.k.declarer)){if(p.some(x=>rk(x)>=9))return`leads towards the high ${SNAME[su(c)]} in the other hand`;return`works on ${SNAME[su(c)]}, to build extra winners or a ruff`}return`attacks in ${SNAME[su(c)]}, where your side may have tricks`}
  const w=winner(tk,T),win=winner([...tk,c],T)==n,part=(n-w)%2==0;
  if(su(c)!=su(tk[0]))return su(c)==T&&win?'ruffs, winning with a trump':part?'throws a card you do not need, because partner is winning':'throws a card you can spare';
  if(win)return n==3?'wins the trick as cheaply as possible':'wins the trick, or forces out a higher card';if(rk(c)>8)return part?'unblocks the suit under partner\'s winner':'cannot win here, and it leaves the suit free for the other hand';return part?'saves your high cards, because partner is already winning':'keeps your high cards for later'}
async function userCard(c){
  const g=G.g,s=toPlay(g),id=run;if(!V.legal.includes(c)){say(`You must follow suit: play one of your ${SNAME[su(g.trick[0])]}.`,'bad');return}
  hintN=0;V.click=null;
  if((S.warn||S.coach)&&V.legal.length>1){V.mark=c;draw();const r=await ask1('pick',{v:seen(g,s,G.K),n:14,ms:900});if(id!=run)return;const me=r.list.find(x=>x.c==c),b=r.list.find(x=>x.c==r.card)||r.list[0];
    if(me&&b&&r.list[0].u-me.u>=1.1&&r.list[0].t-me.t>=.4&&S.warn){say(`<b>Wait a moment.</b> The ${cardHtml(b.c)} looks better: it ${why(g,s,b.c)}.<div class="row in"><button class="go" data-c="0">Choose again</button><button data-c="1">Play the ${cardHtml(c)} anyway</button></div>`);const ok=await new Promise(r=>choice=r);choice=null;if(id!=run)return;say('');if(!ok)return step()}
    else if(S.coach&&me)say(r.list[0].u-me.u<.35?`The ${cardHtml(c)} is a good card. It ${why(g,s,c)}.`:`The ${cardHtml(c)} is playable. The ${cardHtml(b.c)} was a little better: it ${why(g,s,b.c)}.`,r.list[0].u-me.u<.35?'good':'')}
  commit(c)}
async function userBid(c){
  const z=S.game,id=run,a=auction(z.c,z.d);if(a.turn!=2||!a.legal(c)||choice)return;const s=suggest(z.c,z.d,G.hands[2]);
  if(s.call!=c){const m=meaning2(z.c,z.d,c);
    if(S.warn){say(`<b>Wait a moment.</b> ${callHtml(c)} means: ${esc(m)}<br>The system bid with your hand is <b>${callHtml(s.call)}</b>. ${esc(s.why)}<div class="row in"><button class="go" data-c="0">Choose again</button><button data-c="1">Bid ${callHtml(c)} anyway</button></div>`);const ok=await new Promise(r=>choice=r);choice=null;if(id!=run)return;say('');if(!ok)return}
    else if(S.coach)say(`You bid ${callHtml(c)}. The system prefers <b>${callHtml(s.call)}</b>. ${esc(s.why)}`)}
  else if(S.coach)say(`<b>${callHtml(c)}</b> is the system bid. ${esc(s.why)}`,'good');
  z.c.push(c);save();step()}
$('say').onclick=e=>{const b=e.target.closest('[data-c]');if(b&&choice)choice(+b.dataset.c)};
function playPanel(extra=''){
  const z=S.game,g=G?.g,bidding=z&&!g&&!z.over,my=bidding&&auction(z.c,z.d).turn==2,chk=(i,on,t)=>`<label class="chk"><input type="checkbox" id="${i}" ${on?'checked':''}>${t}</label>`;
  const fresh=!z||z.over;
  $('panel').innerHTML=`${extra}${my?`<h2>Your turn to bid</h2>${boxHtml(z.c,z.d)}`:bidding?'<h2>The others are bidding</h2>':g&&!z.over?`<h2>${conHtml(g.k)} by ${SEAT[g.k.declarer]}</h2>${z.c?`<details><summary>See the bidding</summary>${auctionHtml(z.c,z.d)}</details>`:''}`:''}
  <div class="row"><button id="new" class="${fresh?'go':''}">New deal</button>${fresh?'':`<button id="hint">Hint</button><button id="back">Take back</button>${g?'<button id="auto">Finish it for me</button>':''}`}</div>
  <div class="set"><label>Next deal<select id="mode"><option value="easy" ${S.mode=='easy'?'selected':''}>Without bidding</option><option value="full" ${S.mode=='full'?'selected':''}>Full bridge</option></select></label><label>Other players<select id="style">${STYLE.map((s,i)=>`<option value="${i}" ${i==S.style?'selected':''}>${s.t}</option>`).join('')}</select></label></div>
  ${sysSel('sys2')}<p class="note" style="margin-top:6px">A change applies from the next deal.</p>
  <h3>Help while you play</h3>${chk('warn',S.warn,'Warn me before a poor bid or card')}${chk('fb',S.coach,'Comment on my choices')}${chk('tk',S.talk,'Local AI comment after each hand')}${chk('four',S.four,'Four suit colours')}`}
async function finish(){
  const z=S.game,g=G.g,k=g.k,tr=g.won[sideOf(k.declarer)],sc=score(k,tr,z.v)*(k.declarer%2?-1:1),ok=tr>=k.level+6,ours=k.declarer%2==0,win=ours==ok,o=tr-k.level-6,id=run;
  V=blank({hands:g.orig,info:`${conHtml(k)} by ${SEAT[k.declarer]}: ${tr} tricks.`,names:viewOf(g).names});
  if(!z.over){z.over=1;z.sc=sc;if(!z.auto){S.log.hands[z.m]=(S.log.hands[z.m]||0)+1;S.log.score+=sc;if(ours&&ok){S.log.made[z.style]=(S.log.made[z.style]||0)+1;if(z.prac){const f=!S.done[z.prac+z.n];S.done[z.prac+z.n]=1;good(z.prac,f)}}}save()}
  const res=`${ours?'You':'They'} ${ok?`made ${conHtml(k)}${o?` with ${o} extra`:''}`:`went ${-o} down in ${conHtml(k)}`}`;
  draw();playPanel(`<h2>${res}</h2><p>Score: <b>${sc>0?'+':''}${sc}</b> for your side. <span id="par"></span></p><div class="row"><button id="rev" class="go">Review this hand</button><button id="same">Play it again</button>${z.prac?'<button id="kback">Next contract</button>':''}</div><div id="rv"></div>`);
  say(win?'Well played.':'Unlucky, or a chance to learn. Review the hand to find out.',win?'good':'');
  try{const t=await ask1('table',{hands:g.orig,dealer:z.d,vul:z.v});if(id!=run)return;const max=t.t[k.strain][k.declarer];z.max=max;if($('par'))$('par').textContent=`With all cards visible, ${SEAT[k.declarer]} could win ${max} tricks.`;
    if(S.talk&&!z.auto)tableTalk(id,res.replace(/<[^>]+>/g,''),max,tr)}catch(e){}}
async function review(){
  const id=run,z=S.game,g=G.g;say('Checking every card…');const r=await ask1('review',{hands:g.orig,k:g.k,cards:z.cards});if(id!=run)return;
  const bids=[];if(z.c&&!z.prac)z.c.forEach((c,i)=>{if((z.d+i)%4!=2)return;const s=suggest(z.c.slice(0,i),z.d,g.orig[2]);if(s.call!=c)bids.push({i,c,s})});
  const cs=r.map((x,i)=>({...x,i})).filter(x=>x.cost>0&&(x.seat==2||x.seat==0&&g.k.declarer%2==0));
  for(const b of bids)add({hand:g.orig[2],calls:z.c.slice(0,b.i),d:z.d,a:b.s.call,why:b.s.why,yours:b.c});
  function add(m){m.sys=z.sys;const key=JSON.stringify([m.calls,m.hand,m.cards]);if(!S.mine.some(q=>JSON.stringify([q.calls,q.hand,q.cards])==key))S.mine.unshift(m);S.mine=S.mine.slice(0,40)}
  // Only save a card as a mistake if a player who cannot see the hidden hands could have known better.
  const list=[];for(const x of cs){const q=newPlay(g.orig,g.k);for(const c of z.cards.slice(0,x.i))put(q,c);const p=await ask1('pick',{v:seen(q,x.seat,G.K),n:24,ms:1200});if(id!=run)return;const me=p.list.find(y=>y.c==x.card),b=p.list[0],fair=me&&b.u-me.u>=.6;list.push({...x,fair,b:fair?b.c:x.best[0],w:why(q,x.seat,fair?b.c:x.best[0]),n:q.done.length+1});if(fair)add({h:z.h,k:g.k,calls:z.c||[],d:z.d,cards:z.cards.slice(0,x.i),yours:x.card})}
  save();say('');$('rv').innerHTML=`<h3>Review</h3>${z.c&&!z.prac?`<p>${bids.length?'Bids that differ from the system:':'Your bidding followed the system.'}</p>${bids.length?`<ul class="list">${bids.map(b=>`<li><p>You bid <b>${callHtml(b.c)}</b>. The system says <b>${callHtml(b.s.call)}</b>: ${esc(b.s.why)}</p></li>`).join('')}</ul>`:''}`:''}
  <p>${list.length?'Cards that cost tricks:':'None of your cards cost a trick. Excellent.'}</p>${list.length?`<ul class="list">${list.map(x=>`<li><p>Trick ${x.n}: the ${cardHtml(x.card)} cost ${x.cost} trick${x.cost>1?'s':''}. ${x.fair?`Better: the ${cardHtml(x.b)}. It ${x.w}.`:'You could not know this without seeing the hidden cards, so it is not a mistake.'}</p></li>`).join('')}</ul>`:''}
  ${bids.length||list.some(x=>x.fair)?'<p class="note">Saved under Practice, My mistakes.</p>':''}`}

// ---------- local AI ----------
async function llm(task,prompt,{signal,onText,on}={}){const r=await fetch('api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({task,prompt,on}),signal});if(!r.ok)throw Error((await r.json().catch(()=>({}))).error||'HTTP '+r.status);
  const d=new TextDecoder(),rd=r.body.getReader();let t='';for(;;){const{done,value}=await rd.read();if(done)break;t+=d.decode(value,{stream:true});onText?.(t)}return{text:t.trim(),model:r.headers.get('X-Model')||''}}
async function tableTalk(id,res,max,tr){talkCtl?.abort();const ab=talkCtl=new AbortController(),tm=setTimeout(()=>ab.abort(),75e3);
  try{const r=await llm('quick',`You are a friendly bridge partner talking to a ${STAGES[S.stage].toLowerCase()}. The hand is over. Result: ${res}. Declarer won ${tr} tricks, and the best possible was ${max}. Say one short, warm sentence about this result. Do not mention any cards.`,{signal:ab.signal});if(id==run)talk(`<b>Partner says:</b> “${esc(r.text.replace(/\s+/g,' ').slice(0,220))}” <span class="note">${esc(r.model)}</span>`)}catch(e){}finally{clearTimeout(tm)}}
const ASKS={plan:['How should I practise each day?','What makes bridge hard at first?'],learn:['Explain this more simply','When does this come up in a game?'],prac:['How do I think about this?'],play:['What should I think about here?','What does the bidding tell me?','What is a good plan?']};
const clearAns=()=>{ctl?.abort();ctl=null;$('ans').textContent='';$('facts').innerHTML='';$('askb').disabled=false};
const words=c=>callText(c);
async function known(){
  const o=[],h=V?.hands?.[2]||[];if(S.tab=='plan'||S.tab=='learn')return o;
  if(h.length==13){const x=info(h);o.push(`You hold ${x.hcp} high-card points: ${[3,2,1,0].map(s=>x.len[s]+' '+SNAME[s]).join(', ')}${x.bal?', balanced':''}.`)}
  const calls=S.tab=='play'?S.game?.c:V.calls,d=S.tab=='play'?S.game?.d:V.dealer;
  if(calls?.length){const{hist}=readAuction(calls,d);for(const r of hist.filter(r=>r.call!='P').slice(-4))o.push(`${r.seat==2?'You':r.seat==0?'Partner':SEAT[r.seat]} bid ${words(r.call)}: ${r.rule.why||''}`)}
  if(S.tab=='play'&&G&&!S.game.over){const g=G.g;if(!g){const s=suggest(calls,d,G.hands[2]);if(auction(calls,d).turn==2)o.push(`The system bid for you now is ${words(s.call)}. ${s.why}`)}
    else{const T=g.k.strain,s=toPlay(g);o.push(`The contract is ${contractText(g.k)} by ${SEAT[g.k.declarer]}. Your side has ${g.won[0]} tricks, they have ${g.won[1]}.`);
      if(T<4){const dm=ptn(g.k.declarer),vis=new Set([...g.done.flatMap(t=>t.cards),...g.trick,...g.hands[2],...(V.show[0]?g.hands[0]:[]),...(V.show[dm]?g.hands[dm]:[])]);o.push(`${[...Array(13).keys()].filter(r=>!vis.has(T*13+r)).length} trumps are still hidden from you.`)}
      if(human(s)){const r=await ask1('pick',{v:seen(g,s,G.K),n:14,ms:900});o.push(`A good card now is the ${cardName(r.card)}: it ${why(g,s,r.card)}.`)}}}
  return o}
async function ask(q){if(!q.trim())return;const A=$('ans'),F=$('facts');clearAns();const me=ctl=new AbortController();A.textContent='Looking at the table…';$('askb').disabled=true;
  let k=[];try{k=await known()}catch(e){}if(me.signal.aborted)return;
  if(k.length)F.innerHTML=`<b>What the engine knows</b><ul>${k.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`;A.textContent='The local AI is writing…';
  const st=S.tab=='learn'?stepOf(LESSONS[S.lesson][2][S.step]):null,cx=st?`Lesson: ${LESSONS[S.lesson][0]}. ${st.t} ${st.g=='info'?'':'Do not give the answer away.'}`:S.tab=='prac'?`The learner is practising: ${KINDS.find(x=>x[0]==S.kind)[1]}. Do not give the answer away.`:S.tab=='plan'?`Next steps in the plan: ${steps().filter(x=>!isDone(x)).slice(0,4).map(x=>x.at(-1)).join('; ')}.`:'';
  const p=`You are a kind teacher of contract bridge, the card game. The bidding system is ${S.sys=='gr'?'the five-card major system of the Greek federation, similar to Standard American':'Standard American with five-card majors'}. The learner is South and a ${STAGES[S.stage].toLowerCase()}.\n${cx}\n${k.length?'Checked facts:\n- '+k.join('\n- ')+'\n':''}Question: ${q.slice(0,400)}\nAnswer in at most 80 words, in simple language, without markdown. Use only the facts above when you talk about this hand. Never invent cards or bids. End with one simple habit to remember.`;
  try{const r=await llm('coach',p,{signal:me.signal,on:S.on||undefined,onText:t=>{if(ctl==me)A.textContent=t}});if(ctl==me)A.innerHTML=esc(r.text)+`<br><span class="note">${esc(r.model)}, running on your Pi. Small models can be wrong; the engine's facts are checked.</span>`}
  catch(e){if(ctl==me)A.textContent=`The local AI did not answer (${e.message}).${k.length?' The engine facts above still hold.':''}`}if(ctl==me)$('askb').disabled=false}
async function status(){try{net=await(await fetch('api/status')).json();$('on').innerHTML=['cpu','hat'].map(b=>`<option value="${b}" ${(S.on||net.use.coach)==b?'selected':''}>${net[b].ok?esc(net[b].model):'Not available'}, on the ${net[b].label}</option>`).join('');$('net').innerHTML=net.cpu.ok||net.hat.ok?'':`<span class="bad">No local model is reachable. AI HAT: ${esc(net.hat.error)}. Processor: ${esc(net.cpu.error)}.</span>`}catch(e){$('net').textContent='The bridge server is not reachable.'}}

// ---------- wiring ----------
const TABS=[['plan','My plan'],['learn','Lessons'],['prac','Practice'],['play','Play']];
function nav(){$('nav').innerHTML=TABS.map(([k,t])=>`<button data-t="${k}" ${S.tab==k?'aria-current="page"':''}>${t}</button>`).join('');$('asks').innerHTML=ASKS[S.tab].map(q=>`<button data-q="${q}">${q}</button>`).join('')}
function go(t){run++;useSys(S.sys);choice=null;Q=null;busy=false;talkCtl?.abort();clearAns();S.tab=t;say('');talk('');nav();save();if(t=='plan')planView();else if(t=='learn')learnView();else if(t=='prac')pracView();else if(S.game&&!(S.game.over&&!S.game.cards.length))loadGame();else newDeal()}
$('nav').onclick=e=>{const b=e.target.closest('[data-t]');if(b)go(b.dataset.t)};$('asks').onclick=e=>{const b=e.target.closest('[data-q]');if(b)ask(b.dataset.q)};
$('askf').onsubmit=e=>{e.preventDefault();ask($('askq').value)};$('on').onchange=e=>{S.on=e.target.value;save()};
$('panel').onchange=e=>{const t=e.target,i=t.id;if(i=='stage'){S.stage=+t.value;S.warn=S.stage<3;S.mode=S.stage?'full':'easy';S.style=Math.max(0,S.stage-1);save();return go('plan')}if(i=='sys'||i=='sys2'){S.sys=t.value;save();if(i=='sys')go('plan');return}if(i=='kind'){S.kind=t.value;return go('prac')}if(i=='mode')S.mode=t.value;if(i=='style'){S.style=+t.value;if(S.game&&!S.game.prac)S.game.style=S.style}if(i=='warn')S.warn=t.checked;if(i=='fb')S.coach=t.checked;if(i=='tk')S.talk=t.checked;if(i=='four'){S.four=t.checked;draw()}save()};
$('panel').onclick=async e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset,i=b.id;
  if(d.bid){if(S.tab=='play')userBid(d.bid);else Q?.bid?.(d.bid)}else if(d.opt)Q.opt(+d.opt);else if(d.num)Q.num(+d.num);
  else if(d.call){const r=readAuction(S.game.c.slice(0,+d.call+1),S.game.d).hist.at(-1);say(`<b>${SEAT[r.seat]}: ${callHtml(r.call)}</b>. ${esc(r.rule.why||'')}`)}
  else if(d.task)start(steps()[+d.task]);else if(i=='cont')start(nextTask());else if(i=='up'){S.stage++;S.warn=S.stage<3;S.mode='full';S.style=S.stage-1;save();go('plan')}
  else if(d.l){S.lesson=+d.l;S.step=0;go('learn')}else if(i=='lagain')go('learn');else if(i=='lnext'){if(S.step<LESSONS[S.lesson][2].length-1){S.step++;go('learn')}else go('plan')}
  else if(i=='pnext'){S.idx[S.kind]=(S.idx[S.kind]||0)+1;if(PRAC[S.kind]){const n=PRAC[S.kind].length;for(let q=0;q<n&&S.done[S.kind+S.idx[S.kind]%n];q++)S.idx[S.kind]++}go('prac')}else if(i=='pagain')go('prac');else if(i=='toplay'){S.game=null;go('play')}
  else if(i=='kback'){S.kind=S.game.prac;S.idx[S.kind]=S.game.n+1;S.game=null;go('prac')}
  else if(i=='new')newDeal();else if(i=='same'){const z=S.game;startGame({hands:z.h.map(HD),dealer:z.d,calls:z.k?null:z.prac?z.c:[],vul:z.v,mode:z.m,sys:z.sys,k:z.k,prac:z.prac,n:z.n})}
  else if(i=='rev'){b.disabled=true;review()}
  else if(i=='hint'){const id=run,g=G.g;if(!g){const a=auction(S.game.c,S.game.d);if(a.turn!=2)return;const s=suggest(S.game.c,S.game.d,G.hands[2]);say(hintN++%2?`Bid <b>${callHtml(s.call)}</b>. ${esc(s.why)}`:`You have ${handLine(G.hands[2])}. ${s.call=='P'?'Is there really something worth saying?':'You have something to say.'} Press Hint again for the bid.`);return}
    const s=toPlay(g);if(!human(s)||!V.click)return;const r=await ask1('pick',{v:seen(g,s,G.K),n:24,ms:1200});if(id!=run||!V.click)return;V.mark=r.card;draw();say(`Try the ${cardHtml(r.card)}. It ${why(g,s,r.card)}.`)}
  else if(i=='back'){const z=S.game;choice=null;run++;busy=false;say('');const kd=G.g?.k;if(z.cards.length){const g=newPlay(G.hands,kd),mine=[];z.cards.forEach((c,i)=>{const s=toPlay(g);if(s==2||s==0&&kd.declarer%2==0)mine.push(i);put(g,c)});if(mine.length)z.cards=z.cards.slice(0,mine.at(-1));else z.cards=[]}
    else if(z.c&&!z.prac){let j=z.c.length-1;while(j>=0&&(z.d+j)%4!=2)j--;if(j>=0)z.c=z.c.slice(0,j)}save();loadGame()}
  else if(i=='auto'){run++;choice=null;const id=run,z=S.game,g=G.g;z.auto=1;say('Playing the rest…');while(g.done.length<13){const s=toPlay(g),r=await ask1('pick',{v:seen(g,s,G.K),n:8,ms:300});if(id!=run)return;put(g,r.card);z.cards.push(r.card)}save();finish()}
};
addEventListener('DOMContentLoaded',async()=>{let a=null,b=null;try{a=JSON.parse(localStorage.getItem(KEY))}catch(e){}try{b=await(await fetch('api/progress')).json()}catch(e){}
  const s=[a,b].filter(x=>x&&x.app=='bridge').sort((x,y)=>(y.t||0)-(x.t||0))[0];if(s)Object.assign(S,s);go(TABS.some(t=>t[0]==S.tab)?S.tab:'plan');status()});
