// Teaching content. A hand is written spades.hearts.diamonds.clubs.
// info: read. choice: pick answer a. num: count points. trick: choose a card for the trick. call: choose a bid. end: play it out, all cards visible, g tricks needed.
const HD=t=>{const o=[];t.split('.').forEach((x,i)=>{for(const c of x)o.push((3-i)*13+RANK.indexOf(c))});return sortHand(o)},CD=t=>SUIT.indexOf(t[0])*13+RANK.indexOf(t[1]);
const LESSONS=[
// ----- complete beginner
['What bridge is',0,[
 {g:'info',hands:['AK42.J86.Q94.K73','QJ95.K73.AT6.984','T76.AQ94.K852.A6','83.T52.J73.QJT52'],t:'Bridge is a card game for four players in two partnerships. You are South, and North is your partner. East and West play against you. Each player gets 13 cards.'},
 {g:'info',hands:[null,null,'T76.AQ94.K852.A6',null],t:'A round of four cards, one from each player, is called a trick. The highest card wins it. There are 13 tricks in a hand, and your side adds up all the tricks that you and your partner win.'},
 {g:'info',hands:[null,null,'T76.AQ94.K852.A6',null],t:'A hand has two parts. First comes the bidding, where the sides compete to promise a number of tricks. Then comes the play, where the promise is tested. We start with the play, because bidding only makes sense once you know what tricks are.'},
 {g:'choice',t:'How many tricks are there in one hand of bridge?',o:['4','13','26','52'],a:1,ok:'Every player has 13 cards and plays one to each trick.'}]],
['Winning a trick',0,[
 {g:'trick',hand:'.K852..',trick:['H7','HJ','H3'],trump:4,a:['HK'],t:'The cards rank ace, king, queen, jack, 10 and so on down to 2. You must play the same suit as the first card if you can. This is called following suit. Win this trick.',ok:'The king beats the jack.'},
 {g:'trick',hand:'.A852..',trick:['H7','HK','H3'],trump:4,a:['H2'],t:'Now the king belongs to your partner, who played second. Partner is winning already. What should you play?',ok:'Never waste an ace on a trick that your side is winning. Keep it for later.'},
 {g:'trick',hand:'.AQ5..',trick:['H7','HT','H3'],trump:4,a:['HQ'],t:'Win this trick as cheaply as you can.',ok:'The queen is enough. The ace will win another trick.'},
 {g:'choice',t:'A diamond is led and you have no diamonds. You play the ace of clubs, and there are no trumps. Do you win the trick?',o:['Yes, an ace always wins','No, only the suit that was led can win'],a:1,ok:'A card of another suit is just a discard, however high it is, unless that suit is trumps.'}]],
['Trumps',0,[
 {g:'trick',hand:'52..K85.',trick:['HA','H4','H9'],trump:3,a:['S2'],t:'Often one suit is chosen as trumps. Any trump beats any card of the other suits. You may only use a trump when you cannot follow suit. Spades are trumps, and you have no hearts.',ok:'The smallest trump beats the ace of hearts. This is called ruffing.'},
 {g:'trick',hand:'J6..K85.',trick:['HA','H4','S8'],trump:3,a:['SJ'],t:'Spades are trumps again, but an opponent has already used one. Win the trick.',ok:'When several trumps are played, the highest trump wins.'},
 {g:'trick',hand:'J6.3.K85.',trick:['HA','H4','HK'],trump:3,a:['H3'],t:'You have one small heart and two trumps. Which card may you play?',ok:'You have a heart, so you must play it. Trumps are only for when you have none.'}]],
['Partner\'s cards on the table',0,[
 {g:'info',hands:['AK42.J86.Q94.K73',null,'T76.AQ94.K852.A6',null],t:'One player, the declarer, tries to make the promised tricks. Declarer\'s partner puts all their cards face up after the first card is led. This hand is the dummy, and declarer plays both hands. When your side is declaring, this app lets you play both.'},
 {g:'end',e:['A3..5.','Q5..K.','42..A.','KJ..Q.'],trump:4,l:2,go:2,t:'You play both South and North. Take the two sure tricks: one ace is in your hand and one is in dummy. There are three tricks left.',ok:'You used winners from both hands.'}]],
['Counting points',0,[
 {g:'info',hands:[null,null,'AK42.J86.Q94.K73',null],t:'To judge a hand, count high-card points: ace 4, king 3, queen 2, jack 1. The whole pack has 40, so an average hand has 10.'},
 {g:'num',hand:'AK42.J86.Q94.K73',t:'Count this hand.',ok:'4 + 3 + 1 + 2 + 3 = 13.'},{g:'num',hand:'Q985.K7.AJ63.Q42',t:'And this one.',ok:'2 + 3 + 4 + 1 + 2 = 12.'},
 {g:'choice',t:'Your side has 26 points together. What does that usually mean?',o:['About half of the tricks','Enough for a game contract, 9 or 10 tricks','All 13 tricks'],a:1,ok:'About 25 points together is the target for a game. You will use this number in every hand.'}]],
// ----- beginner
['The finesse',1,[
 {g:'info',hands:['AQ5...',null,'432...',null],t:'You have the ace and queen, but the king is missing. If you lead towards the ace and queen, the player before dummy has to play first. If that player has the king, your queen wins. This is called a finesse, and it works about half of the time.'},
 {g:'end',e:['AQ.A..','64.3..','32.2..','K5.K..'],trump:4,l:2,go:3,t:'Win all three tricks. You can see that West has the spade king.',ok:'Leading towards the honours made the king useless.'},
 {g:'end',e:['AQJ.2..','875.4..','432.A..','K96.3..'],trump:4,l:2,go:4,t:'The same idea twice. You may need to come back to your hand to repeat it. Win all four tricks.',ok:'When a finesse works, go back and take it again.'}]],
['Drawing trumps',1,[
 {g:'end',e:['32.32..','54..32.','AK.AK..','76.54..'],trump:3,l:2,go:4,t:'Spades are trumps. The opponents still have trumps and may ruff your winners. Take their trumps away first, then cash your hearts.',ok:'East had no hearts and was waiting to ruff. Drawing trumps first made your winners safe.'}]],
['Ruffing in dummy',1,[
 {g:'end',e:['4...65','6..Q.7','A..32.','5..AK.'],trump:3,l:2,go:2,t:'Spades are trumps. You have two losing diamonds, and dummy has none. Use dummy\'s trump before you draw trumps.',ok:'Ruffing in the hand with fewer trumps wins an extra trick. If you had led the ace of trumps first, dummy\'s trump would have been gone.'}]],
['What a contract means',1,[
 {g:'info',t:'A bid names a number and a suit, or no trump. The number is how many tricks you promise beyond six. So 1 heart means 7 tricks with hearts as trumps, and 3 no trump means 9 tricks without trumps.'},
 {g:'choice',t:'How many tricks must you win in a contract of 4 spades?',o:['4','9','10','11'],a:2,ok:'Six plus four.'},
 {g:'choice',t:'Game contracts earn a big bonus. They are 3 no trump, 4 of a major suit and 5 of a minor suit. Which suits are the majors?',o:['Spades and hearts','Diamonds and clubs','Any suit that is trumps'],a:0,ok:'Majors score 30 a trick and minors 20, so games in the majors need fewer tricks.'},
 {g:'choice',t:'The suits rank clubs, diamonds, hearts, spades, no trump, from low to high. Someone bids 1 heart. Which of these can you bid next?',o:['1 diamond','1 spade','1 club'],a:1,ok:'Each bid must be higher than the last. For diamonds you would have to say 2.'}]],
['Opening the bidding',1,[
 {g:'info',t:'With about 12 points or more, you open the bidding. With a major suit of 5 or more cards, open 1 of that major. Otherwise open your longer minor, clubs or diamonds.'},
 {g:'call',hand:'AQJ85.K73.Q4.J62',c:'',a:'1S',t:'You are first to bid. What do you open?',ok:'13 points and five spades.'},
 {g:'call',hand:'KJ4.AQ72.KJ63.72',c:'',a:'1D',t:'No 5-card major this time.',ok:'14 points. Only four hearts, so you open the longer minor.'},
 {g:'call',hand:'KJ4.AQ7.KJ63.Q72',c:'',a:'1N',t:'Balanced means no singleton, no void and at most one doubleton. With 15 to 17 balanced points, one bid says it all.',ok:'16 balanced points: 1 no trump.'},
 {g:'call',hand:'Q742.K85.J63.Q72',c:'',a:'P',t:'And this one?',ok:'8 points is not enough. Pass.'}]],
['Answering partner',1,[
 {g:'info',t:'When partner opens 1 of a suit, answer with 6 points or more. First choice: raise partner\'s major with 3 or more cards in it. Second: show a 4-card major of your own. Otherwise bid 1 no trump.'},
 {g:'call',hand:'K74.86.A9532.J84',c:'1S P',d:0,a:'2S',t:'Partner opened 1 spade.',ok:'Three spades and 8 points. A simple raise shows about 6 to 9.'},
 {g:'call',hand:'74.KJ86.Q953.J84',c:'1C P',d:0,a:'1H',t:'Partner opened 1 club.',ok:'Show the 4-card major. Partner must bid again.'},
 {g:'call',hand:'74.Q86.KJ53.Q984',c:'1S P',d:0,a:'1N',t:'Partner opened 1 spade.',ok:'8 points, no spade support and nothing to show at the one level.'},
 {g:'call',hand:'74.986.K753.8542',c:'1S P',d:0,a:'P',t:'Partner opened 1 spade.',ok:'With fewer than 6 points, pass.'}]],
['Second hand low, third hand high',1,[
 {g:'trick',hand:'.K83..',trick:['H4'],trump:4,dummy:'.A72..',a:['H3'],t:'You are second to play, and dummy after you has the ace. The old rule says second hand low.',ok:'If you played the king, the ace would swallow it. Let your king wait for a better moment.'},
 {g:'trick',hand:'.K83..',trick:['H4','H6'],trump:4,dummy:'.T52..',a:['HK'],t:'Partner led a low heart and dummy played low. You are third to play. The old rule says third hand high.',ok:'You try to win the trick for your side, or at least force out the ace.'},
 {g:'trick',hand:'.QJ3..',trick:['H4','H6'],trump:4,dummy:'.T52..',a:['HJ'],t:'Third hand again. Your queen and jack are worth the same. Which one do you play?',ok:'Play the lower of equal cards. Partner can then work out that you may also have the queen.'}]],
['The opening lead',1,[
 {g:'info',t:'The player to the left of declarer leads the first card, before dummy is seen. Good leads: the top card of touching honours, such as the king from K Q J, or against no trump the fourth highest card of your longest suit.'},
 {g:'lead',hand:'KQJ5.84.A973.862',trump:4,a:['SK'],t:'They play 3 no trump. Pick your lead.',ok:'The top of a sequence is safe and builds tricks.'},
 {g:'lead',hand:'84.KJ752.A73.862',trump:4,a:['H5'],t:'They play 3 no trump again.',ok:'Fourth highest from the longest suit: king, jack, 7, 5. The long cards may become winners.'},
 {g:'lead',hand:'8642.AK5.T73.862',trump:3,a:['HA','HK'],t:'They play 4 spades.',ok:'Ace and king together make a wonderful lead: you see dummy and still keep control.'}]],
// ----- improver
['Your second bid as opener',2,[
 {g:'call',hand:'K4.KJ73.A85.K842',c:'1C P 1S P',a:'1N',t:'You opened 1 club and partner bid 1 spade.',ok:'A balanced hand with 14 points, no fit for spades. 1 no trump shows 12 to 14.'},
 {g:'call',hand:'KJ73.84.A5.AJ842',c:'1C P 1S P',a:'2S',t:'Partner bid 1 spade.',ok:'Four spades is a fit. A simple raise shows a minimum opening.'},
 {g:'call',hand:'AQ8753.K4.K85.92',c:'1S P 1N P',a:'2S',t:'Partner answered 1 no trump.',ok:'Six spades and a minimum: repeat the suit.'},
 {g:'call',hand:'AQ853.K4.AQ85.K2',c:'1S P 2S P',a:'4S',t:'Partner raised to 2 spades.',ok:'18 points opposite 6 to 9, plus the fit: bid game.'}]],
['Support points',2,[
 {g:'info',hands:[null,null,'KJ75.4.Q9863.J74',null],t:'With a trump fit, short suits are valuable because you can ruff. When you raise partner, add 1 point for a doubleton, 3 for a singleton and 5 for a void.'},
 {g:'call',hand:'KJ75.4.KQ863.J74',c:'1S P',d:0,a:'2N',t:'Partner opened 1 spade. You have 10 high-card points. Now add 3 for the singleton. With 4 trumps and enough for game, there is a special bid.',ok:'13 support points and 4 trumps: Jacoby 2 no trump, a strong raise.',
   gr:{a:'2D',t:'Partner opened 1 spade. You have 10 high-card points. Now add 3 for the singleton. That is enough for game, so do not make a mere invitation. Show your long suit first.',ok:'2 diamonds is forcing. You will bid 4 spades next, and partner knows about your diamonds.'}},
 {g:'call',hand:'KJ75.84.KQ63.J74',c:'1S P',d:0,a:'3S',t:'The same start, but a flatter hand.',ok:'10 points plus 1 for the doubleton: an invitation.'}]],
['Stayman',2,[
 {g:'info',t:'After partner\'s 1 no trump, a bid of 2 clubs has nothing to do with clubs. It asks: do you have a 4-card major? Partner answers 2 hearts, 2 spades, or 2 diamonds for no. You need at least 8 points.'},
 {g:'call',hand:'KJ75.84.KQ63.974',c:'1N P',d:0,a:'2C',t:'Partner opened 1 no trump.',ok:'Four spades and 9 points: ask.'},
 {g:'call',hand:'KJ75.84.KQ63.K74',c:'1N P 2C P 2S P',d:0,a:'4S',t:'Partner showed four spades.',ok:'A 4-4 fit and enough for game.'},
 {g:'call',hand:'KJ4.AQ72.KJ6.Q72',c:'1N P 2C P',a:'2H',t:'Now you opened 1 no trump, and partner asks.',ok:'You show the four hearts.'}]],
['Transfers',2,[
 {g:'info',t:'With 5 or more hearts opposite 1 no trump, bid 2 diamonds. With 5 or more spades, bid 2 hearts. Partner must bid your suit. The strong hand then stays hidden as declarer.'},
 {g:'call',hand:'K9753.84.J63.974',c:'1N P',d:0,a:'2H',t:'Partner opened 1 no trump. You are weak, but with five spades.',ok:'Partner will bid 2 spades, and you will pass. That is safer than 1 no trump.'},
 {g:'call',hand:'KJ4.AQ72.KJ6.Q72',c:'1N P 2H P',a:'2S',t:'You opened 1 no trump and partner bid 2 hearts.',ok:'It asks for spades, so you bid 2 spades whatever you hold.'},
 {g:'call',hand:'K9753.84.AJ6.Q74',c:'1N P 2H P 2S P',d:0,a:'3N',t:'The transfer is done. You have 10 points and exactly five spades.',ok:'It offers partner a choice between 3 no trump and 4 spades.'}]],
['Overcalls',2,[
 {g:'info',t:'When an opponent opens, you can still compete. An overcall shows a good suit of 5 or more cards. At the one level about 8 points is enough. At the two level you need more like 11.'},
 {g:'call',hand:'KQJ85.73.A84.962',c:'1H',d:1,a:'1S',t:'East opened 1 heart.',ok:'A good 5-card suit and 10 points.'},
 {g:'call',hand:'Q8542.K73.Q4.J62',c:'1H',d:1,a:'P',t:'East opened 1 heart again.',ok:'The suit is weak and so is the hand.'},
 {g:'call',hand:'AQ4.KJ7.KQ63.J72',c:'1H',d:1,a:'1N',t:'East opened 1 heart.',ok:'Balanced 15 to 18 points with hearts stopped: overcall 1 no trump.'}]],
['The takeout double',2,[
 {g:'info',t:'When an opponent opens and you double, it means: I have an opening hand, I am short in that suit, and I can support the others. Partner, please bid your best suit.'},
 {g:'call',hand:'KJ85.7.AQ84.K962',c:'1H',d:1,a:'X',t:'East opened 1 heart.',ok:'The perfect shape: short in their suit and four cards in each of the others.'},
 {g:'call',hand:'QT85.732.984.962',c:'1H X P',d:3,a:'1S',t:'West opened 1 heart and partner doubled. You have almost nothing.',ok:'You must bid, even with a weak hand. Passing would leave them playing 1 heart doubled.'}]],
['Weak openings',2,[
 {g:'info',t:'A 6-card suit and 5 to 10 points is opened at the two level, called a weak two. With 7 cards, open at the three level. You steal bidding space from the opponents.'},
 {g:'call',hand:'KQJ853.73.Q84.62',c:'',a:'2S',t:'You are first to bid.',ok:'Six good spades and 8 points.'},
 {g:'call',hand:'7.KQJT853.84.962',c:'',a:'3H',t:'Seven hearts this time.',ok:'With seven cards, start one level higher.'}]],
['Unblocking',2,[
 {g:'end',e:['KQ2.A..','JT.8.9.','A.32.4.','98.9.Q.'],trump:4,l:2,go:4,t:'Dummy has the king and queen of spades, and you have the ace alone. Win all four... if you start with the right card.',ok:'Take the high card from the short hand first. Then nothing blocks the suit.'}]],
['Holding up the ace',2,[
 {g:'trick',hand:'.A73..',trick:['HK','H5','H2'],trump:4,dummy:'.64..',a:['H3'],t:'You play 3 no trump. West leads the king of hearts from a long suit. You must win one trick in another suit later, which East may win. Should you take the ace now?',ok:'Wait. If you take the ace on the third round, East may have no hearts left and cannot give West the rest of the suit.'}]],
// ----- club player
['The negative double',3,[
 {g:'call',hand:'74.KJ86.Q953.K84',c:'1C 1S',d:0,a:'X',t:'Partner opened 1 club and East bid 1 spade. You wanted to bid 1 heart, but now you would need five cards and more strength to bid 2 hearts.',ok:'This double is not for penalty. It shows four hearts and at least 6 points.'},
 {g:'call',hand:'74.KQ863.Q95.842',c:'1C 1D',d:0,a:'1H',t:'Partner opened 1 club and East bid 1 diamond.',ok:'With five hearts and room at the one level, simply bid the suit.'}]],
['The strong 2 clubs',3,[
 {g:'call',hand:'AKQJ5.AK3.KQ4.A2',c:'',a:'2C',t:'You are first to bid, with a huge hand.',ok:'22 points or more: 2 clubs, which is artificial and forcing.'},
 {g:'call',hand:'74.9863.Q953.842',c:'2C P',d:0,a:'2D',t:'Partner opened 2 clubs. You have nothing.',ok:'2 diamonds means: I am waiting, tell me more. You may never pass 2 clubs.'}]],
['Blackwood',3,[
 {g:'info',t:'When slam looks possible and trumps are agreed, 4 no trump asks for aces. The answers go up in steps: 5 clubs none (or all four), 5 diamonds one, 5 hearts two, 5 spades three.'},
 {g:'call',hand:'KQ853.K4.AQ85.92',c:'1S P 3S P 4S P 4N P',a:'5D',t:'You are asked for aces.',sys:0,ok:'One ace: the second step.'},
 {g:'choice',t:'You ask with 4 no trump, holding two aces. Partner answers 5 diamonds. What do you do with spades agreed?',o:['Bid 6 spades: only one ace is missing','Bid 7 spades','Bid 5 spades: too many aces are missing'],a:0,ok:'Two plus one makes three. A small slam can afford to lose one trick.'}]],
['Ducking',3,[
 {g:'choice',hands:['AK842..73.','','75..AK4.',''],t:'Dummy has A K 8 4 2 of spades and no other entry. You have two small spades. How do you win four spade tricks?',o:['Cash the ace and king, then lead a third','Lose the first spade on purpose, then use the ace and king','Finesse'],a:1,ok:'If the missing spades split 3-3, one trick must be lost anyway. Lose it early, while you still have a spade to reach dummy.'}]],
['The throw-in',3,[
 {g:'end',e:['3.54..4','.T9.QJ.','2.AQ..3','.KJ.K.A'],trump:3,l:2,go:3,t:'Spades are trumps. A heart finesse would lose to West\'s king. Can you make West lead hearts for you?',ok:'West wins the club and must lead a heart into your ace and queen, or a diamond that you ruff in one hand while throwing a heart from the other.'}]],
['Counting the hand',3,[
 {g:'choice',t:'West opened 3 diamonds, showing seven. West has also followed to three spades and two hearts. How many clubs can West have at most?',o:['One','Two','Three'],a:0,ok:'Seven plus three plus two is twelve. One card is left. Counting to thirteen turns guesses into certainty.'},
 {g:'choice',t:'East passed as first to bid and has shown the ace and king of hearts and the ace of diamonds. Who has the queen of spades and the king of clubs?',o:['Probably East','West has the king of clubs at least'],a:1,ok:'East has shown 11 points. With the king of clubs as well, East would have opened. So play West for it.'}]],
// ----- advanced
['The simple squeeze',4,[
 {g:'end',e:['AJ.K..','76.4..','2.2..A','KQ.A..'],trump:4,l:2,go:3,t:'West alone guards both spades and hearts. You need all three tricks. Which card makes West give something up?',ok:'On the ace of clubs West has to throw a heart or a spade, and dummy discards the other. This is a squeeze.'}]],
['The crossruff',4,[
 {g:'end',e:['KT..32.','.K.AK.Q','QJ.32..','.AQ..KJ'],trump:3,l:2,go:4,t:'Spades are trumps, and only you have them. Take every remaining trick with your trumps separately.',ok:'Four trumps won four separate tricks. Leading trumps would have wasted two of them.'}]],
['Fighting over their preempt',4,[
 {g:'call',hand:'KQ85.AJ74.4.AQ62',c:'3D',d:1,a:'X',t:'East opened 3 diamonds.',ok:'Still a takeout double at this level: short in diamonds and support for the rest.'},
 {g:'call',hand:'AK4.K7.AQ6.KJ752',c:'3H',d:1,a:'3N',t:'East opened 3 hearts.',ok:'A strong hand with hearts stopped. Do not let them talk you out of game.'}]],
['Bidding a slam',4,[
 {g:'call',hand:'KQ4.AJ7.KQ63.K72',c:'1N P',d:0,a:'6N',t:'Partner opened 1 no trump, 15 to 17 points.',ok:'18 opposite at least 15 makes 33: the target for a small slam in no trump.'},
 {g:'call',hand:'KQJ75.A4.KQJ63.A',c:'1S P 3S P',a:'4N',t:'You opened 1 spade and partner made an invitational raise.',ok:'You need to know about aces, so ask.'}]],
// ----- only in the Greek federation system (fourth value 'gr')
['Greek system: what is different',1,[
 {g:'info',t:'You chose the system of the Greek federation, from its yellow convention card. It is also a five-card major system, so almost everything you learned stays the same. Only a few bids change. Your partner must play it too.'},
 {g:'call',hand:'AQJ85.K73.K4.K62',c:'',a:'1N',t:'Five spades, but also a balanced hand with 16 points. Here 1 no trump may include a 5-card major.',ok:'It describes your strength and shape in one bid.'},
 {g:'call',hand:'74.K86.AQ953.Q84',c:'1S P',d:0,a:'2D',t:'Partner opened 1 spade. You have 11 points. A new suit at the two level needs only 10.',ok:'Partner must bid again.'}],'gr'],
['Greek system: strong answers to a major',2,[
 {g:'info',t:'After partner opens 1 heart or 1 spade, 2 no trump shows a balanced hand with 13 to 15 points and forces to game. 3 no trump is a surprise: it shows 12 to 15 points with 4 or more trumps for partner, and no singleton or void.'},
 {g:'call',hand:'K4.A86.KQ53.Q984',c:'1S P',d:0,a:'2N',t:'Partner opened 1 spade.',ok:'Balanced, 14 points and only two spades.'},
 {g:'call',hand:'KJ74.A8.KQ53.984',c:'1S P',d:0,a:'3N',t:'Partner opened 1 spade.',ok:'Four trumps, 13 points and no short suit. Partner will bid 4 spades or look for more.'}],'gr'],
['Greek system: two-suited overcalls',3,[
 {g:'info',t:'With two 5-card suits you can show both at once. Bidding their suit is called Michaels. Over a minor it shows both majors. Over a major it shows the other major and a minor. A jump to 2 no trump shows the two lowest suits that nobody has bid.'},
 {g:'call',hand:'KQT85.AJ974.4.62',c:'1D',d:1,a:'2D',t:'East opened 1 diamond.',ok:'Both majors, at least 5-5.'},
 {g:'call',hand:'4.62.KQT85.AQ974',c:'1S',d:1,a:'2N',t:'East opened 1 spade.',ok:'The two lowest unbid suits are clubs and diamonds.'}],'gr'],
['Greek system: relay, Gerber and the weak two inquiry',3,[
 {g:'info',t:'Three more tools. After 1 no trump, 2 spades asks partner to bid 3 clubs, so that you can stop in a long minor. 4 clubs is Gerber and asks for aces. After a weak two, 2 no trump asks partner to describe the hand.'},
 {g:'call',hand:'82.T98.4.QJT8432',c:'1N P',d:0,a:'2S',t:'Partner opened 1 no trump. You are weak with very long clubs.',ok:'Partner bids 3 clubs and you pass.'},
 {g:'call',hand:'A62.KQ6.AQJ62.84',c:'2H P',d:0,a:'2N',t:'Partner opened a weak 2 hearts.',ok:'You learn whether partner is minimum or maximum before you decide.'}],'gr']];
