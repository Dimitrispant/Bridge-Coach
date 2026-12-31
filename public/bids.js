// Standard American bidding: five-card majors, strong 15-17 no trump, weak twos, Stayman, transfers, Jacoby 2NT, Blackwood, takeout and negative doubles.
// Each rule says what a call promises. The same rules choose bids and explain them.
// p points with length, h high-card points, q use support points for that suit, l suit lengths, f forcing (1 one round, 2 to game), art artificial.
// Two systems share these rules. 'sa' is generic Standard American. 'gr' follows the yellow convention card of the Hellenic Bridge Federation (yearbook 2024).
let SYS='sa';const useSys=x=>{SYS=x=='gr'?'gr':'sa'},GR=()=>SYS=='gr';
const ANY=()=>({lo:0,hi:37,min:[0,0,0,0],max:[13,13,13,13]});
const fits=(r,x)=>{
  if(r.p){const v=r.q!=null?x.sup(r.q):x.pts;if(v<r.p[0]||v>r.p[1])return false}
  if(r.h&&(x.hcp<r.h[0]||x.hcp>r.h[1]))return false;
  if(r.bal&&!x.bal)return false;
  if(r.l)for(const s in r.l)if(x.len[s]<r.l[s][0]||x.len[s]>r.l[s][1])return false;
  return!r.t||r.t(x)};
const M=[3,2],rng=(a,b)=>[Math.max(0,a),Math.max(0,b)];

function opening(add,A){
  const n=A.hist.length;
  add('2C','A very strong hand, 22 points or more. It says nothing about clubs, and partner must bid.',{p:[22,40],f:1,art:1,tag:'2C',t:x=>x.hcp>=22||x.pts>=24&&x.hcp>=20});
  add('2N','Balanced, 20 to 21 points.',{h:[20,21],bal:1,tag:'nt'});
  add('1N',GR()?'Balanced, 15 to 17 points. It may include a 5-card major.':'Balanced, 15 to 17 points.',{h:[15,17],bal:1,tag:'nt',t:x=>GR()||x.len[2]<5&&x.len[3]<5});
  const op=x=>x.hcp>=12||x.hcp>=11&&x.pts>=13||x.hcp>=10&&x.pts>=13&&x.shape[1]>=5;
  add('1S','At least 5 spades and an opening hand, about 12 to 21 points.',{p:[12,23],l:{3:[5,13]},t:x=>op(x)&&x.len[3]>=x.len[2]&&x.len[3]>=x.len[1]&&x.len[3]>=x.len[0]});
  add('1H','At least 5 hearts and an opening hand, about 12 to 21 points.',{p:[12,23],l:{2:[5,13]},t:x=>op(x)&&x.len[2]>=x.len[1]&&x.len[2]>=x.len[0]});
  add('1D','An opening hand without a 5-card major. Diamonds are the longer minor, usually 4 or more.',{p:[12,23],l:{1:[3,13]},t:x=>op(x)&&(x.len[1]>x.len[0]||x.len[1]==x.len[0]&&x.len[1]>=4)});
  add('1C','An opening hand without a 5-card major. At least 3 clubs.',{p:[12,23],l:{0:[3,13]},t:op});
  if(n<3){
    for(const s of M)add('4'+SUIT[s],`A long suit, 8 or more ${SNAME[s]}, and a weak hand. It takes away the opponents' room.`,{h:[5,10],l:{[s]:[8,13]},tag:'pre'});
    for(const s of[3,2,1,0])add('3'+SUIT[s],`A long suit, 7 ${SNAME[s]}, and a weak hand.`,{h:[5,10],l:{[s]:[7,13]},tag:'pre'});
    for(const s of[3,2,1])add('2'+SUIT[s],`A weak two: 6 ${SNAME[s]} and 5 to ${GR()?11:10} points.`,{h:[5,GR()?11:10],l:{[s]:[6,6]},tag:'weak',t:x=>x.good(s)});
  }
  add('P','Not enough to open.',{p:[0,12]});
}

