const page=await figma.getNodeByIdAsync('1:2');
await figma.setCurrentPageAsync(page);
await Promise.all([
  {family:'Nunito',style:'Bold'},{family:'Nunito',style:'Regular'},
  {family:'Baloo 2',style:'ExtraBold'}
].map(f=>figma.loadFontAsync(f)));
const f=await figma.getNodeByIdAsync('3:54');
const old=f.children.map(n=>n.id);
const home=$fig.get('3:54');
$fig.delete(...old);
home.set({name:'S01/Default/Tablet',fills:[],clipsContent:true});
const img=h=>[{type:'IMAGE',imageHash:h,scaleMode:'FIT'}];
const solid=c=>[{type:'SOLID',color:c}];
const ink='#1F2A44';
const hashes=[
  '23eb125cb2206d6677d27d2cfd2385a21dd5e1b0',
  'c77e9c01957f5b3e4de3cf0ad4e005304620e6a9',
  '8333f44b9f46ca762e03e6ad0c7c05ac994874e2',
  '706dea16d15864cbd34a43951fbacbc4371de25a',
  'ee7bf59074b329a650c4c970cf88ff71cac7400e',
  '5f5e74b169215a3e6c0735a02587153ffd103736',
  'c5c1b86b71e2cab281889b9057bc65b026e46f5a',
  '1338edd9371a8b1207fa8a373c5dcde8c27eec46'
];
const labels=[
  ['Hello & Me','Chào hỏi và em'],
  ['Numbers 1–20','Số từ 1 đến 20'],
  ['Colors','Màu sắc'],
  ['Shapes','Hình dạng'],
  ['School Things','Đồ dùng học tập'],
  ['Classroom','Lớp học'],
  ['My Body','Cơ thể của em'],
  ['Family','Gia đình']
];
const spots=[[40,235],[342,267],[644,235],[940,251],[102,485],[404,461],[706,485],[1008,461]];
const states=['done','review-badge','done','current','locked','locked','locked','locked'];
home.append($fig.rectangle({name:'Sea and sky · generated image',x:0,y:0,width:1280,height:800,fills:img('e6b35beef8810ba48c420b427a432bf954b7280a')}));
home.append($fig.rectangle({name:'Sky title scrim',x:0,y:0,width:1280,height:206,fills:solid('#C9F2FF'),opacity:.3}));
home.append($fig.svg('<svg width="1280" height="800" viewBox="0 0 1280 800" xmlns="http://www.w3.org/2000/svg" fill="none"><path d="M160 315 C260 380 350 335 460 335 C550 335 650 325 760 315 C865 305 945 350 1060 335 C1200 360 1220 480 1125 548 C1030 620 875 535 825 545 C700 575 620 545 525 540 C405 535 330 575 220 555" stroke="#1F2A44" stroke-opacity=".35" stroke-width="17" stroke-linecap="round" stroke-dasharray="3 29"/><path d="M160 315 C260 380 350 335 460 335 C550 335 650 325 760 315 C865 305 945 350 1060 335 C1200 360 1220 480 1125 548 C1030 620 875 535 825 545 C700 575 620 545 525 540 C405 535 330 575 220 555" stroke="white" stroke-width="11" stroke-linecap="round" stroke-dasharray="3 29"/></svg>',{name:'Dotted route T01 to T08',x:0,y:0}));
home.append($fig.instance('11:125',{name:'TopBarKid · r2',x:52,y:18}));
home.append($fig.text({name:'Page title',x:52,y:117,characters:'Bản đồ phiêu lưu',fontName:{family:'Baloo 2',style:'ExtraBold'},fontSize:38,fills:solid(ink)}));
home.append($fig.text({name:'Helper text',x:52,y:167,characters:'Hôm nay mình đến đảo Hình dạng nhé!',fontName:{family:'Nunito',style:'Bold'},fontSize:21,fills:solid(ink)}));
const nodes=labels.map((label,i)=>{
  const n=$fig.instance('11:79',{name:'Island '+(i+1)+' · '+states[i],x:spots[i][0],y:spots[i][1],props:{State:states[i]}});
  home.append(n);return n;
});
home.append($fig.rectangle({name:'Turtle mascot · generated image',x:1145,y:275,width:115,height:145,fills:img('8757d240803002ddb8902752a3148bab877dacd1')}));
home.append($fig.autoLayout({name:'Actions',x:360,y:710,layoutMode:'HORIZONTAL',itemSpacing:22},[
  $fig.instance('11:109',{name:'Bài hôm nay',props:{Kind:'primary'}}),
  $fig.instance('11:109',{name:'Ôn tập (3)',props:{Kind:'secondary'}})
]));
await $fig.done();
nodes.forEach((p,i)=>{
  const n=p.node;
  n.setProperties({'English#11:0':labels[i][0],'Vietnamese#11:5':labels[i][1]});
  const art=n.findOne(x=>x.type==='RECTANGLE'&&x.name==='Island art');
  art.fills=img(hashes[i]);
});
return {frame:f.id,removed:old,instances:nodes.map(p=>p.node.id),children:f.children.map(n=>({id:n.id,name:n.name,type:n.type}))};