const STAGES=['Complete beginner','Beginner','Improver','Club player','Advanced'];

const KINDS=[['open','Bidding: open or pass?'],['resp','Bidding: answer partner'],['rebid','Bidding: your second bid'],['comp','Bidding: they opened'],['conv','Bidding: Stayman, transfers and slams'],['lead','Opening leads'],['e1','Endings: easy'],['e2','Endings: medium'],['e3','Endings: hard'],['k1','Make the contract: easy'],['k2','Make the contract: medium'],['k3','Make the contract: hard'],['mine','My mistakes']];
// Plan steps: l lesson, p practice [kind, how many], h hands finished [mode, how many], m contracts made [against style, how many]
const PLAN=[
['Start from zero: learn what a trick is, then play hands without any bidding.',[['l','What bridge is'],['l','Winning a trick'],['l','Trumps'],['l',"Partner's cards on the table"],['l','Counting points'],['h','easy',2,'Play 2 hands without bidding'],['p','e1',5,'Solve 5 easy endings'],['m',0,2,'Make 2 contracts']]],
['You know the rules. Learn the four basic ways to win tricks, and your first bids.',[['l','The finesse'],['l','Drawing trumps'],['l','Ruffing in dummy'],['l','What a contract means'],['l','Opening the bidding'],['p','open',10,'Decide 10 times: open or pass'],['l','Answering partner'],['p','resp',10,'Answer partner 10 times'],['l','Second hand low, third hand high'],['l','The opening lead'],['p','k1',5,'Make 5 easy contracts'],['h','full',3,'Play 3 full hands with bidding']]],
['Bid more accurately and learn the two conventions everybody plays.',[['l','Your second bid as opener'],['l','Support points'],['p','rebid',10,'Choose 10 second bids'],['l','Stayman'],['l','Transfers'],['p','conv',10,'10 Stayman, transfer and slam decisions'],['l','Overcalls'],['l','The takeout double'],['l','Weak openings'],['p','comp',10,'Compete 10 times'],['l','Unblocking'],['l','Holding up the ace'],['p','lead',10,'Pick 10 opening leads'],['p','e2',10,'Solve 10 medium endings'],['m',1,4,'Make 4 contracts against Steady']]],
['Your bidding is sound. Work on card reading and the finer points of play.',[['l','The negative double'],['l','The strong 2 clubs'],['l','Blackwood'],['l','Ducking'],['l','The throw-in'],['l','Counting the hand'],['p','k2',10,'Make 10 medium contracts'],['p','conv',25,'25 Stayman, transfer and slam decisions'],['p','lead',25,'Pick 25 opening leads'],['m',2,6,'Make 6 contracts against Strong']]],
['Hard contracts, squeezes and expert opponents. Review every hand.',[['l','The simple squeeze'],['l','The crossruff'],['l','Fighting over their preempt'],['l','Bidding a slam'],['p','e3',15,'Solve 15 hard endings'],['p','k3',10,'Make 10 hard contracts'],['p','comp',30,'Compete 30 times'],['m',3,10,'Make 10 contracts against Expert']]]];
for(const s of PLAN)for(const x of s[1])if(x[0]=='l'){x[2]=x[1];x[1]=LESSONS.findIndex(l=>l[0]==x[2]);x[3]=x[2]}
const WORDS=[['Trick','Four cards, one from each player. The best card wins it.'],['Trumps','The suit that beats all others in this hand.'],['Ruff','To play a trump when you cannot follow suit.'],['Declarer','The player who tries to make the contract, playing two hands.'],['Dummy',"Declarer's partner, whose cards lie face up."],['Defenders','The other side, trying to stop the contract.'],['Contract','The final bid: how many tricks above six, and which trumps.'],['Major and minor','Spades and hearts are majors. Diamonds and clubs are minors.'],['Singleton, doubleton, void','One card, two cards or no cards in a suit.'],['Balanced','No void, no singleton and at most one doubleton.'],['Vulnerable','Bigger bonuses, and bigger penalties when you fail.'],['Game and slam','Contracts with a large bonus: enough for 100 points, or 12 to 13 tricks.'],['Finesse','Trying to win with a lower card while a higher one is out.'],['Convention','A bid with an agreed special meaning.']];