function respond(add,A,o){
  const op=A.ps[0],c=op.call,s=str(c),L=lvl(c),tag=op.rule.tag,ov=o.over;       // ov: right-hand opponent bid or doubled
  const passed=A.hist.some(h=>h.seat==A.me&&h.call=='P');
  if(tag=='2C'&&GR()){
    for(const t of[3,2,1,0])add(mk(t>1?2:3,t),`A positive answer: 5 or more ${SNAME[t]} and at least 8 points. Forcing to game.`,{h:[8,40],l:{[t]:[5,13]},f:2,tag:'pos',t:x=>x.len[t]==x.shape[0]});
    add('2N','A positive answer: balanced, 8 to 10 points.',{h:[8,10],f:2,tag:'pos',t:x=>x.shape[3]>1})}
  if(tag=='2C'){add('2D',GR()?'Artificial: usually fewer than 8 points, or a hand that prefers to wait. It says nothing about diamonds.':'Waiting. It says nothing about diamonds, just keeps the auction open for partner to describe a strong hand.',{p:[0,40],art:1,f:1,tag:'wait'});return}
  if(tag=='nt'&&s==4){
    const b=L==2?20:15,g=25-b,i=23-b,u=L+1;
    if(!ov||A.last==c){
      add(mk(u,1),'A transfer: 5 or more hearts. Partner must bid hearts.',{p:[0,40],l:{2:[5,13]},art:1,f:1,tag:'xfer',to:2,t:x=>x.len[2]>=x.len[3]});
      add(mk(u,2),'A transfer: 5 or more spades. Partner must bid spades.',{p:[0,40],l:{3:[5,13]},art:1,f:1,tag:'xfer',to:3});
      add(mk(u,0),`Stayman: asks partner for a 4-card major. Promises a 4-card major and ${i} or more points.`,{p:[i,40],art:1,f:1,tag:'stay',t:x=>(x.len[2]==4||x.len[3]==4)&&x.shape[3]>=1&&!(x.shape[0]==4&&x.shape[3]==3)});
      if(GR()&&L==1){
        add('2S','A relay: partner must bid 3 clubs. You then pass with long clubs, or bid 3 diamonds with long diamonds.',{p:[0,7],art:1,f:1,tag:'rel',t:x=>Math.max(x.len[0],x.len[1])>=6});
        for(const t of[1,0])add('3'+SUIT[t],`Invites 3 no trump with 6 or more ${SNAME[t]}.`,{h:[6,9],l:{[t]:[6,13]},tag:'invm'})}
      if(GR())add('4C','Gerber: asks partner for aces. It says nothing about clubs.',{p:[33-b,40],art:1,f:1,tag:'ger',t:x=>x.shape[0]>5&&x.aces<4});
      if(L==1)add('2N','Invites game in no trump: 8 to 9 points, no 4-card major.',{p:[i,g-1],tag:'inv'});
      add('3N',L==1?'Enough for game: 10 to 15 points, no major suit to look for.':'Enough for game: 5 to 11 points.',{p:[g,30-b],tag:'so'});
      add('4N','Invites slam in no trump. It does not ask for aces here.',{p:[31-b,32-b],tag:'quant'});
      add('6N','Enough for a small slam: together at least 33 points.',{p:[33-b,37-b],tag:'so'});add('7N','Enough for a grand slam: together at least 37 points.',{p:[37-b,40],tag:'so'});
      add('P',`Not enough for game: fewer than ${i} points and no long major.`,{p:[0,i-1]});
    }else{add('3N','Enough for game.',{p:[g,15],t:x=>x.stop(o.os)});if(A.dbl==0)add('X','Penalty: most of the points belong to our side.',{h:[9,20],l:{[o.os]:[3,13]},tag:'pen'});for(const t of M)add(mk(A.cheap(t),t),`A long ${SONE[t]} suit, to play.`,{p:[6,14],l:{[t]:[5,13]},t:()=>A.cheap(t)<4});add('P','Nothing to add.',{p:[0,9]})}
    return}
  if(tag=='weak'||tag=='pre'){
    if(GR()&&L==2&&!ov)add('2N','Asks partner to describe the weak two. Interested in game.',{h:[14,18],art:1,f:1,tag:'ask2',t:x=>x.len[s]>=2});
    if(s>1&&L<4){add(mk(4,s),'Enough strength or trumps to try for game opposite a weak hand.',{p:[15,40],q:s,l:{[s]:[2,13]},tag:'so'});if(L==2)add(mk(3,s),'More trumps, not more points. It makes life harder for the opponents.',{p:[5,14],q:s,l:{[s]:[3,13]},tag:'so'})}
    else if(L==2)add(mk(3,s),'More trumps, to make life harder for the opponents.',{p:[5,14],q:s,l:{[s]:[3,13]},tag:'so'});
    if(L<4)add('3N','A strong balanced hand that expects nine tricks.',{h:[17,24],tag:'so',t:x=>[0,1,2,3].every(t=>t==s||x.stop(t))});
    add('P','Partner showed a weak hand, so game is unlikely.',{p:[0,17]});return}
  if(L!=1)return;
  const major=s>1,cs=t=>A.cheap(t);
  if(major&&GR()&&!ov&&!passed){
    add('3N','A strong raise: 12 to 15 points, 4 or more trumps, no singleton or void. It is not an offer to play in no trump.',{h:[12,15],l:{[s]:[4,13]},art:1,f:2,tag:'r3n',t:x=>x.shape[3]>1});
    add('2N','Balanced, 13 to 15 points. Forcing to game.',{h:[13,15],f:2,tag:'b13',t:x=>x.shape[3]>1&&x.len[s]<4});
    add(mk(4,s),'Trump support and a short suit: enough for game.',{p:[13,16],q:s,l:{[s]:[4,13]},tag:'so',t:x=>x.hcp<10})}
  if(major){
    if(!ov&&!GR())add('2N','Jacoby 2NT: a strong raise, 4 or more trumps and enough for game.',{p:[13,40],q:s,l:{[s]:[4,13]},f:2,art:1,tag:'jac',t:()=>!passed});
    add(mk(4,s),'At least 5 trumps and few points. A jump to game that also takes away room.',{h:[3,9],l:{[s]:[5,13]},tag:'so',t:x=>x.shape[3]<2});
    add(mk(3,s),'An invitation to game: good trump support and 10 to 12 points.',{p:[10,12],q:s,l:{[s]:[3,13]},tag:'inv',t:x=>x.len[s]>=4||passed||ov});
    add(mk(4,s),'Enough for game with trump support.',{p:[13,15],q:s,l:{[s]:[3,13]},tag:'so',t:x=>ov||x.len[s]==3&&x.shape[0]<5&&x.shape[3]>1});
    add(mk(2,s),'Trump support, 3 or more cards, and 6 to 9 points.',{p:[6,9],q:s,l:{[s]:[3,13]},tag:'raise'});
  }
  const suits=[0,1,2,3].filter(t=>t!=s&&t!=o.os);
  if(ov&&A.last!=c&&o.os<4){const un=M.filter(t=>t!=s&&t!=o.os);
    for(const t of un)if(cs(t)==1)add(mk(1,t),`${t==3&&un.length==1?'4':'5'} or more ${SNAME[t]} and at least 6 points. Forcing.`,{p:[6,40],l:{[t]:[5,13]},f:1});
    if(un.length&&A.level<3)add('X',`A negative double: about 6 or more points and 4 cards in ${un.map(t=>SNAME[t]).join(' or ')}. It asks partner to bid.`,{p:[6+(A.level-1)*2,40],l:Object.fromEntries(un.map(t=>[t,[un.length==1?4:3,13]])),f:1,tag:'neg',t:x=>un.some(t=>x.len[t]>=4)});
  }else{
    // one-level suits: longest first, up the line with four-card suits
    const one=suits.filter(t=>cs(t)==1);
    for(const t of one)add(mk(1,t),`4 or more ${SNAME[t]} and at least 6 points. Partner must bid again.`,{p:[6,40],l:{[t]:[4,13]},f:1,
      t:x=>one.every(u=>u==t||u==1&&x.hcp<10&&t>1||x.len[u]<x.len[t]||(x.len[u]==x.len[t]&&(x.len[t]>=5?t>u:t<u)))&&!(t==1&&x.hcp<10&&(x.len[2]>=4||x.len[3]>=4))&&!(x.pts>=11&&cs(0)==2&&x.len[0]>x.len[t]&&s!=0)});
  }
  for(const t of suits.filter(t=>cs(t)==2&&(t<s||ov)))add(mk(2,t),`A new suit at the two level: ${t==2?5:4} or more ${SNAME[t]} and at least ${passed||GR()?10:11} points. Partner must bid again.`,{[GR()?'h':'p']:[GR()?10:11,40],l:{[t]:[t==2||ov?5:4,13]},f:1,t:x=>suits.every(u=>u==t||cs(u)>2||x.len[u]<=x.len[t])});
  if(GR()&&!ov&&!passed){
    if(!major){add('3N','Balanced, 16 to 18 points.',{h:[16,18],tag:'so',t:x=>x.shape[3]>1});add('2N','Balanced, 13 to 15 points. Forcing to game.',{h:[13,15],f:2,tag:'b13',t:x=>x.shape[3]>1});add(mk(3,s),`An invitation: ${SNAME[s]} support and 11 to 12 points.`,{h:[11,12],l:{[s]:[4,13]},tag:'inv',rare:1})}
    else if(cs(0)==2)add('2C','At least 10 points. Usually 4 or more clubs, sometimes 3 when nothing else fits. Partner must bid again.',{h:[11,40],l:{0:[3,13]},f:1,rare:1})}
  if(!major){
    add(mk(3,s),`An invitation: 5 or more ${SNAME[s]} and 10 to 12 points.`,{p:[10,12],l:{[s]:[5,13]},tag:'inv',t:x=>!x.bal});
    add(mk(2,s),`Support for ${SNAME[s]}, 6 to 10 points, and no 4-card major.`,{p:[6,10],l:{[s]:[s?4:5,13]},tag:'raise'})}
  const st=x=>o.os==null||o.os>3||x.stop(o.os);
  add('3N','Balanced, enough for game: 13 to 16 points.',{h:[13,16],tag:'so',t:x=>st(x)&&x.shape[3]>1});
  if(!major||ov)add('2N','Balanced, 11 to 12 points. Invites game.',{h:[11,12],tag:'inv',t:x=>st(x)&&x.shape[3]>1});
  add('1N','6 to 10 points with no better bid available.',{p:[6,11],h:[6,10],t:st});
  if(!ov)for(const t of suits.filter(t=>cs(t)==2))add(mk(2,t),`A new suit: 4 or more ${SNAME[t]} and at least 11 points. Forcing.`,{p:[11,40],l:{[t]:[4,13]},f:1});
  add('P',ov?'Nothing useful to say.':'Fewer than 6 points.',{p:[0,ov?9:5]});
}

