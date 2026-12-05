const page = await figma.getNodeByIdAsync('0:1');
await figma.setCurrentPageAsync(page);
await Promise.all([
  {family:'Nunito',style:'Bold'}, {family:'Nunito',style:'Regular'},
  {family:'Baloo 2',style:'ExtraBold'}
].map(f => figma.loadFontAsync(f)));
const H = {
  speaker:'25f2e7be03c668f428269867bdd48cd8f794d9e8',
  turtle_speed:'ea7c2168e1a394536931919ac13ec26690e600ac',
  sticker_album:'02de5fd6b244f30177abf083ead22c1a324ddf29',
  parent_gear:'f737cf3097fc50f5f038c01ed5ede598281fc680',
  star:'a0ae777a5d2869e2d4c0859fe4036487f92833c8',
  lock:'908bcd50241a9123d50252b895aa04768b82a875',
  check:'800de81e0d01fb9ec12a84d2e3732d92214262d3',
  review_cards:'1a05407ca144918c0107fa120010633910e92751',
  play_today:'cb95a8186b2716774a7a9a159b86664559935744',
  arrow_right:'6a8d2120d4d42dffa13f54178fa10cea58f39975',
  avatar_kid:'f8f114a00b94f0aafc71d92e039ac31254b3cb60',
  heart:'4e03585302ac00e384eb74bd0dc3386e4761c17e',
  t01:'23eb125cb2206d6677d27d2cfd2385a21dd5e1b0',
  turtle:'8757d240803002ddb8902752a3148bab877dacd1'
};
const img=h=>[{type:'IMAGE',imageHash:h,scaleMode:'FIT'}];
const solid=c=>[{type:'SOLID',color:c}];
const ink='#1F2A44', white='#FFFFFF', blue='#2F80ED', gold='#FFB020';
const iconNames=['speaker','turtle_speed','sticker_album','parent_gear','star','lock','check','review_cards','play_today','arrow_right','avatar_kid','heart'];
const icons=$fig.variants({name:'Icon'},iconNames.map(name=>
  $fig.component({name:'Name='+name,width:72,height:72,fills:[]},[
    $fig.rectangle({name:'Artwork',x:0,y:0,width:72,height:72,fills:img(H[name])})
  ])
));
const icon=(name,x,y,size=52)=>$fig.instance(icons,{name:'Icon/'+name,x,y,width:size,height:size,props:{Name:name}});
const en=(s,size=24)=>$fig.text({name:'English',characters:s,fontName:{family:'Nunito',style:'Bold'},fontSize:size,fills:solid(ink),textAlignHorizontal:'CENTER'}).textProp('English');
const vi=(s,size=18)=>$fig.text({name:'Vietnamese',characters:s,fontName:{family:'Nunito',style:'Regular'},fontSize:size,fills:solid(ink),textAlignHorizontal:'CENTER'}).textProp('Vietnamese');
const states=['done','review-badge','current','locked'];
const island=$fig.variants({name:'IslandNode'},states.map(state=>{
  const locked=state==='locked', current=state==='current';
  const art=$fig.rectangle({name:'Island art',x:16,y:2,width:208,height:155,fills:img(H.t01),opacity:locked?.52:1});
  const pill=$fig.autoLayout({name:'Name pill',x:0,y:156,width:240,height:75,layoutMode:'VERTICAL',primaryAxisAlignItems:'CENTER',counterAxisAlignItems:'CENTER',itemSpacing:0,cornerRadius:32,fills:solid(white)},[en('Greetings & me'),vi('Chào hỏi và em')]);
  const children=[];
  if(current) children.push($fig.ellipse({name:'Current glow',x:3,y:-1,width:234,height:171,fills:solid('#FFEF85'),opacity:.85}));
  children.push(art,pill);
  if(locked) children.push(icon('lock',173,91,54));
  if(state==='done'||state==='review-badge') children.push(icon('star',9,8,50));
  if(state==='review-badge') children.push($fig.ellipse({name:'Review badge',x:183,y:5,width:48,height:48,fills:solid('#EB5757')}),
    $fig.text({name:'Review count',x:198,y:10,characters:'3',fontName:{family:'Nunito',style:'Bold'},fontSize:27,fills:solid(white)}));
  return $fig.component({name:'State='+state,width:240,height:231,fills:[],clipsContent:false,opacity:locked?.68:1},children);
}));
const button=$fig.variants({name:'Button'},['primary','secondary'].map(kind=>
  $fig.component({name:'Kind='+kind,width:247,height:72,cornerRadius:36,fills:solid(kind==='primary'?blue:white),strokes:solid(kind==='primary'?white:blue),strokeWeight:3},[
    icon(kind==='primary'?'play_today':'review_cards',12,5,62),
    $fig.text({name:'Label',x:81,y:21,characters:kind==='primary'?'Bài hôm nay':'Ôn tập (3)',fontName:{family:'Nunito',style:'Bold'},fontSize:24,fills:solid(kind==='primary'?white:ink)}).textProp('Label')
  ])
));
const audio=$fig.variants({name:'AudioButton'},['normal','slow'].map(speed=>
  $fig.component({name:'Speed='+speed,width:72,height:72,cornerRadius:36,fills:solid(white)},[
    icon(speed==='normal'?'speaker':'turtle_speed',4,4,64)
  ])
));
const topbar=$fig.component({name:'TopBarKid',width:1176,height:84,cornerRadius:30,fills:solid(white)},[
  icon('avatar_kid',10,6,72),
  $fig.text({name:'Child name',x:92,y:23,characters:'Bin',fontName:{family:'Nunito',style:'Bold'},fontSize:27,fills:solid(ink)}),
  icon('star',831,9,64),
  $fig.text({name:'Stars count',x:896,y:26,characters:'128',fontName:{family:'Nunito',style:'Bold'},fontSize:24,fills:solid(ink)}),
  $fig.instance(audio,{name:'Listen',x:952,y:6,props:{Speed:'normal'}}),
  icon('sticker_album',1027,9,64),
  icon('parent_gear',1099,9,64)
]);
const overview=$fig.frame({name:'Foundations/Overview r2',x:0,y:0,width:1500,height:900,fills:solid('#FFF9EC'),clipsContent:true},[
  $fig.text({name:'Heading',x:45,y:28,characters:'Kiddo English · Sunny Island',fontName:{family:'Baloo 2',style:'ExtraBold'},fontSize:36,fills:solid(ink)}),
  $fig.instance(topbar,{x:45,y:103}),
  $fig.instance(button,{x:45,y:225,props:{Kind:'primary'}}),
  $fig.instance(button,{x:314,y:225,props:{Kind:'secondary'}}),
  $fig.instance(audio,{x:594,y:225,props:{Speed:'normal'}}),
  $fig.instance(audio,{x:682,y:225,props:{Speed:'slow'}}),
  ...states.map((state,i)=>$fig.instance(island,{x:45+i*285,y:345,props:{State:state}})),
  ...iconNames.map((name,i)=>icon(name,45+(i%12)*112,690,72))
]);
await $fig.done();
for(const [set,cols,x,y] of [[icons,4,1560,80],[island,2,1560,440],[button,2,1560,1060],[audio,2,1560,1320]]){
  const n=set.node,vs=n.children,cw=Math.max(...vs.map(v=>v.width)),ch=Math.max(...vs.map(v=>v.height));
  vs.forEach((v,i)=>{v.x=24+(i%cols)*(cw+20);v.y=24+Math.floor(i/cols)*(ch+20)});
  n.resizeWithoutConstraints(cols*cw+(cols-1)*20+48,Math.ceil(vs.length/cols)*ch+(Math.ceil(vs.length/cols)-1)*20+48);
  n.x=x;n.y=y;
}
topbar.node.x=1560;topbar.node.y=1600;
return {Icon:icons.node.id,IslandNode:island.node.id,Button:button.node.id,AudioButton:audio.node.id,TopBarKid:topbar.node.id,overview:overview.node.id,variants:{icons:icons.node.children.length,island:island.node.children.length,button:button.node.children.length,audio:audio.node.children.length}};
