await figma.setCurrentPageAsync(await figma.getNodeByIdAsync('1:2'));
await Promise.all([{family:'Nunito',style:'Bold'},{family:'Nunito',style:'Regular'},
  {family:'Baloo 2',style:'ExtraBold'},{family:'Andika',style:'Bold'}].map(f=>figma.loadFontAsync(f)));
const H={bg:'e6b35beef8810ba48c420b427a432bf954b7280a',
  turtle:'8757d240803002ddb8902752a3148bab877dacd1',
  cheer:'7a3e5e0b82909c03ad47094cd13d8186c82a1d1a',
  hint:'83d046ae18746dac0f7914aa1634838bb9955c8f',
  avatar:'f8f114a00b94f0aafc71d92e039ac31254b3cb60',
  t01:'23eb125cb2206d6677d27d2cfd2385a21dd5e1b0',
  star:'a0ae777a5d2869e2d4c0859fe4036487f92833c8'};
const V={white:$fig.getVar('VariableID:2:4'),blue:$fig.getVar('VariableID:2:5'),
  gold:$fig.getVar('VariableID:2:7'),green:$fig.getVar('VariableID:2:8'),
  ink:$fig.getVar('VariableID:2:10'),muted:$fig.getVar('VariableID:2:11'),
  r20:$fig.getVar('VariableID:2:47'),r32:$fig.getVar('VariableID:2:48')};
const solid=c=>[{type:'SOLID',color:c}],img=h=>[{type:'IMAGE',imageHash:h,scaleMode:'FIT'}];
const art=(h,x,y,w,hg)=>$fig.rectangle({name:'AI illustration',x,y,width:w,height:hg,fills:img(h)});
const rect=(name,x,y,w,h,c,r=V.r20)=>$fig.rectangle({name,x,y,width:w,height:h,cornerRadius:r,fills:solid(c)});
const text=(s,x,y,size=32,family='Nunito',style='Bold',color=V.ink)=>
  $fig.text({name:s,characters:s,x,y,fontName:{family,style},fontSize:size,fills:solid(color)});
const bg=()=> $fig.rectangle({name:'Sea and sky',x:0,y:0,width:1280,height:800,fills:[{type:'IMAGE',imageHash:H.bg,scaleMode:'FILL'}]});
const btn=(label,x,y,kind='primary')=>$fig.instance('11:109',{name:label,x,y,props:{Kind:kind,Label:label}});
const profile=$fig.variants({name:'ProfileCard'},['default','selected'].map(state=>
  $fig.component({name:'State='+state,width:250,height:300,fills:[]},[
    rect('Profile surface',0,0,250,300,V.white,V.r32),
    $fig.ellipse({name:'Avatar surround',x:41,y:30,width:168,height:168,fills:solid(state==='selected'?V.gold:V.blue)}),
    art(H.avatar,50,38,150,150),
    text('Bin',95,218,36)
  ])));
const frames=[];
function screen(name,x,y,children){const n=$fig.frame({name,x,y,width:1280,height:800,clipsContent:true,fills:solid(V.white)},children);frames.push(n);return n}
screen('S00/Empty/Tablet',0,950,[bg(),rect('Welcome panel',120,90,1040,620,V.white,V.r32),
  art(H.turtle,185,190,270,330),text('Choose your explorer!',440,150,48,'Baloo 2','ExtraBold'),
  text('Chưa có hồ sơ bé. Hãy tạo một hồ sơ nhé!',440,240,25,'Nunito','Regular'),
  btn('Create profile',480,465),text('Mỗi bé có hành trình riêng.',440,575,24,'Nunito','Regular')]);
screen('S00/Default/Tablet',1350,950,[bg(),rect('Selection panel',90,55,1100,680,V.white,V.r32),
  text('Who is exploring today?',190,78,48,'Baloo 2','ExtraBold'),
  text('Chọn hồ sơ để tiếp tục',190,140,26,'Nunito','Regular'),
  $fig.instance(profile,{name:'Bin selected',x:188,y:215,props:{State:'selected'}}),
  $fig.instance(profile,{name:'Na',x:515,y:215,props:{State:'default'}}),
  rect('Add a child',842,215,250,300,V.white,V.r32),
  $fig.ellipse({name:'Add touch area',x:890,y:272,width:154,height:154,fills:solid(V.blue)}),
  text('+',942,280,82,'Nunito','Bold',V.white),text('Add profile',867,446,32),
  btn('Continue',516,590)]);
screen('S00/Create/Tablet',2700,950,[bg(),rect('Create panel',105,50,1070,700,V.white,V.r32),
  text('Make your explorer',175,67,48,'Baloo 2','ExtraBold'),
  text('Chọn hình và đặt tên cho bé',175,127,25,'Nunito','Regular'),
  rect('Avatar selected',205,215,205,215,V.gold,V.r32),art(H.avatar,218,230,180,180),
  rect('Avatar option',452,215,205,215,V.white,V.r32),art(H.turtle,470,232,170,170),
  rect('Avatar option',699,215,205,215,V.white,V.r32),art(H.cheer,716,232,170,170),
  text('Your name',220,482,32),rect('Name input',220,535,510,78,V.white,V.r20),
  text('Bin',250,548,36,'Andika','Bold'),btn('Create profile',760,548)]);
const lessons=['Flashcards','Listen & pick','Fill letters','Match pairs','Story time','Review'];
function topic(state,x,y){
  let status=state==='Locked'?['locked','locked','locked','locked','locked','locked']:
    state==='Open'?['done','open','locked','locked','locked','locked']:
    state==='Done'?['done','done','done','done','done','done']:
    state==='Today'?['done','today','locked','locked','locked','locked']:
    ['done','today','locked','locked','locked','locked'];
  const ch=[bg(),rect('Title panel',40,35,1200,143,V.white,V.r32),
    text('Greetings & Me',152,50,46,'Baloo 2','ExtraBold'),
    text('Chào hỏi và em · 6 trạm',154,112,25,'Nunito','Regular'),
    art(H.t01,42,35,115,115),
    rect('Progress panel',950,58,250,82,V.white,V.r20),
    $fig.instance('24:270',{name:'Progress',x:964,y:88,width:220,props:{State:state==='Done'?'complete':'quarter'}})];
  for(let i=0;i<6;i++){
    const col=i%3,row=Math.floor(i/3),xx=225+col*348,yy=208+row*272;
    ch.push($fig.instance('24:305',{name:lessons[i]+' / '+status[i],x:xx,y:yy,props:{State:status[i]}}));
    ch.push(rect('Station name',xx-28,yy+183,200,52,V.white,V.r20));
    ch.push(text(lessons[i],xx-20,yy+190,32));
  }
  ch.push(btn(state==='Done'?'Back to map':state==='Locked'?'See first island':'Start today',460,720));
  screen('S02/'+state+'/Tablet',x,y,ch);
}
topic('Default',0,1850);topic('Locked',1350,1850);topic('Open',2700,1850);
topic('Done',4050,1850);topic('Today',5400,1850);
await $fig.done();
const pc=profile.node;pc.children[0].x=20;pc.children[0].y=20;pc.children[1].x=290;pc.children[1].y=20;
pc.resizeWithoutConstraints(560,340);pc.x=2200;pc.y=0;
return {frames:frames.map(f=>({id:f.node.id,name:f.node.name})),profile:pc.id};