function rebid(add,A,o){
  const mine=A.my[0],s=str(mine.call),r=A.ps[0],c=r.call,rt=r.rule.tag,t0=isBid(c)?str(c):-1,L=isBid(c)?lvl(c):0,quiet=A.last==c||!isBid(c);
  if(mine.rule.tag=='2C'&&rt=='pos'){
    if(t0<4)add(mk(A.cheap(t0),t0),`Support for ${SNAME[t0]}. We are going to game at least.`,{l:{[t0]:[3,13]},f:2});
    add('6N','Enough for a small slam: together at least 33 points.',{h:[25,40],tag:'so'});if(A.cheap(4)==3)add('3N','Balanced, 22 to 24 points.',{h:[22,24],bal:1})}
  if(mine.rule.tag=='2C'){
    add('2N','Balanced, 22 to 24 points.',{h:[22,24],bal:1,tag:'2N22'});add('3N','Balanced, 25 to 27 points.',{h:[25,27],bal:1});
    for(const t of[3,2,1,0])add(mk(A.cheap(t),t),`A strong hand with 5 or more ${SNAME[t]}. Forcing to game.`,{p:[22,40],l:{[t]:[5,13]},f:2,t:x=>x.len[t]==x.shape[0]});return}
  if(mine.rule.tag=='nt'){
    const u=lvl(mine.call)+1;if(!quiet){add('P','I have described my hand already.',{p:[0,40]});return}
    if(rt=='xfer')add(mk(u,r.rule.to),'Completes the transfer, as partner asked.',{p:[0,40],tag:'done',art:1});
    if(rt=='stay'){add(mk(u,2),'4 hearts.',{l:{2:[4,5]},tag:'stA'});add(mk(u,3),'4 spades, and not 4 hearts.',{l:{3:[4,5],2:[0,3]},tag:'stA'});add(mk(u,1),'No 4-card major.',{l:{2:[0,3],3:[0,3]},art:1,tag:'stA'})}
    if(rt=='rel')add('3C','Completes the relay, as partner asked.',{p:[0,40],tag:'done',art:1});
    if(rt=='invm'){add('3N','Accepts: a good fit or a maximum.',{tag:'so',t:x=>x.hcp>=16||x.len[t0]>=3&&x.r3(t0)});add('P','Declines the invitation.',{})}
    if(rt=='ger')for(const[c,n,w]of[['4D',0,'No aces, or all four.'],['4H',1,'One ace.'],['4S',2,'Two aces.'],['4N',3,'Three aces.']])add(c,w,{art:1,tag:'gerA',n,t:x=>x.aces%4==n});
    if(rt=='inv'){add('3N','Accepts the invitation with 16 or 17 points.',{h:[16,17],tag:'so'});add('P','Declines the invitation with a minimum.',{h:[15,15]})}
    if(rt=='quant'){const m=u==2?17:21;add('6N','Accepts the slam invitation with a maximum.',{h:[m,m],tag:'so'});add('P','Declines the slam invitation.',{h:[m-2,m-1]})}
    if(rt=='so')add('P','Partner has chosen the contract.',{});return}
  if(rt=='ask2'&&quiet){add(mk(3,s),'A minimum weak two.',{h:[0,8],tag:'min2'});for(const t of[3,2,1,0])if(t!=s)add(mk(3,t),`A maximum weak two with a high card in ${SNAME[t]}.`,{h:[9,11],art:1,f:1,tag:'max2',t:x=>x.r3(t)});add('3N','A maximum weak two with nothing outside the suit.',{h:[9,11],tag:'max2'});return}
  if(mine.rule.tag=='weak'||mine.rule.tag=='pre'){add('P','I have already described my hand completely.',{});return}
  if(rt=='r3n'){add('4N','Blackwood: asks partner for aces, because slam looks possible.',{p:[19,40],q:s,f:1,art:1,tag:'bw',suit:s});add(mk(4,s),'Game is enough opposite the strong raise.',{p:[0,20],tag:'so'});return}
  if(rt=='b13'){add('6N','Enough for a small slam: together at least 33 points.',{h:[20,40],tag:'so'});if(s>1)add(mk(4,s),`Game with 6 or more ${SNAME[s]}.`,{p:[0,19],l:{[s]:[6,13]},tag:'so'});for(const t of[2,3])if(t!=s)add(mk(3,t),`4 or more ${SNAME[t]}. Still looking for the best game.`,{l:{[t]:[4,13]},f:2,t:x=>s>1&&t<s||s<2&&x.shape[3]<2});add('3N','No reason to look further: 3 no trump is the right game.',{p:[0,22],tag:'so'});return}
  if(rt=='jac'){add(mk(3,s),'Extra strength, 16 or more points. Interested in slam.',{p:[17,40],f:2});add('3N','A sound opening, 15 to 16 points.',{p:[15,16],f:2,art:1});add(mk(4,s),'A minimum opening. Game is enough unless partner has extras.',{p:[0,14],tag:'min'});return}
  if(t0==s){                                                     // partner raised
    const m=s>1;
    if(L==2){if(m){add(mk(4,s),'Enough for game opposite a raise.',{p:[19,40],q:s,tag:'so'});add(mk(3,s),'Invites game with 16 to 18 points.',{p:[17,18],q:s,tag:'inv'})}
      else{add('3N','A strong balanced hand.',{h:[18,21],tag:'so',t:x=>x.shape[3]>1});add('2N','18 points, inviting game.',{h:[17,18],tag:'inv',t:x=>x.shape[3]>1});add(mk(3,s),'Extra length and strength.',{p:[16,18],l:{[s]:[6,13]},tag:'inv'})}
      for(const t of M)if(!m&&t!=o.os)add(mk(A.cheap(t),t),`Extra strength, 17 or more points, and 4 ${SNAME[t]}. Forcing.`,{p:[17,40],l:{[t]:[4,13]},f:1});if(!m)add(mk(3,s),'Extra strength.',{p:[17,22],tag:'inv'});add('P','A minimum opening: we are high enough.',{p:[0,18]});return}
    if(L==3){if(m)add(mk(4,s),'Accepts the invitation.',{p:[14,19],q:s,tag:'so'});else add('3N','Accepts the invitation in no trump.',{h:[14,21],tag:'so',t:x=>x.shape[3]>1});if(m)return;add('P','Declines the invitation.',{p:[0,16]});return}
    if(L>=4)return}
  if(c=='1N'){
    add('3N','Balanced, 19 or more points.',{h:[19,21],tag:'so',t:x=>x.shape[3]>1});add('2N','17 to 18 points, inviting game.',{h:[17,18],tag:'inv',t:x=>x.shape[3]>1&&x.shape[0]<6});
    for(const t of[3,2,1,0])if(t<s)add(mk(3,t),`A jump in a second suit: a very strong hand with 4 or more ${SNAME[t]}.`,{p:[19,40],l:{[t]:[4,13]},f:2});
    for(const t of M)if(t>s)add(mk(2,t),`Extra strength, 17 or more points: longer ${SNAME[s]} and 4 ${SNAME[t]}. Forcing.`,{p:[17,40],l:{[t]:[4,13]},f:1});
    add(mk(3,s),`Invites game: 6 or more ${SNAME[s]} and 16 to 18 points.`,{p:[17,20],l:{[s]:[6,13]},tag:'inv'});add(mk(2,s),`A minimum opening with 6 or more ${SNAME[s]}.`,{p:[0,16],l:{[s]:[6,13]}});
    for(const t of[3,2,1,0])if(t<s)add(mk(2,t),`A second suit: 4 or more ${SNAME[t]}.`,{p:[12,18],l:{[t]:[4,13]}});
    add('P','A minimum balanced hand. 1NT is a fine place to play.',{p:[0,16]});return}
  if(L==1||rt=='neg'){
    const nb=rt=='neg'?M.filter(t=>r.rule.l[t]):[t0];
    for(const t of nb)if(t>1&&t<4){const k=A.cheap(t);add('4'+SUIT[t],`A fit in ${SNAME[t]} and enough for game.`,{p:[19,40],q:t,l:{[t]:[4,13]},tag:'so'});add(mk(k+1,t),`A fit in ${SNAME[t]} and extra strength, 16 to 18 points.`,{p:[16,18],q:t,l:{[t]:[4,13]},tag:'inv'});add(mk(k,t),`A fit: 4 cards in ${SNAME[t]} and a minimum opening.`,{p:[12,15],q:t,l:{[t]:[4,13]},tag:'raise'})}
    const st=x=>o.os==null||o.os>3||x.stop(o.os);
    add('2N','Balanced, 18 to 19 points.',{h:[18,19],bal:1,tag:'inv',t:st});
    for(const t of[2,3])if(t!=s&&t!=t0&&A.cheap(t)==1)add(mk(1,t),`4 or more ${SNAME[t]}. Still looking for a fit.`,{p:[12,19],l:{[t]:[4,13]}});
    add('1N','Balanced, 12 to 14 points.',{h:[12,14],bal:1,t:st});
  }else{
    if(t0>=0&&t0<4)add(mk(L+1,t0),`Support for ${SNAME[t0]}.`,{l:{[t0]:[t0==2?3:4,13]},f:1});
    add('2N','Balanced, 12 to 14 points.',{h:[12,14],f:1,t:x=>x.shape[3]>1&&x.len[s]<6});add('3N','Balanced, 18 to 19 points.',{h:[17,19],t:x=>x.shape[3]>1&&x.len[s]<6});
    if(c=='2N'){add('3N','Accepts: enough for game.',{p:[14,20],tag:'so'});add('P','Declines the invitation.',{p:[0,13]})}
    if(c=='3N')return}
  if(c=='2N')return;
  for(const t of[3,2,1,0])if(t!=s&&t!=t0&&t!=o.os){const k=A.cheap(t);if(k==1||k>2&&L<2)continue;
    if(L==1&&k==2){add(mk(3,t),`A jump in a new suit: 19 or more points and 4 or more ${SNAME[t]}. Forcing to game.`,{p:[20,40],l:{[t]:[4,13]},f:2,t:x=>t<s});if(t>s)add(mk(2,t),`A reverse: at least 17 points, longer ${SNAME[s]} and 4 ${SNAME[t]}. Forcing.`,{p:[17,40],l:{[s]:[5,13],[t]:[4,13]},f:1})}}
  add(mk(A.cheap(s)+1,s),`6 or more ${SNAME[s]} and extra strength, 16 to 18 points.`,{p:[17,20],l:{[s]:[6,13]},tag:'inv'});
  add(mk(A.cheap(s),s),`6 or more ${SNAME[s]}.`,{p:[12,16],l:{[s]:[6,13]}});
  for(const t of[3,2,1,0])if(t<s&&t!=t0&&t!=o.os&&A.cheap(t)==2)add(mk(2,t),`A second suit: 4 or more ${SNAME[t]}.`,{p:[12,19],l:{[t]:[4,13]},f:L>1?1:0});
  if(L==1&&t0>1&&A.cheap(t0)==2)add(mk(2,t0),`3-card support for ${SNAME[t0]}.`,{p:[12,16],l:{[t0]:[3,3]},t:x=>x.shape[3]<2});
  add(mk(A.cheap(s),s),`Goes back to ${SNAME[s]}, usually 5 or more.`,{p:[12,18],l:{[s]:[5,13]},rare:1});
}

