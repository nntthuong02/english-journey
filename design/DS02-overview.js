await figma.setCurrentPageAsync(await figma.getNodeByIdAsync('0:1'));
await figma.loadFontAsync({family:'Nunito',style:'Bold'});
const white=[{type:'SOLID',color:'#FFFFFF'}],ink=[{type:'SOLID',color:'#1F2A44'}];
const label=(s,x,y)=>$fig.text({name:s,characters:s,x,y,fontName:{family:'Nunito',style:'Bold'},fontSize:25,fills:ink});
const inst=(id,x,y,props,name)=>$fig.instance(id,{name:name||id,x,y,props});
const a=$fig.frame({name:'DS02/Practice/Overview',x:0,y:950,width:1600,height:950,fills:white},[
  label('Flashcard · front / back',35,20),
  inst('24:359',35,75,{State:'front'}),inst('24:359',535,75,{State:'back'}),
  label('LetterTile · 6 states',1065,25),
  ...['default','selected','correct','wrong','hidden-slot','disabled'].map((s,i)=>inst('24:225',1060+(i%3)*130,85+Math.floor(i/3)*120,{State:s},s)),
  label('PictureCard',1060,365),inst('24:244',1060,420,{State:'selected'}),
  label('MatchLine',1060,705),inst('24:257',1060,755,{State:'correct'})
]);
const b=$fig.frame({name:'DS02/Map/Overview',x:1650,y:950,width:1600,height:1000,fills:white},[
  label('TopBarKid',30,20),inst('11:125',30,75,{}),
  label('IslandNode · 4 states',30,195),
  ...['locked','current','done','review-badge'].map((s,i)=>inst('11:79',30+i*300,245,{State:s},s)),
  label('StationNode · 4 states',30,560),
  ...['locked','open','done','today'].map((s,i)=>inst('24:305',30+i*250,610,{State:s},s)),
  label('Mascot',1080,560),inst('24:326',1100,630,{State:'cheer'})
]);
const c=$fig.frame({name:'DS02/Feedback/Overview',x:3300,y:950,width:1800,height:1400,fills:white},[
  label('RewardModal',30,20),inst('24:292',30,75,{State:'star'}),
  label('FeedbackToast',500,20),
  ...['correct','try-again','hint'].map((s,i)=>inst('24:282',500,75+i*125,{State:s},s)),
  label('RecordButton',900,20),
  ...['idle','recording','has-recording','playing'].map((s,i)=>inst('24:337',900+i*105,75,{State:s},s)),
  label('ProgressBar',900,200),inst('24:270',900,255,{State:'half'}),
  label('AudioButton',1250,200),inst('24:488',1250,255,{State:'normal-idle'}),
  label('Button',900,345),inst('24:460',900,400,{State:'primary-default'}),
  label('ParentCard',30,520),inst('24:440',30,580,{State:'default'}),
  label('SubtitleKaraoke',500,520),inst('24:451',500,580,{State:'full'}),
  label('VirtualKeyboard',30,850),inst('24:371',30,910,{State:'qwerty'})
]);
await $fig.done();return {frames:[a,b,c].map(n=>({id:n.node.id,name:n.node.name}))};