// Steps added to the plan when the Greek system is chosen.
const PLAN_GR=[[],[],[],[],[]];
const LGR=i=>LESSONS[i][3]=='gr';
PLAN_GR.forEach((a,g)=>{a.length=0;LESSONS.forEach((l,i)=>{if(l[3]=='gr'&&l[1]==g)a.push(['l',i,l[0],l[0]])})});
const GREEK=[['Spades, hearts, diamonds, clubs','Πίκες, κούπες, καρά, σπαθιά'],['Ace, king, queen, jack','Άσος, ρήγας, ντάμα, βαλές'],['No trump (NT)','Χωρίς ατού (ΧΑ)'],['Trumps','Ατού'],['Trick','Λεβέ'],['Bidding, a bid','Αγορά'],['Pass, double, redouble','Πάσο, κοντρ, σουρκόντρ'],['Contract','Συμβόλαιο'],['Declarer, dummy','Εκτελεστής, μορ'],['Game, slam','Μανς, σλεμ'],['Major, minor','Μαζέρ, μινέρ'],['Five-card majors','Πεντάφυλλα μαζέρ'],['Fit','Φιτ'],['Finesse','Εμπάς'],['Singleton, doubleton, void','Σόλο, δίφυλλο, σικάν'],['Balanced hand','Ομαλό χέρι'],['Points','Πόντοι'],['Partner','Συμπαίκτης']];