function direct(add,A,o){                                        // the opponents opened, our side is silent so far
  const os=o.os,op=o.first,L=lvl(op.call),un=[0,1,2,3].filter(t=>t!=os),nt=os==4,bal=A.hist.slice(-2).every(h=>h.call=='P')&&A.hist.length>2;
  const ob=A.opp.filter(h=>isBid(h.call)).map(h=>str(h.call)),two=new Set(ob).size>1;
  if(nt){add('X','At least as strong as the opener: 15 or more points.',{h:[L==1?15:19,40],tag:'pen'});for(const t of[3,2,1,0])add(mk(A.cheap(t),t),`An overcall: a good suit, 5 or more ${SNAME[t]}.`,{p:[11,17],l:{[t]:[A.cheap(t)>2?6:5,13]},t:x=>A.cheap(t)<4&&(x.len[t]>5||x.good(t))});add('P','No long suit worth showing.',{p:[0,16]});return}
  if(GR()&&L==1&&A.last==op.call&&!two){
    const oM=os==3?2:3,lowU=un.slice(0,2);
    if(os<2)add(mk(2,os),'Michaels: at least 5 hearts and 5 spades.',{h:[8,40],l:{2:[5,13],3:[5,13]},art:1,f:1,tag:'mich',ms:[3,2]});
    else add(mk(2,os),`Michaels: at least 5 ${SNAME[oM]} and 5 cards in a minor.`,{h:[10,40],l:{[oM]:[5,13]},art:1,f:1,tag:'mich',ms:[oM],t:x=>x.len[0]>4||x.len[1]>4});
    add('2N',`Two suits: at least 5 ${SNAME[lowU[0]]} and 5 ${SNAME[lowU[1]]}.`,{h:[8,40],l:{[lowU[0]]:[5,13],[lowU[1]]:[5,13]},art:1,f:1,tag:'unus',ms:lowU})}
  if(L==1&&A.cheap(4)==1)add('1N','An overcall in no trump: balanced, 15 to 18 points, with their suit stopped.',{h:[15,18],bal:1,tag:'nt1',t:x=>x.stop(os)});
  if(L==2&&A.last==op.call)add('2N','Balanced, 15 to 18 points, with their suit stopped.',{h:[15,18],bal:1,tag:'nt1',t:x=>x.stop(os)});
  if(L==3)add('3N','A strong hand with their suit stopped.',{h:[16,22],tag:'so',t:x=>x.stop(os)&&x.shape[3]>1});
  if(A.dbl==0&&A.level<4)add('X','A very strong hand, too good for a simple overcall.',{h:[18,40],f:1,tag:'tox'});
  for(const t of[3,2,1,0])if(!ob.includes(t)){const k=A.cheap(t),w=bal?3:0;if(k>3)continue;
    add(mk(k,t),`An overcall: a good suit, 5 or more ${SNAME[t]}, and ${k==1?'8 to 16':'11 to 17'} points.`,{p:k==1?[9-w/3|0,18]:[k==2?12:14,19],l:{[t]:[5,13]},tag:'ovc',t:x=>x.len[t]==Math.max(...un.map(u=>x.len[u]))&&(k==1?x.good(t)||x.hcp>=11||x.len[t]>5:x.len[t]>5||x.good(t))});
    if(L==1&&k<3&&!two)add(mk(k+1,t),`A weak jump overcall: 6 or more ${SNAME[t]} and few points.`,{h:[5,10],l:{[t]:[k==1?6:7,13]},tag:'weak',t:x=>x.good(t)})}
  if(A.dbl==0&&A.level<4&&!two)add('X',`A takeout double: an opening hand, short in ${SNAME[os]}, with support for the other suits. It asks partner to bid.`,{h:[(bal?10:12)+(L>2?2:0),40],l:Object.fromEntries([[os,[0,2]],...un.map(t=>[t,[3,13]])]),f:1,tag:'tox'});
  add('P','No good suit and not the right shape for a double.',{p:[0,17]});
}

