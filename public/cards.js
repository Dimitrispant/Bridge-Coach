// Cards, auctions and scoring. Suits: 0 clubs, 1 diamonds, 2 hearts, 3 spades, 4 no trump. Seats: 0 North, 1 East, 2 South, 3 West.
// A card is suit*13+rank, rank 0 = two ... 12 = ace. Calls: 'P','X','XX','1C'...'7N'.
const RANK='23456789TJQKA',SUIT='CDHSN',SNAME=['clubs','diamonds','hearts','spades','no trump'],SONE=['club','diamond','heart','spade','no trump'],SEAT=['North','East','South','West'];
const su=c=>c/13|0,rk=c=>c%13,sideOf=s=>s&1,ptn=s=>(s+2)%4,nxt=s=>(s+1)%4;
const RN=['2','3','4','5','6','7','8','9','10','jack','queen','king','ace'];
const cardName=c=>`${RN[rk(c)]} of ${SNAME[su(c)]}`;
function deal(rnd=Math.random){const d=[...Array(52).keys()];for(let i=51;i>0;i--){const j=rnd()*(i+1)|0;[d[i],d[j]]=[d[j],d[i]]}return[0,1,2,3].map(i=>sortHand(d.slice(i*13,i*13+13)))}
const sortHand=h=>[...h].sort((a,b)=>b-a);
const hcpOf=h=>h.reduce((n,c)=>n+Math.max(0,rk(c)-8),0);
function info(h){
  const len=[0,0,0,0],r=[[],[],[],[]];for(const c of h){len[su(c)]++;r[su(c)].push(rk(c))}
  const hcp=hcpOf(h),s=[...len].sort((a,b)=>b-a),pts=hcp+len.reduce((n,l)=>n+Math.max(0,l-4),0);
  const short=t=>len.reduce((n,l,i)=>i==t?n:n+(l==0?5:l==1?3:l==2?1:0),0);
  return{hcp,len,pts,shape:s,bal:s[3]>=2&&s[2]>=3||s[3]==2&&s[2]==3,sup:t=>hcp+(len[t]>=3?short(t):0),aces:h.filter(c=>rk(c)==12).length,kings:h.filter(c=>rk(c)==11).length,
    stop:t=>{if(!(t<4))return true;const x=r[t],n=x.length;return x.includes(12)||x.includes(11)&&n>1||x.includes(10)&&n>2||x.includes(9)&&n>3},
    r3:t=>r[t].some(x=>x>=11)||r[t].filter(x=>x>=9).length>1,
    good:t=>r[t].filter(x=>x>=10).length>=2||r[t].filter(x=>x>=8).length>=3}}
const isBid=c=>c!='P'&&c[0]!='X',lvl=c=>+c[0],str=c=>SUIT.indexOf(c[1]),bidNo=c=>(lvl(c)-1)*5+str(c),mk=(l,s)=>l+SUIT[s];
// State of an auction given as a list of calls.
function auction(calls,dealer){
  let last=null,by=-1,dbl=0,passes=0;const first={};
  calls.forEach((c,i)=>{const s=(dealer+i)%4;if(c=='P'){passes++;return}passes=0;if(c=='X')dbl=1;else if(c=='XX')dbl=2;else{last=c;by=s;dbl=0;const k=sideOf(s)+'/'+str(c);if(!(k in first))first[k]=s}});
  const over=passes>=3&&calls.length>=4,turn=(dealer+calls.length)%4;
  return{last,by,dbl,over,turn,contract:over&&last?{level:lvl(last),strain:str(last),dbl,declarer:first[sideOf(by)+'/'+str(last)]}:null,
    legal:c=>!over&&(c=='P'||(c=='X'?!!last&&!dbl&&sideOf(by)!=sideOf(turn):c=='XX'?dbl==1&&sideOf(by)==sideOf(turn):!last||bidNo(c)>bidNo(last)))}}
const isVul=(vul,side)=>vul=='Both'||vul==(side?'EW':'NS');
function score(k,tricks,vul){
  const v=isVul(vul,sideOf(k.declarer)),d=k.dbl,need=k.level+6,o=tricks-need,per=k.strain<2?20:30;
  if(o<0){const n=-o;if(!d)return-n*(v?100:50);let t=0;for(let i=1;i<=n;i++)t+=v?(i==1?200:300):i==1?100:i<4?200:300;return-t*d}
  const base=(per*k.level+(k.strain==4?10:0))*(d?2*d:1);let s=base+(base>=100?(v?500:300):50)+(k.level==6?(v?750:500):k.level==7?(v?1500:1000):0)+(d?50*d:0);
  return s+o*(d?100*d*(v?2:1):per)}
const contractText=k=>`${k.level} ${SNAME[k.strain]}${k.dbl==1?' doubled':k.dbl==2?' redoubled':''}`;
function winner(trick,trump){let b=0;for(let i=1;i<trick.length;i++){const c=trick[i],w=trick[b];if(su(c)==su(w)?c>w:su(c)==trump)b=i}return b}
const follow=(h,trick)=>{if(!trick.length)return h;const s=su(trick[0]),f=h.filter(c=>su(c)==s);return f.length?f:h};
