const page=await figma.getNodeByIdAsync('0:1');
await figma.setCurrentPageAsync(page);
await Promise.all([
  {family:'Nunito',style:'Bold'}, {family:'Nunito',style:'Regular'},
  {family:'Baloo 2',style:'ExtraBold'}, {family:'Andika',style:'Bold'},
  {family:'Andika',style:'Regular'}
].map(f=>figma.loadFontAsync(f)));
const V={white:$fig.getVar('VariableID:2:4'),blue:$fig.getVar('VariableID:2:5'),
  pressed:$fig.getVar('VariableID:2:6'),gold:$fig.getVar('VariableID:2:7'),
  green:$fig.getVar('VariableID:2:8'),red:$fig.getVar('VariableID:2:9'),
  ink:$fig.getVar('VariableID:2:10'),muted:$fig.getVar('VariableID:2:11'),
  r12:$fig.getVar('VariableID:2:46'),r20:$fig.getVar('VariableID:2:47'),
  r32:$fig.getVar('VariableID:2:48'),s16:$fig.getVar('VariableID:2:42'),
  s24:$fig.getVar('VariableID:2:43')};
const H={turtle:'8757d240803002ddb8902752a3148bab877dacd1',
  cheer:'7a3e5e0b82909c03ad47094cd13d8186c82a1d1a',
  hint:'83d046ae18746dac0f7914aa1634838bb9955c8f',
  sad:'79281d2bf6484f09c41f887e8592b5828b85c49a',
  sleep:'bc525ed2d4e2208269a849841d1a84486c7802e5',
  t01:'23eb125cb2206d6677d27d2cfd2385a21dd5e1b0',
  star:'a0ae777a5d2869e2d4c0859fe4036487f92833c8',
  lock:'908bcd50241a9123d50252b895aa04768b82a875',
  speaker:'25f2e7be03c668f428269867bdd48cd8f794d9e8',
  avatar:'f8f114a00b94f0aafc71d92e039ac31254b3cb60'};
const p=c=>[{type:'SOLID',color:c}];
const im=h=>[{type:'IMAGE',imageHash:h,scaleMode:'FIT'}];
const tx=(s,size=24,font='Nunito',style='Bold',color=V.ink,x=0,y=0)=>
  $fig.text({name:s,characters:s,x,y,fontName:{family:font,style},fontSize:size,fills:p(color)});