function advance(add,A,o){                                       // partner overcalled or doubled
  const r=A.ps[0],c=r.call,tag=r.rule.tag,os=o.os,un=[0,1,2,3].filter(t=>t!=os),rho=A.last!=c&&A.hist.at(-1).call!='P';
  if(tag=='tox'){
    const free=!rho;
    for(const t of M)if(t!=os)add('4'+SUIT[t],`Enough for game opposite a takeout double, with 4 or more ${SNAME[t]}.`,{p:[12,40],l:{[t]:[t==2||os==3?4:4,13]},tag:'so',t:x=>x.len[t]>=5||x.pts>=13&&x.len[t]>=4});
    add('3N','Enough for game, with their suit stopped.',{h:[13,40],tag:'so',t:x=>x.stop(os)});
    add('2N','Invites game: 11 to 12 points and their suit stopped.',{h:[11,12],tag:'inv',t:x=>x.stop(os)&&x.shape[3]>1});
    if(free)add('P','Leaves the double in: long, strong trumps behind the opener.',{l:{[os]:[5,13]},t:x=>x.good(os)&&x.hcp>5});
    for(const t of[3,2,1,0])if(t!=os&&A.cheap(t)<3)add(mk(A.cheap(t)+1,t),`Invites game: 9 to 11 points and 4 or more ${SNAME[t]}.`,{p:[9,11],l:{[t]:[4,13]},tag:'inv',t:x=>un.every(u=>x.len[u]<=x.len[t]||u<2&&t>1)});
    add('1N','6 to 10 points with their suit stopped.',{h:[6,10],t:x=>x.stop(os)&&!M.some(m=>m!=os&&x.len[m]>3)});
    for(const t of[3,2,1,0])if(t!=os&&A.cheap(t)<5)add(mk(A.cheap(t),t),`Partner's double asked for a suit, and ${SNAME[t]} is the best one. It does not promise points.`,{p:free?[0,9]:[6,10],l:{[t]:[free?3:4,13]},t:x=>un.every(u=>u==t||x.len[u]<x.len[t]||x.len[u]==x.len[t]&&u<t||u<2&&t>1&&x.len[t]>3)});
    add('P',free?'Leaves the double in.':'The opponent bid, so there is no need to speak with a weak hand.',{p:[0,10]});return}
  if(tag=='mich'||tag=='unus'){
    const ms=r.rule.ms;for(const t of ms.filter(t=>t>1)){const o2=ms.find(u=>u!=t),bt=x=>o2==null||x.len[t]>x.len[o2]||x.len[t]==x.len[o2]&&t>o2;
      add('4'+SUIT[t],`Enough for game with a fit in ${SNAME[t]}.`,{p:[12,40],q:t,l:{[t]:[3,13]},tag:'so',t:bt});if(A.cheap(t)==2)add(mk(3,t),`Invites game with a fit in ${SNAME[t]}.`,{p:[9,11],q:t,l:{[t]:[3,13]},tag:'inv',t:bt})}
    if(rho)add('P','Partner showed two suits, but there is no need to bid with this hand.',{p:[0,8]});
    for(const t of ms)if(A.cheap(t)<5)add(mk(A.cheap(t),t),`Chooses ${SNAME[t]}, one of partner's two suits.`,{tag:'so',t:x=>ms.length>1?ms.every(u=>x.len[u]<=x.len[t]):x.len[t]>1&&(x.len[t]>2||x.len[0]<4&&x.len[1]<4)});
    if(ms.length==1&&A.cheap(4)<4)add(mk(A.cheap(4),4),'Asks partner which minor suit it is.',{art:1,f:1,tag:'askm'});add('P','Nothing to add.',{});return}
  if(tag=='nt1'||tag=='pen')return;
  if(!isBid(c))return;const s=str(c),k=lvl(c),m=s>1;
  if(tag=='weak'){if(m)add('4'+SUIT[s],'Trump support and a strong hand.',{p:[16,40],q:s,l:{[s]:[2,13]},tag:'so'});add('P','Partner is weak.',{p:[0,18]});return}
  if(m)add('4'+SUIT[s],'Trump support and enough for game.',{p:[14,40],q:s,l:{[s]:[3,13]},tag:'so'});
  add(mk(Math.max(A.cheap(s),k+1)+(A.cheap(s)==k+1?1:0),s),'Trump support and 11 to 13 points. Invites game.',{p:[11,13],q:s,l:{[s]:[3,13]},tag:'inv',t:()=>k<3});
  if(A.cheap(s)<4)add(mk(A.cheap(s),s),'Trump support and 6 to 10 points.',{p:[6,10],q:s,l:{[s]:[3,13]},tag:'raise'});
  add('3N','A strong balanced hand with their suit stopped.',{h:[15,40],tag:'so',t:x=>x.stop(os)});add('2N','12 to 14 points with their suit stopped.',{h:[12,14],tag:'inv',t:x=>x.stop(os)&&x.shape[3]>1});
  for(const t of[3,2,1,0])if(t!=os&&t!=s&&A.cheap(t)<3)add(mk(A.cheap(t),t),`A suit of my own: 5 or more ${SNAME[t]}.`,{p:[9,40],l:{[t]:[5,13]},t:x=>x.good(t)||x.len[t]>5});
  add('1N','8 to 11 points with their suit stopped.',{h:[8,11],t:x=>x.stop(os)});
  add('P','Nothing to add.',{p:[0,12]});
}

