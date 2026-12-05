const page = await figma.getNodeByIdAsync('0:1');
await figma.setCurrentPageAsync(page);
const fonts = [
  {family:'Andika',style:'Bold'},
  {family:'Baloo 2',style:'ExtraBold'},
  {family:'Nunito',style:'Bold'},
  {family:'Nunito',style:'Regular'}
];
await Promise.all(fonts.map(f => figma.loadFontAsync(f)));

const coll = $fig.varCollection({name:'kiddo',modes:['Default']});
const c = {};
const colors = {
  bg:'#FFF9EC',surface:'#FFFFFF',primary:'#2F80ED','primary/pressed':'#1F64C4',
  accent:'#FFB020',success:'#27AE60',error:'#EB5757',text:'#1F2A44',
  'text/muted':'#5B6478',vowel:'#E8505B',consonant:'#2F80ED',digraph:'#9B51E0'
};
const topicColors=['#FFB45C','#F7D36B','#FF8F74','#8FD7A7','#77C7F2','#C4A5ED','#F4A6C2','#A2DCC8','#EDB36B','#9EC9FF','#A7D67A','#FFC894','#E6B4E8','#99D9D2','#F7B2A1','#B5C9EF','#F8D36C','#B8D689','#A9C4F4','#F2BE9B','#AED6BC','#D9BAF3','#F1B8CB','#B5D5E8'];
topicColors.forEach((v,i)=>colors['topic/T'+String(i+1).padStart(2,'0')]=v);
for (const [name,value] of Object.entries(colors)) c[name]=coll.colorVar({name:'color/'+name,values:{Default:value},scopes:['FRAME_FILL','SHAPE_FILL','TEXT_FILL','STROKE_COLOR'],codeSyntax:{WEB:'var(--color-'+name.replaceAll('/','-')+')'}});
const sp={}; for(const n of [4,8,12,16,24,32,48])sp[n]=coll.numVar({name:'space/'+n,values:{Default:n},scopes:['GAP'],codeSyntax:{WEB:'var(--space-'+n+')'}});
const rad={}; for(const n of [12,20,32,999])rad[n]=coll.numVar({name:'radius/'+n,values:{Default:n},scopes:['CORNER_RADIUS'],codeSyntax:{WEB:'var(--radius-'+n+')'}});
const solid=v=>[{type:'SOLID',color:v}];
const style={
  word:$fig.textStyle({name:'word.xl',fontName:{family:'Andika',style:'Bold'},fontSize:64,lineHeight:{unit:'PIXELS',value:72}}),
  title:$fig.textStyle({name:'title',fontName:{family:'Baloo 2',style:'ExtraBold'},fontSize:36,lineHeight:{unit:'PIXELS',value:44}}),
  ui:$fig.textStyle({name:'ui',fontName:{family:'Nunito',style:'Bold'},fontSize:20,lineHeight:{unit:'PIXELS',value:28}}),
  body:$fig.textStyle({name:'body',fontName:{family:'Nunito',style:'Regular'},fontSize:18,lineHeight:{unit:'PIXELS',value:26}})
};
const txt=(s,sty,col=c.text)=>$fig.text({characters:s,textStyle:sty,fills:solid(col)});
const buttonVariants=[];
for(const kind of ['primary','secondary','icon'])for(const state of ['default','pressed']){
  const primary=kind==='primary';
  const label=$fig.text({characters:kind==='icon'?'★':'Bài hôm nay',textStyle:style.ui,fills:solid(primary?c.surface:c.text)}).textProp('Label');
  buttonVariants.push($fig.component({name:`Kind=${kind}, State=${state}`,layoutMode:'HORIZONTAL',primaryAxisAlignItems:'CENTER',counterAxisAlignItems:'CENTER',width:kind==='icon'?72:236,height:72,paddingLeft:sp[24],paddingRight:sp[24],cornerRadius:rad[999],fills:solid(primary?(state==='pressed'?c['primary/pressed']:c.primary):c.surface),strokes:kind==='secondary'?solid(c.primary):[],strokeWeight:kind==='secondary'?3:0},[label]));
}
const button=$fig.variants({name:'Button'},buttonVariants);
const islandVariants=[];
for(const state of ['locked','current','done','review-badge']){
  const locked=state==='locked', current=state==='current';
  const top=$fig.ellipse({name:'grass',x:17,y:30,width:122,height:62,fills:solid(locked?c['text/muted']:current?c.accent:c.success),opacity:locked?.48:1});
  const sand=$fig.ellipse({name:'sand',x:7,y:52,width:142,height:58,fills:solid(locked?c['text/muted']:c['topic/T01']),opacity:locked?.32:1});
  const icon=txt(locked?'🔒':state==='done'?'★':state==='review-badge'?'3':'✦',style.ui,locked?c.surface:state==='done'?c.accent:c.text);
  const art=$fig.frame({name:'island artwork',width:156,height:116,fills:[],clipsContent:false},[sand,top,$fig.frame({name:'state mark',x:63,y:44,width:36,height:36,layoutMode:'HORIZONTAL',primaryAxisAlignItems:'CENTER',counterAxisAlignItems:'CENTER',cornerRadius:rad[999],fills:solid(c.surface)},[icon])]);
  const code=$fig.text({characters:'T01',textStyle:style.ui,fills:solid(c.text)}).textProp('Code');
  const en=$fig.text({characters:'Greetings & me',fontName:{family:'Nunito',style:'Bold'},fontSize:17,fills:solid(c.text)}).textProp('English');
  const vi=$fig.text({characters:'Chào hỏi và em',fontName:{family:'Nunito',style:'Regular'},fontSize:14,fills:solid(c['text/muted'])}).textProp('Vietnamese');
  islandVariants.push($fig.component({name:`State=${state}`,layoutMode:'VERTICAL',primaryAxisAlignItems:'CENTER',counterAxisAlignItems:'CENTER',itemSpacing:sp[4],width:166,height:204,cornerRadius:rad[20],fills:solid(c.surface)},[art,code,en,vi]));
}
const island=$fig.variants({name:'IslandNode'},islandVariants);
const audioVariants=[];
for(const speed of ['normal','slow'])for(const state of ['idle','playing'])audioVariants.push($fig.component({name:`Speed=${speed}, State=${state}`,layoutMode:'HORIZONTAL',primaryAxisAlignItems:'CENTER',counterAxisAlignItems:'CENTER',itemSpacing:sp[8],width:188,height:68,paddingLeft:sp[16],paddingRight:sp[16],cornerRadius:rad[999],fills:solid(state==='playing'?c.accent:c.surface)},[txt(speed==='slow'?'🐢':'🔊',style.ui),txt(state==='playing'?'Đang nghe':'Nghe hướng dẫn',style.ui)]));
const audio=$fig.variants({name:'AudioButton'},audioVariants);
const topbar=$fig.component({name:'TopBarKid',layoutMode:'HORIZONTAL',primaryAxisAlignItems:'SPACE_BETWEEN',counterAxisAlignItems:'CENTER',itemSpacing:sp[24],width:1176,height:84,paddingLeft:sp[24],paddingRight:sp[24],cornerRadius:rad[20],fills:solid(c.surface)},[
  $fig.autoLayout({name:'Profile',layoutMode:'HORIZONTAL',counterAxisAlignItems:'CENTER',itemSpacing:sp[12]},[$fig.ellipse({name:'Avatar',width:56,height:56,fills:solid(c['topic/T04'])}),txt('Bin',style.ui)]),
  txt('⭐ 128',style.ui),
  $fig.instance(audio,{props:{Speed:'normal',State:'idle'}}),
  $fig.instance(button,{props:{Kind:'icon',State:'default',Label:'★'}}),
  $fig.instance(button,{props:{Kind:'icon',State:'default',Label:'⚙'}})
]);
const preview=$fig.frame({name:'Foundations/Overview',x:0,y:0,width:1500,height:900,fills:solid(c.bg),clipsContent:true},[
  $fig.text({name:'heading',x:48,y:32,characters:'Kiddo English · Foundations',textStyle:style.title,fills:solid(c.text)}),
  $fig.autoLayout({name:'Buttons preview',x:48,y:112,layoutMode:'HORIZONTAL',itemSpacing:sp[16]},[
    $fig.instance(button,{props:{Kind:'primary',State:'default',Label:'Bài hôm nay'}}),
    $fig.instance(button,{props:{Kind:'secondary',State:'default',Label:'Ôn tập (3)'}}),
    $fig.instance(button,{props:{Kind:'icon',State:'default',Label:'★'}})
  ]),
  $fig.autoLayout({name:'Islands preview',x:48,y:232,layoutMode:'HORIZONTAL',itemSpacing:sp[16]},['done','review-badge','current','locked'].map((state,i)=>$fig.instance(island,{props:{State:state,Code:'T0'+(i+1),English:['Greetings & me','Numbers 1–20','Shapes','Family'][i],Vietnamese:['Chào hỏi và em','Số từ 1 đến 20','Hình dạng','Gia đình'][i]}}))),
  $fig.autoLayout({name:'Audio and top bar preview',x:48,y:508,layoutMode:'VERTICAL',itemSpacing:sp[24]},[$fig.instance(audio,{props:{Speed:'normal',State:'idle'}}),$fig.instance(topbar)]),
  $fig.text({x:48,y:740,characters:'Andika  ·  Baloo 2  ·  Nunito',textStyle:style.ui,fills:solid(c.text)})
]);
await $fig.done();
for(const [set,cols,x,y] of [[button,2,1550,80],[island,2,1550,450],[audio,2,1550,1050]]){
  const n=set.node,vs=n.children,cellW=Math.max(...vs.map(v=>v.width)),cellH=Math.max(...vs.map(v=>v.height));
  vs.forEach((v,i)=>{v.x=24+(i%cols)*(cellW+20);v.y=24+Math.floor(i/cols)*(cellH+20)});
  n.resizeWithoutConstraints(cols*cellW+20+48,Math.ceil(vs.length/cols)*cellH+(Math.ceil(vs.length/cols)-1)*20+48);n.x=x;n.y=y;
}
topbar.node.x=1550;topbar.node.y=1700;
return {page:page.id,preview:preview.node.id,components:{Button:button.node.id,IslandNode:island.node.id,AudioButton:audio.node.id,TopBarKid:topbar.node.id},variables:Object.fromEntries(Object.entries(c).map(([k,v])=>[k,v.id])),space:Object.fromEntries(Object.entries(sp).map(([k,v])=>[k,v.id])),radius:Object.fromEntries(Object.entries(rad).map(([k,v])=>[k,v.id])),styles:Object.fromEntries(Object.entries(style).map(([k,v])=>[k,v.id]))};
