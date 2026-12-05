const page=await figma.getNodeByIdAsync('1:2');
await figma.setCurrentPageAsync(page);
await Promise.all([{family:'Baloo 2',style:'ExtraBold'},{family:'Nunito',style:'Bold'},{family:'Nunito',style:'Regular'}].map(f=>figma.loadFontAsync(f)));
const v=id=>$fig.getVar('VariableID:2:'+id), solid=x=>[{type:'SOLID',color:x}];
const [bg,surface,primary,accent,text,muted,space24,rad20]=[v(3),v(4),v(5),v(7),v(10),v(11),v(43),v(47)];
const title=$fig.getStyle('S:50a63971c7196a569f9c6529ba3911e52b80fead,');
const ui=$fig.getStyle('S:1b415d511e1150b4c3c97002291d278fd5efb24d,');
const home=$fig.frame({name:'S01/Default/Tablet',x:0,y:0,width:1280,height:800,fills:solid(bg),clipsContent:true},[
  $fig.rectangle({name:'Sky',x:0,y:0,width:1280,height:800,fills:solid('#DDF5FF')}),
  $fig.ellipse({name:'sun glow',x:1020,y:-112,width:340,height:340,fills:solid('#FFF1A5'),opacity:.5}),
  $fig.ellipse({name:'cloud 1',x:85,y:118,width:240,height:55,fills:solid('#FFFFFF'),opacity:.72}),
  $fig.ellipse({name:'cloud 2',x:905,y:120,width:195,height:45,fills:solid('#FFFFFF'),opacity:.8}),
  $fig.instance('2:117',{name:'Top bar · kid',x:52,y:22}),
  $fig.text({name:'Page title',x:52,y:119,characters:'Bản đồ phiêu lưu',textStyle:title,fills:solid(text)}),
  $fig.text({name:'Helper text',x:52,y:163,characters:'Hôm nay mình đến đảo Hình dạng nhé!',textStyle:ui,fills:solid(text)}),
  $fig.frame({name:'Map viewport · horizontal scroll',x:32,y:208,width:1216,height:464,cornerRadius:rad20,clipsContent:true,fills:solid('#B7E9F5')},[
    $fig.rectangle({name:'sea band',x:0,y:300,width:1216,height:164,fills:solid('#8CD5E9')}),
    $fig.svg('<svg width="1150" height="355" viewBox="0 0 1150 355" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M130 106 C240 60 310 60 420 106 S600 160 710 106 S900 60 1000 106 C1090 150 1090 250 1000 281 S810 330 710 281 S520 230 420 281 S220 330 130 281" stroke="#FFFFFF" stroke-width="10" stroke-linecap="round" stroke-dasharray="22 22" opacity="0.85"/></svg>',{name:'Dotted island route',x:32,y:40}),
    $fig.ellipse({name:'T04 glow',x:919,y:20,width:190,height:190,fills:solid('#FFF3A1'),opacity:.9}),
    $fig.instance('2:67',{name:'T01 done',x:48,y:30,props:{State:'done',Code:'T01',English:'Greetings & me',Vietnamese:'Chào hỏi và em'}}),
    $fig.instance('2:67',{name:'T02 done + review',x:338,y:30,props:{State:'review-badge',Code:'T02',English:'Numbers 1–20',Vietnamese:'Số từ 1 đến 20'}}),
    $fig.instance('2:67',{name:'T03 done',x:628,y:30,props:{State:'done',Code:'T03',English:'Colors',Vietnamese:'Màu sắc'}}),
    $fig.instance('2:67',{name:'T04 current',x:918,y:30,props:{State:'current',Code:'T04',English:'Shapes',Vietnamese:'Hình dạng'}}),
    $fig.instance('2:67',{name:'T05 locked',x:48,y:250,props:{State:'locked',Code:'T05',English:'School things',Vietnamese:'Đồ dùng học tập'}}),
    $fig.instance('2:67',{name:'T06 locked',x:338,y:250,props:{State:'locked',Code:'T06',English:'Classroom commands',Vietnamese:'Câu lệnh lớp học'}}),
    $fig.instance('2:67',{name:'T07 locked',x:628,y:250,props:{State:'locked',Code:'T07',English:'My body',Vietnamese:'Cơ thể của em'}}),
    $fig.instance('2:67',{name:'T08 locked',x:918,y:250,props:{State:'locked',Code:'T08',English:'Family',Vietnamese:'Gia đình'}}),
    $fig.frame({name:'Turtle mascot · original vector',x:1078,y:66,width:110,height:100,fills:[],clipsContent:false},[
      $fig.ellipse({name:'shell',x:22,y:31,width:74,height:58,fills:solid('#52B978')}),
      $fig.ellipse({name:'shell inner',x:31,y:39,width:55,height:42,fills:solid('#8DDB85')}),
      $fig.ellipse({name:'head',x:5,y:17,width:42,height:42,fills:solid('#8DDB85')}),
      $fig.ellipse({name:'eye',x:19,y:31,width:5,height:7,fills:solid(text)}),
      $fig.ellipse({name:'hat brim',x:0,y:15,width:49,height:8,fills:solid(accent)}),
      $fig.ellipse({name:'hat crown',x:13,y:0,width:24,height:20,fills:solid(accent)}),
      $fig.ellipse({name:'foot 1',x:37,y:83,width:17,height:12,fills:solid('#8DDB85')}),
      $fig.ellipse({name:'foot 2',x:75,y:83,width:17,height:12,fills:solid('#8DDB85')})
    ]),
    $fig.frame({name:'scroll hint',x:1135,y:385,width:58,height:54,cornerRadius:rad20,fills:solid(surface),layoutMode:'HORIZONTAL',primaryAxisAlignItems:'CENTER',counterAxisAlignItems:'CENTER'},[$fig.text({characters:'›',fontName:{family:'Nunito',style:'Bold'},fontSize:38,fills:solid(primary)})])
  ]),
  $fig.autoLayout({name:'Actions',x:334,y:693,layoutMode:'HORIZONTAL',itemSpacing:space24},[
    $fig.instance('2:54',{name:'Bài hôm nay',props:{Kind:'primary',State:'default',Label:'Bài hôm nay'}}),
    $fig.instance('2:54',{name:'Ôn tập (3)',props:{Kind:'secondary',State:'default',Label:'Ôn tập (3)'}})
  ])
]);
await $fig.done();
return {frame:{id:home.node.id,width:home.node.width,height:home.node.height},children:home.node.children.map(n=>({name:n.name,type:n.type,id:n.id}))};