// Later rounds: add up what both hands are known to hold, find the best suit, and stop at the right level.
function later(add,A,o){
  const P=A.K[A.pd],lo=P.lo,hi=Math.min(P.hi,37),must=A.must,cur=A.ours?A.last:null,last=A.ps.at(-1),lt=last?.rule?.tag,I=A.K[A.me];
  if(lt=='bw'){const n=(A.last=='4N')?5:0;if(n){add('5C','No aces, or all four.',{art:1,tag:'ace',n:0,t:x=>x.aces%4==0});add('5D','One ace.',{art:1,tag:'ace',n:1,t:x=>x.aces==1});add('5H','Two aces.',{art:1,tag:'ace',n:2,t:x=>x.aces==2});add('5S','Three aces.',{art:1,tag:'ace',n:3,t:x=>x.aces==3});return}}
  const myL=A.my.at(-1);
  if(lt=='ace'&&myL?.rule.tag=='bw'){const t=myL.rule.suit,a=last.rule.n,g=x=>x.aces+(a==0&&x.aces==0?4:a);
    add('7'+SUIT[t],'We hold all the aces and enough strength for a grand slam.',{p:[38-lo,40],q:t,tag:'so',t:x=>g(x)==4});
    add('6'+SUIT[t],'At most one ace is missing, so a small slam should be good.',{tag:'so',t:x=>g(x)>=3});
    const k=A.cheap(t);if(k==5)add('5'+SUIT[t],'Two aces are missing, so we stop here.',{tag:'so'});else if(k<7){add('P','Two aces are missing. We stop here.',{t:()=>A.last&&str(A.last)==t});add(mk(k,t),'We are too high to stop lower.',{tag:'so'})}return}
  if(!last){add('P','Nothing to add.',{});return}
  if((lt=='so'||lt=='done0')&&!must&&A.ours&&hi-lo<25){
    // partner placed the contract: only go on with a very strong hand
    const t=str(A.last);if(t<4&&A.level<=4)add('4N','Blackwood: asks partner for aces, because slam looks possible.',{p:[33-lo,40],q:t,f:1,art:1,tag:'bw',suit:t,t:x=>x.pts>=17});
    if(t==4&&A.level==3)for(const m of M)if(P.min[m]>=5)add('4'+SUIT[m],`Prefers ${SNAME[m]}: together we have at least 8.`,{l:{[m]:[3,13]},tag:'so'});
    add('P','Partner has chosen the contract.',{});return}
  const os=[...new Set(A.opp.filter(h=>isBid(h.call)).map(h=>str(h.call)))].filter(s=>s<4),st=x=>os.every(s=>x.stop(s));
  const known=s=>P.min[s],need=s=>Math.max(8-known(s),I.min[s]),fit=[3,2,1,0].filter(s=>need(s)<=8&&known(s)>0&&!os.includes(s));
  const G=25-lo,cap=33-lo,inv=Math.max(25-hi,Math.ceil(24-(lo+Math.min(hi,lo+8))/2));
  for(const s of fit.filter(s=>s>1)){
    const l={[s]:[need(s),13]},at=cur&&str(cur)==s?A.level:0;
    if(A.cheap(4)<=4)add('4N','Blackwood: asks partner for aces, because slam looks possible.',{p:[cap,40],q:s,l,f:1,art:1,tag:'bw',suit:s});
    if(at>=4){add('P','We are in game with a good trump fit.',{p:[0,cap],q:s,l});continue}
    if(A.cheap(s)<=4)add('4'+SUIT[s],`Enough for game, with a trump fit in ${SNAME[s]}.`,{p:[G,cap-1],q:s,l,tag:'so'});
    if(lt!='inv'&&inv<G&&A.cheap(s)<=3&&!(at==3)&&hi-lo>1&&!(A.gf&&0))add('3'+SUIT[s],`Invites game, with a trump fit in ${SNAME[s]}.`,{p:[inv,G-1],q:s,l,tag:'inv'});
    if(at&&!must)add('P','A trump fit, but not enough for game.',{p:[0,G-1],q:s,l});
    const k=A.cheap(s);if(!at&&(k<3||k==3&&(must||A.ours&&str(A.last)==4&&lt=='inv')||!A.ours&&k<=known(s)-3))add(mk(k,s),`A trump fit in ${SNAME[s]}, but no extra strength.`,{p:[0,G-1],q:s,l})}
  if(A.ours||must||A.level<4){
    if(A.cheap(4)<=7){add('7N','Together at least 37 points.',{h:[37-lo,40],tag:'so',t:st});add('6N','Together at least 33 points.',{h:[cap,40],tag:'so',t:x=>st(x)&&x.shape[3]>0})}
    if(cur&&str(cur)==4&&A.level>=3&&!must)add('P','We are in game.',{p:[0,cap]});
    const lm=(x,m)=>!os.includes(m)&&A.cheap(m)<=4&&(x.len[m]>=7||x.len[m]==6&&(P.min[m]>=1||x.shape[3]<2&&P.max[m]>1)),longM=x=>M.some(m=>lm(x,m));
    for(const m of M)if(!os.includes(m)&&A.cheap(m)<=4)add('4'+SUIT[m],`A long ${SONE[m]} suit, 6 or more cards, and enough for game.`,{p:[G,cap],l:{[m]:[6,13]},tag:'so',t:x=>lm(x,m)});
    // game values but no clear place yet: show a second suit or give preference below 3NT
    add('3N','Enough for game together, and no major-suit fit.',{p:[G,cap+1],tag:'so',t:x=>st(x)&&!longM(x)});
    if(lt!='inv'&&A.cheap(4)<=2&&inv<G)add('2N','Invites game in no trump.',{p:[inv,G-1],tag:'inv',t:x=>st(x)&&x.shape[3]>0});
    for(const s of fit.filter(s=>s<2)){const l={[s]:[need(s),13]},k=A.cheap(s),at=cur&&str(cur)==s?A.level:0;
      if(k<=5)add('5'+SUIT[s],`Game in ${SNAME[s]}, because no trump looks unsafe.`,{p:[G+3,cap+2],l,tag:'so'});
      if(!at&&k<=3&&(k<3||A.ours))add(mk(k,s),`A fit in ${SNAME[s]}.`,{p:[0,G+2],l})}}
  for(const s of[3,2,1,0]){const k=A.cheap(s),mine=I.min[s]>=4;if(cur&&str(cur)==s||os.includes(s))continue;
    if(mine&&k<=(A.ours?2:3)&&(!cur||str(cur)==4||P.max[str(cur)]<13))add(mk(k,s),`A long ${SONE[s]} suit, worth bidding again.`,{p:[0,G],l:{[s]:[A.ours?6:Math.max(6,k+3),13]}})}
  if(A.cheap(4)==1&&A.ours)add('1N','A minimum hand without a fit, 6 to 10 points.',{p:[0,G-3],t:x=>st(x)&&x.len[str(cur)]<4});
  // choose between partner's two suits
  if(cur&&str(cur)<4&&A.by==A.pd){const c=str(cur),ot=[3,2,1,0].filter(s=>s!=c&&(known(s)>=4||P.min[s]>=3)&&s!=c&&A.cheap(s)<=Math.max(A.level,2)+(A.level<3&&s<c?0:0)&&A.cheap(s)<4);
    for(const s of ot)add(mk(A.cheap(s),s),`Prefers partner's first suit, ${SNAME[s]}.`,{p:[0,G],t:x=>x.len[s]+known(s)>x.len[c]+known(c)&&x.len[s]>1||x.len[s]>=x.len[c]&&known(s)>known(c)})}
  if(!A.ours&&A.last){
    if(A.dbl==0&&A.level>=2)add('X','A penalty double: the opponents have gone too high.',{p:[Math.max(10,(A.level>3?22:23)-lo),40],l:{[Math.min(3,str(A.last))]:[str(A.last)==4?0:4,13]},tag:'pen'});
    for(const s of fit){const k=A.cheap(s);if(k<=3)add(mk(k,s),`Competes for the contract: plenty of trumps together.`,{l:{[s]:[Math.max(3,k+6-known(s)),13]},p:[5,G+3]})}
    if(!must){add('P','Enough said.',{p:[0,30]});return}}
  if(!must){add('P','We are high enough.',{p:[0,Math.max(G+2,8)]});return}
  // partner's bid is forcing, so find the least bad bid
  const game=A.gf;
  for(const s of fit.filter(s=>s>1))if(A.cheap(s)==4)add('4'+SUIT[s],`Partner's bid is forcing, and we have a trump fit in ${SNAME[s]}.`,{l:{[s]:[need(s),13]},tag:'so'});
  for(const s of[3,2,1,0])if(!os.includes(s)&&A.cheap(s)<=3)add(mk(A.cheap(s),s),`Partner's bid is forcing. This shows a ${SONE[s]} suit.`,{l:{[s]:[I.min[s]>=4?I.min[s]+1:5,13]},f:game?2:0});
  if(A.cheap(4)<=3)add(mk(A.cheap(4),4),'Partner\'s bid is forcing, and no trump is the best description.',{t:x=>st(x)&&x.shape[3]>0,p:[0,G+8],f:game&&A.cheap(4)<3?2:0});
  for(const s of[3,2,1,0].sort((a,b)=>known(b)-known(a)))if(known(s)>=3&&A.cheap(s)<=5)add(mk(A.cheap(s),s),`Goes back to partner's suit, because the bidding cannot stop yet.`,{l:{[s]:[2,13]}});
  for(const s of[0,1,2,3,4])if(A.cheap(s)<=5)add(mk(A.cheap(s),s),'Partner\'s bid is forcing, so I must say something.',{t:x=>s==4||x.len[s]>=4});
  if(A.cheap(4)<=5)add(mk(A.cheap(4),4),'Partner\'s bid is forcing, so I must say something.',{});
}