const pic=(h,x,y,w,hg)=>$fig.rectangle({name:'Artwork',x,y,width:w,height:hg,fills:im(h)});
const simple=(name,states,draw,w,h)=>{
  const set=$fig.variants({name},states.map((state,i)=>
    $fig.component({name:'State='+state,width:w,height:h,clipsContent:false,fills:[]},draw(state,i))));
  return {name,set,count:states.length};
};
const made=[];
made.push(simple('LetterTile',['default','selected','correct','wrong','hidden-slot','disabled'],(s)=>{
  const bg=s==='correct'?V.green:s==='wrong'?V.red:s==='selected'?V.blue:V.white;
  const fg=['correct','wrong','selected'].includes(s)?V.white:V.ink;
  return [$fig.rectangle({name:'Tile',x:0,y:0,width:72,height:88,cornerRadius:V.r20,fills:p(bg),strokes:p(s==='hidden-slot'?V.muted:V.blue),strokeWeight:s==='selected'?4:2,opacity:s==='disabled'?.45:1}),
    tx(s==='hidden-slot'?'_':'A',40,'Andika','Bold',fg,21,16)];
},72,88));
made.push(simple('PictureCard',['default','selected','correct','wrong'],s=>[
  $fig.rectangle({name:'Card',x:0,y:0,width:224,height:224,cornerRadius:V.r20,fills:p(V.white),strokes:p(s==='correct'?V.green:s==='wrong'?V.red:s==='selected'?V.blue:V.white),strokeWeight:5}),
  pic(H.turtle,20,20,184,184)
],224,224));
made.push(simple('MatchLine',['dragging','correct','wrong'],s=>[
  $fig.rectangle({name:'Connection',x:0,y:30,width:240,height:10,cornerRadius:5,fills:p(s==='correct'?V.green:s==='wrong'?V.red:V.blue)}),
  $fig.ellipse({name:'Start',x:0,y:20,width:30,height:30,fills:p(V.white),strokes:p(s==='correct'?V.green:s==='wrong'?V.red:V.blue),strokeWeight:5}),
  $fig.ellipse({name:'End',x:210,y:20,width:30,height:30,fills:p(V.white),strokes:p(s==='correct'?V.green:s==='wrong'?V.red:V.blue),strokeWeight:5})
],240,70));
made.push(simple('ProgressBar',['empty','quarter','half','complete'],(s,i)=>[
  $fig.rectangle({name:'Track',x:0,y:0,width:280,height:26,cornerRadius:13,fills:p(V.white),strokes:p(V.blue),strokeWeight:2}),
  ...(i?[$fig.rectangle({name:'Progress',x:2,y:2,width:[0,69,138,276][i],height:22,cornerRadius:11,fills:p(V.green)})]:[])
],280,26));
made.push(simple('FeedbackToast',['correct','try-again','hint'],s=>[
  $fig.rectangle({name:'Toast',x:0,y:0,width:330,height:100,cornerRadius:V.r32,fills:p(s==='correct'?V.green:s==='try-again'?V.gold:V.blue)}),
  tx(s==='correct'?'Great job!':s==='try-again'?'Try again!':'Here is a hint',27,'Nunito','Bold',V.white,25,29)
],330,100));
made.push(simple('RewardModal',['star','sticker'],s=>[
  $fig.rectangle({name:'Modal surface',x:0,y:0,width:420,height:380,cornerRadius:V.r32,fills:p(V.white),strokes:p(V.gold),strokeWeight:5}),
  pic(s==='star'?H.star:H.turtle,130,35,160,160),
  tx(s==='star'?'You earned a star!':'A new sticker!',32,'Baloo 2','ExtraBold',V.ink,45,210),
  $fig.rectangle({name:'Continue button',x:90,y:290,width:240,height:70,cornerRadius:35,fills:p(V.blue)}),
  tx('Continue',27,'Nunito','Bold',V.white,149,306)
],420,380));
made.push(simple('StationNode',['locked','open','done','today'],s=>[
  $fig.ellipse({name:'Station disc',x:8,y:0,width:128,height:128,fills:p(s==='locked'?V.muted:s==='today'?V.gold:s==='done'?V.green:V.blue),opacity:s==='locked'?.55:1}),
  pic(s==='locked'?H.lock:s==='done'?H.star:H.t01,26,15,92,92),
  $fig.rectangle({name:'Station label',x:0,y:130,width:144,height:48,cornerRadius:24,fills:p(V.white)}),
  tx(s==='locked'?'Locked':s==='open'?'Open':s==='done'?'Done':'Today',20,'Nunito','Bold',V.ink,34,140)
],144,178));
made.push(simple('Mascot',['hello','cheer','hint','sad-soft','sleep'],s=>[
  pic(({hello:H.turtle,cheer:H.cheer,hint:H.hint,'sad-soft':H.sad,sleep:H.sleep})[s],0,0,180,180)
],180,180));
made.push(simple('RecordButton',['idle','recording','has-recording','playing'],s=>[
  $fig.ellipse({name:'Touch target',x:0,y:0,width:80,height:80,fills:p(s==='recording'?V.red:V.blue)}),
  $fig.ellipse({name:'Microphone head',x:30,y:18,width:20,height:28,cornerRadius:10,fills:p(V.white)}),
  $fig.rectangle({name:'Microphone stem',x:37,y:47,width:6,height:14,fills:p(V.white)}),
  $fig.rectangle({name:'Microphone base',x:26,y:61,width:28,height:5,cornerRadius:3,fills:p(V.white)}),
  ...(s==='has-recording'?[$fig.ellipse({name:'Recording badge',x:54,y:0,width:26,height:26,fills:p(V.green)})]:[])
],80,80));
made.push(simple('Flashcard',['front','back'],s=>[
  $fig.rectangle({name:'Card surface',x:0,y:0,width:480,height:560,cornerRadius:V.r32,fills:p(V.white),strokes:p(V.blue),strokeWeight:3}),
  ...(s==='front'?[pic(H.turtle,90,55,300,330),tx('Tap to turn',26,'Nunito','Bold',V.muted,150,460)]:[
    tx('turtle',64,'Andika','Bold',V.ink,114,85),tx('/ˈtɝː.t̬əl/',20,'Nunito','Regular',V.muted,156,178),
    tx('con rùa',28,'Nunito','Bold',V.ink,170,240),tx('I see a turtle.',32,'Andika','Regular',V.ink,75,320),
    pic(H.speaker,205,410,70,70)
  ])
],480,560));
made.push(simple('VirtualKeyboard',['few-keys','qwerty'],s=>{
  const chars=s==='few-keys'?'ABCEIOT':'QWERTYUIOPASDFGHJKLZXCVBNM';
  const keys=[];const cols=s==='few-keys'?7:10;
  for(let i=0;i<chars.length;i++){const x=(i%cols)*63,y=Math.floor(i/cols)*66;
    keys.push($fig.rectangle({name:'Key '+chars[i],x,y,width:58,height:60,cornerRadius:V.r12,fills:p(V.white),strokes:p(V.blue),strokeWeight:2}),tx(chars[i],32,'Andika','Bold',V.ink,x+17,y+8));}
  return keys;
},630,198));
made.push(simple('ParentCard',['default','highlight'],s=>[
  $fig.rectangle({name:'Parent card',x:0,y:0,width:340,height:180,cornerRadius:V.r20,fills:p(V.white),strokes:p(s==='highlight'?V.blue:V.muted),strokeWeight:2}),
  tx('Words learned',25,'Nunito','Bold',V.ink,24,25),tx('128',48,'Baloo 2','ExtraBold',V.blue,24,72),
  tx('Từ đã học',18,'Nunito','Regular',V.muted,24,135)
],340,180));
made.push(simple('SubtitleKaraoke',['full','keywords','hidden'],s=>[
  $fig.rectangle({name:'Subtitle panel',x:0,y:0,width:620,height:100,cornerRadius:V.r20,fills:p(V.ink)}),
  ...(s==='hidden'?[]:[tx(s==='keywords'?'I see a ...':'I see a turtle.',32,'Andika','Bold',V.white,40,25)])
],620,100));
made.push(simple('Button DS02',['primary-default','primary-pressed','primary-disabled','secondary-default','secondary-pressed','secondary-disabled','icon-default','icon-pressed','icon-disabled'],s=>{
  const kind=s.split('-')[0],state=s.split('-')[1],bg=kind==='secondary'?V.white:state==='pressed'?V.pressed:V.blue;
  return [$fig.rectangle({name:'Button surface',x:0,y:0,width:240,height:72,cornerRadius:36,fills:p(bg),strokes:p(kind==='secondary'?V.blue:V.white),strokeWeight:2,opacity:state==='disabled'?.45:1}),
    ...(kind==='icon'?[pic(H.speaker,88,8,56,56)]:[tx('Continue',26,'Nunito','Bold',kind==='secondary'?V.ink:V.white,64,18)])];
},240,72));
made.push(simple('AudioButton DS02',['normal-idle','normal-playing','slow-idle','slow-playing'],s=>[
  $fig.ellipse({name:'Touch target',x:0,y:0,width:72,height:72,fills:p(s.endsWith('playing')?V.gold:V.white)}),
  pic(s.startsWith('slow')?'ea7c2168e1a394536931919ac13ec26690e600ac':H.speaker,6,6,60,60)
],72,72));
await $fig.done();
let x=2200,y=50;const out=[];
for(const m of made){const cs=m.set.node;const cols=Math.min(3,cs.children.length),gap=20,pad=30;
  const cw=Math.max(...cs.children.map(c=>c.width)),ch=Math.max(...cs.children.map(c=>c.height));
  cs.children.forEach((c,i)=>{c.x=pad+(i%cols)*(cw+gap);c.y=pad+Math.floor(i/cols)*(ch+gap)});
  cs.resizeWithoutConstraints(pad*2+cols*cw+(cols-1)*gap,pad*2+Math.ceil(cs.children.length/cols)*ch+(Math.ceil(cs.children.length/cols)-1)*gap);
  cs.x=x;cs.y=y;y+=cs.height+50;out.push({name:m.name,id:cs.id,variants:m.count});
}
return {sets:out};