// Everything known at the point where someone has to call.
function view(hist,K,dealer){
  const me=(dealer+hist.length)%4,pd=ptn(me),np=h=>h.call!='P',my=hist.filter(h=>h.seat==me&&np(h)),ps=hist.filter(h=>h.seat==pd&&np(h)),opp=hist.filter(h=>sideOf(h.seat)!=sideOf(me)&&np(h));
  const a=auction(hist.map(h=>h.call),dealer),first=hist.find(h=>isBid(h.call));
  const lastP=ps.at(-1),after=lastP?hist.slice(hist.indexOf(lastP)+1):[],myAfter=after.some(h=>h.seat==me);
  const gf=hist.some(h=>sideOf(h.seat)==sideOf(me)&&h.rule?.f==2)||false,below=!a.last||bidNo(a.last)<bidNo('3N')||(bidNo(a.last)<bidNo('4H')&&str(a.last)<4&&bidNo(a.last)!=bidNo('3N'));
  const quiet=!after.some(h=>sideOf(h.seat)!=sideOf(me)&&np(h));
  return{hist,K,me,pd,my,ps,opp,first,last:a.last,by:a.by,dbl:a.dbl,ours:a.last&&sideOf(a.by)==sideOf(me),level:a.last?lvl(a.last):0,gf,
    must:!!lastP&&!myAfter&&quiet&&(!!lastP.rule?.f||gf&&below)&&!(a.dbl==1&&sideOf(a.by)==sideOf(me)&&0),
    cheap:s=>{for(let l=1;l<8;l++)if(!a.last||bidNo(mk(l,s))>bidNo(a.last))return l;return 9},legal:a.legal}}
function rulesFor(A){
  const main=[],rest=[],into=list=>(call,why,c)=>{if(call.length==2&&isBid(call)&&+call[0]>7)return;if(A.legal(call)&&!(call=='P'&&A.must&&!A.ps.at(-1).rule.passable&&list==rest))list.push({call,why,...c})};
  const add=into(main);if(!A.first){opening(add,A);return{main,rest}}
  const oppFirst=A.opp.find(h=>isBid(h.call)),ob=A.opp.filter(h=>isBid(h.call)).at(-1),o={first:A.first,os:oppFirst?str(oppFirst.call):null,over:A.opp.length>0};
  const seat=A.first.seat;
  if(seat==A.pd&&!A.my.length)respond(add,A,o);
  else if(seat==A.me&&A.my.length==1&&A.ps.length==1&&A.must|| seat==A.me&&A.my.length==1&&A.ps.length==1)rebid(add,A,o);
  else if(sideOf(seat)!=sideOf(A.me)&&!A.my.length&&!A.ps.length)direct(add,A,o);
  else if(sideOf(seat)!=sideOf(A.me)&&!A.my.length&&A.ps.length==1)advance(add,A,o);
  // after a transfer or Stayman, the no trump bidder's partner places the contract
  const l=A.ps.at(-1),m=A.my.at(-1);
  if(l&&m&&A.last==l.call&&A.my.length==1&&A.ps.length==2){const b=A.ps[0].rule.tag=='nt'?(lvl(A.ps[0].call)==1?15:20):0;
    if(b&&m.rule.tag=='xfer'){const t=m.rule.to,g=25-b,i=23-b;
      add('4'+SUIT[t],`Game with a 6-card ${SONE[t]} suit.`,{p:[g,32-b],l:{[t]:[6,13]},tag:'so'});
      if(b==15){add('3'+SUIT[t],`Invites game with 6 ${SNAME[t]}.`,{p:[i,g-1],l:{[t]:[6,13]},tag:'inv'});add('2N',`Invites game with exactly 5 ${SNAME[t]}. Partner can choose.`,{p:[i,g-1],l:{[t]:[5,5]},tag:'inv'})}
      add('3N',`Game values with exactly 5 ${SNAME[t]}. Partner chooses between 3NT and 4${'CDHS'[t]=='H'?'♥':'♠'}.`,{p:[g,32-b],l:{[t]:[5,5]},tag:'so'});add('4N','Invites slam.',{p:[33-b,34-b],l:{[t]:[5,13]},tag:'quant'});add('6N','Enough for slam.',{p:[35-b,40],tag:'so'});add('P','Not enough for game. The long suit is a good trump suit.',{p:[0,i]})}
    if(b&&m.rule.tag=='stay'){const t=str(l.call),g=25-b,i=23-b;
      if(t>1){add('4'+SUIT[t],`A fit in ${SNAME[t]} and enough for game.`,{p:[g,32-b],q:t,l:{[t]:[4,13]},tag:'so'});if(b==15)add('3'+SUIT[t],`A fit in ${SNAME[t]}. Invites game.`,{p:[i,g-1],q:t,l:{[t]:[4,13]},tag:'inv'});add('4N','Blackwood: asks for aces.',{p:[33-b,40],q:t,l:{[t]:[4,13]},f:1,art:1,tag:'bw',suit:t})}
      if(b==15)add('2N','No fit found. Invites game in no trump.',{p:[i,g-1],tag:'inv'});add('3N','No fit found, but enough for game.',{p:[g,32-b],tag:'so'});add('6N','No fit, but enough for slam.',{p:[33-b,40],tag:'so'})}}
  if(l&&m&&A.last==l.call){const lt=l.rule.tag,mt=m.rule.tag;
    if(mt=='rel'){add('3D','To play: the long suit is diamonds.',{l:{1:[6,13]},tag:'so',t:x=>x.len[1]>x.len[0]});add('P','To play: the long suit is clubs.',{})}
    if(mt=='ger'&&lt=='gerA'){const g=x=>x.aces+(l.rule.n==0&&x.aces==0?4:l.rule.n);for(const t of[3,2,1,0])add('6'+SUIT[t],'At most one ace is missing, so a small slam should be good.',{l:{[t]:[6,13]},tag:'so',t:x=>g(x)>2&&x.len[t]==x.shape[0]});for(const t of[3,2])if(A.cheap(t)==4)add('4'+SUIT[t],'Two aces are missing, so we stop in game.',{l:{[t]:[6,13]},tag:'so'});if(A.last=='4N')add('P','Two aces are missing. We stop here.',{});else add('4N','Two aces are missing, so we stop here.',{tag:'so'})}
    if(mt=='ask2'){const t=str(A.ps[0].call);if(t>1){add('4'+SUIT[t],'Enough for game.',{p:[lt=='min2'?17:0,40],q:t,tag:'so'})}else if(A.last!='3N')add('3N','Enough for game in no trump.',{h:[lt=='min2'?17:0,40],tag:'so'});if(l.rule.f&&A.cheap(t)<5)add(mk(A.cheap(t),t),'Back to the weak two suit.',{tag:'so'});add('P','Partner is minimum, so we stop.',{})}
    if(lt=='askm'){}}
  if(l?.rule.tag=='askm'&&A.last==l.call)for(const t of[0,1])add(mk(A.cheap(t),t),`The minor suit is ${SNAME[t]}.`,{l:{[t]:[5,13]},tag:'so'});
  if(m&&/mich|unus/.test(m.rule.tag||'')&&A.my.length==1&&l&&A.last==l.call){if(l.rule.tag=='inv')add('4'+l.call[1],'Accepts the invitation.',{h:[13,40],tag:'so'});if(l.rule.tag!='askm')add('P','Both suits are shown, and partner has chosen.',{})}
  if(m?.rule.tag=='wait'&&A.my.length==1&&l.call=='2N'&&A.last=='2N'){add('3C','Stayman: asks for a 4-card major.',{p:[3,40],art:1,f:1,tag:'stay2',t:x=>x.len[2]==4||x.len[3]==4});add('4H','A long heart suit.',{l:{2:[6,13]},tag:'so'});add('4S','A long spade suit.',{l:{3:[6,13]},tag:'so'});add('6N','Enough for slam.',{p:[11,40],tag:'so'});add('3N','Enough for game.',{p:[3,12],tag:'so'});add('P','Almost no points at all.',{p:[0,2]})}
  later(into(rest),A,o);return{main,rest}}
const natural=c=>c=='P'?{why:'A pass.'}:c=='X'?{why:'A double.'}:c=='XX'?{why:'A redouble.'}:{why:str(c)==4?'A natural bid in no trump.':`A natural bid showing ${SNAME[str(c)]}.`,l:str(c)<4?{[str(c)]:[4,13]}:null,p:[4+lvl(c)*2,30]};
function learn(k,r,call){                                        // narrow down what we know about a hand
  const n={lo:k.lo,hi:k.hi,min:[...k.min],max:[...k.max]},p=r.p||r.h;
  if(p){const a=Math.max(n.lo,p[0]),b=Math.min(n.hi,p[1]);if(a<=b){n.lo=a;n.hi=b}else if(p[0]>n.hi){n.lo=n.hi}}
  if(r.bal)for(let s=0;s<4;s++){n.min[s]=Math.max(n.min[s],2);n.max[s]=Math.min(n.max[s],6)}
  if(r.l)for(const s in r.l){n.min[s]=Math.max(n.min[s],r.l[s][0]);n.max[s]=Math.min(n.max[s],r.l[s][1]);if(n.min[s]>n.max[s])n.max[s]=13}
  return n}
// Which rule does this call stand for?
function meaning(A,call){const{main,rest}=rulesFor(A),m0=main.filter(r=>r.call==call),m=m0.some(r=>!r.rare)?m0.filter(r=>!r.rare):m0,x=m.length?m:rest.filter(r=>r.call==call).slice(0,1);if(!x.length)return natural(call);if(x.length==1)return x[0];
  const j=k=>x.every(r=>r[k])?[Math.min(...x.map(r=>r[k][0])),Math.max(...x.map(r=>r[k][1]))]:null,pp=x.every(r=>r.p||r.h)?[Math.min(...x.map(r=>(r.p||r.h)[0])),Math.max(...x.map(r=>(r.p||r.h)[1]))]:null,l={};
  for(let s=0;s<4;s++)if(x.every(r=>r.l&&r.l[s]))l[s]=[Math.min(...x.map(r=>r.l[s][0])),Math.max(...x.map(r=>r.l[s][1]))];return{...x[0],p:pp||undefined,h:undefined,l,t:undefined}}
function readAuction(calls,dealer){const K=[ANY(),ANY(),ANY(),ANY()],hist=[];calls.forEach((c,i)=>{const A=view(hist,K,dealer),r=meaning(A,c);hist.push({seat:A.me,call:c,rule:r});K[A.me]=learn(K[A.me],r,c)});return{hist,K}}
function suggest(calls,dealer,hand){const{hist,K}=readAuction(calls,dealer),A=view(hist,K,dealer),x=info(hand),{main,rest}=rulesFor(A);
  const r=main.find(r=>fits(r,x))||rest.find(r=>fits(r,x));return r?{call:r.call,why:r.why,rule:r}:{call:'P',why:'No suitable bid.',rule:{}}}
