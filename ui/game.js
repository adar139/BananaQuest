'use strict';
const $=name=>document.getElementById(name);
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=v=>esc(v).replace(/\x60([^\x60]+)\x60/g,'<code>$1</code>');
const icons={
 play:'M6 4Q6 2 8 3L21 11Q22 12 21 13L8 21Q6 22 6 20Z',
 pause:'M5 4h5v16H5z M14 4h5v16h-5z',
 step:'M5 5v14l11-7z M19 5v14',skip:'M3 6v12l8-6zM12 6v12l8-6zM22 5v14',
 reset:'M3 11A9 9 0 1 1 6 19M3 4v7h7',
 undo:'M9 14 4 9 9 4M4 9h10a6 6 0 0 1 0 12h-3',
 redo:'M15 14l5-5-5-5m5 5H10a6 6 0 0 0 0 12h3',
 left:'M4 9h10a5 5 0 0 1 5 5v6M10 3 4 9l6 6',
 right:'M20 9H10a5 5 0 0 0-5 5v6M14 3l6 6-6 6',
 move:'M4 12h16M13 5l7 7-7 7',
 pick:'M4 13l4 8h9l4-8M12 3v12m-4-4 4 4 4-4',
 up:'M5 15l7-7 7 7',check:'M5 12l5 5 10-11',
 cloud:'M6 18a5 5 0 0 1-1-9 7 7 0 0 1 13-1 5 5 0 0 1 0 10M8 16l3 3 5-6',
 close:'M6 6l12 12M6 18 18 6',menu:'M5 12h.02M12 12h.02M19 12h.02',
 box:'M12 3 2 8l10 5 10-5zM2 8v9l10 5 10-5V8M12 13v9M7 5.5l10 5',
 terminal:'m4 5 7 7-7 7m9 0h7', pointer:'M9 12V4a2 2 0 0 1 4 0v7m0-2q3-2 4 1l3 1v6l-3 4h-7l-6-7q-1-4 2-3l3 2',
 trash:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
 trophy:'M7 3h10v6a5 5 0 0 1-10 0zM7 5H3q0 7 6 7m8-7h4q0 7-6 7M12 14v5M7 21h10m-7-2h4',
 book:'M12 6Q8 3 2.5 4v15q5-1 9.5 2 4-3 9.5-2V4Q16 3 12 6v15',
 muted:'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m-6 0 6-6',
 sound:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q6 7 0 14',
 map:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16m6-14v16',
 bulb:'M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9zM10 21h4M12 17v-6m-2-2 2 2 2-2',
 expand:'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6',
 shrink:'M3 9h6V3m6 0v6h6M3 15h6v6m6 0v-6h6',
 foot:'M6 3Q2 4 3 10l1 3 5-1 .3-5Q9 2 6 3ZM5 16l4-1 .5 2q-1 3-4 1zM18 6q4 1 3 7l-1 3-5-1-.3-5Q15 5 18 6Zm1 13-4-1-.5 2q1 3 4 1Z',
 bolt:'M14 2 4 14h7l-1 8 10-12h-7z',
 gauge:'M3 18a10 10 0 1 1 18 0M11 16l6-8m-5 8a1 1 0 1 1-2 0 1 1 0 1 1 2 0',
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v5m0-9v.2',
 error:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 8v5m0 3v.2',
 flag:'M5 22V4q4-3 8 0t8 0v10q-4 3-8 0t-8 0',
 code:'M7 6 1 12l6 6m10-12 6 6-6 6M14 4l-4 16',
 eye:'M2 12Q12-4 22 12 12 28 2 12M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 flow:'M8 4H4v16h4m8-16h4v16h-4',
 save:'M12 3v12m-5-5 5 5 5-5M4 15v6h16v-6',
 load:'M12 16V4m-5 5 5-5 5 5M4 15v6h16v-6',
};
function svg(name){
  const fill=['play','pause','foot','bolt'].includes(name);
  return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="'+(fill?'currentColor':'none')+'" stroke="currentColor" stroke-width="'+(name==='menu'?4:fill?1:1.9)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[name]+'"/></svg>'
}
const icon=n=>'<i data-icon="'+n+'">'+svg(n)+'</i>';
document.querySelectorAll('i[data-icon]').forEach(i=>i.innerHTML=svg(i.dataset.icon));
JungleArt.sprite($('mascot'),'logo');JungleArt.sprite($('fruit'),'banana');
const view=new Lagoon($('map')), editor=$('editor'),dlg=$('dialog');
const speeds=[.5,1,2,4,8];
let worlds,profile,level,index=0,variant=0,tab=0,results=null;
let mode='idle',playback=0,actionTimer,runId=0,saveTimer,saveId=0,toastTimer,flashTimer,audioCtx;
let lineMark=0,markKind='',prevLine=0,history=[],future=[],changedAt=0;
function toast(text){
  clearTimeout(toastTimer);$('toast').textContent=text;$('toast').className='show';
  toastTimer=setTimeout(()=>$('toast').className='',2800)
}
function flash(text){
  clearTimeout(flashTimer);$('mapFlash').textContent=text;$('mapFlash').className='show';
  flashTimer=setTimeout(()=>$('mapFlash').className='',1900)
}
function setSound(){
  $('sound').innerHTML=icon(profile.sound?'sound':'muted');
  $('sound').title=profile.sound?'השתקת צלילים':'הפעלת צלילים';
  $('sound').setAttribute('aria-pressed',profile.sound)
}
function sfx(kind) {
  if(!profile.sound||!window.AudioContext)return;
  try{
    audioCtx??=new AudioContext();
    if(audioCtx.state==='suspended')audioCtx.resume();
    const c=audioCtx,a=c.createOscillator(),v=c.createGain(),t=c.currentTime;
    const [start,end,duration]=({m:[240,90,.07],p:[550,1260,.155],win:[420,1450,.34],bad:[160,80,.125]})[kind]||[360,480,.055];
    a.type='sine';a.frequency.setValueAtTime(start,t);a.frequency.exponentialRampToValueAtTime(end,t+duration);
    v.gain.setValueAtTime(.0001,t);v.gain.linearRampToValueAtTime(.07,t+.01);
    v.gain.exponentialRampToValueAtTime(.0001,t+duration);
    a.connect(v).connect(c.destination);a.start(t);a.stop(t+duration+.01);
  }catch{}
}
function refreshSpeed(){
  $('speed').value=speeds.indexOf(profile.speed);
  $('multiplier').textContent=profile.speed+'×';
  $('speed').style.setProperty('--percent',(Number($('speed').value)*25)+'%')
}
async function post(endpoint,payload,keep=false) {
  const r=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json','X-Banana-Quest':'1'},body:JSON.stringify(payload),keepalive:keep});
  return r.json()
}
function status(text,ok=false){
  $('saveStatus').innerHTML=(ok?icon('check'):'')+'<span>'+esc(text)+'</span>';
  $('saveStatus').title=text
}
function saveLater() {
  if(!level)return;
  profile.drafts[level.id]=editor.value;
  clearTimeout(saveTimer);saveId++;status('שומר…');saveTimer=setTimeout(()=>save(),400)
}
async function save(current=level.id,closing=false) {
  clearTimeout(saveTimer);if(!level)return;
  const sid=++saveId;
  const data={id:level.id,code:editor.value,hint:profile.hints[level.id]||0,speed:profile.speed,sound:profile.sound,current};
  profile.drafts[level.id]=data.code;
  try{
    const a=await post('save',data,closing&&data.code.length<17000);
    if(sid!==saveId)return;
    if(!a.saved)throw Error('save');
    status('נשמר',true)
  }catch{
    if(sid!==saveId)return;
    status('לא נשמר');toast('השמירה לא הצליחה. אפשר להוריד את הקוד מתפריט העורך.')
  }
}
function showDialog(title,category,body) {
  $('dlgTitle').innerHTML=icon(category)+esc(title);
  $('dlgContent').innerHTML=body;$('dlgContent').scrollTop=0;
  if(!dlg.open)dlg.showModal()
}
$('close').onclick=()=>dlg.close();
dlg.addEventListener('click',e=>{
  if(e.target!==dlg)return;const b=dlg.getBoundingClientRect();
  if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dlg.close()
});
/* The editor leaves text editing and accessibility with a real textarea. */
function highlight(s) {
  const rx=/(#[^\n]*)|('(?:\\.|[^\\'\n])*'?|"(?:\\.|[^\\"\n])*"?)|\b(def|for|while|elif|if|else|not|or|in|and|is|break|continue|return|pass|True|False|None|from|import|as|global|nonlocal|lambda|yield|with|assert)\b|\b(\d+(?:\.\d+)?)\b|([a-zA-Z_]\w*)(?=\s*\()|([()[\]{}])/g;
  let out='',start=0;
  for(const token of s.matchAll(rx)){
    const t=token[0];
    const kind=token[1]?'Comment':token[2]?'Str':token[3]?'Kw':token[4]?'Num':token[5]?(/^(print|range|list|set|dict|len|tuple|int|str|enumerate|sum|sorted|zip|reversed)$/.test(t)?'Builtin':'Fn'):'Br';
    out+=esc(s.slice(start,token.index))+'<span class="tok'+kind+'">'+esc(t)+'</span>';start=token.index+t.length
  }
  return out+esc(s.slice(start))+'\n'
}
function syncEditor() {
  const tx=editor.scrollLeft,ty=editor.scrollTop;
  $('paint').style.transform='translate('+(-tx)+'px,'+(-ty)+'px)';
  $('lines').style.transform='translateY('+(-ty)+'px)';
  const p=editor.selectionStart,raw=editor.value,head=raw.slice(0,p),at=head.split('\n').length;
  $('cursor').textContent='Ln '+at+', Col '+(p-head.lastIndexOf('\n'));
  const active=lineMark||at,lines=$('lines').children;
  if(lines[prevLine-1])lines[prevLine-1].className='';
  if(lines[active-1])lines[active-1].className=markKind||'current';
  prevLine=active;
  const lh=parseFloat(getComputedStyle(editor).lineHeight);
  const top=parseFloat(getComputedStyle(editor).paddingTop)+(active-1)*lh-ty;
  $('marker').style.transform='translateY('+top+'px)';$('marker').className=markKind;
}
function repaint() {
  $('paint').innerHTML=highlight(editor.value);
  const n=editor.value.split('\n').length;
  if($('lines').children.length!==n)$('lines').innerHTML=Array.from({length:n},(_,i)=>'<div>'+(i+1)+'</div>').join('');
  syncEditor();$('undo').disabled=!history.length;$('redo').disabled=!future.length
}
function mark(n=0,cls='') {
  lineMark=n;markKind=n?cls:'';
  if(n){
    const st=getComputedStyle(editor),h=parseFloat(st.lineHeight),y=parseFloat(st.paddingTop)+(n-1)*h;
    if(y<editor.scrollTop||y+h>editor.scrollTop+editor.clientHeight)editor.scrollTop=y-editor.clientHeight*.36;
    const line=editor.value.split('\n')[n-1]||'';
    const px=(line.length-line.trimStart().length)*parseFloat(st.fontSize)*.6;
    if(px<editor.scrollLeft||px>editor.scrollLeft+editor.clientWidth-60)editor.scrollLeft=Math.max(0,px-30)
  }
  syncEditor();
}
function snapshot(){return {v:editor.value,a:editor.selectionStart,b:editor.selectionEnd}}
let before;
editor.addEventListener('beforeinput',e=>{
  if(e.inputType==='historyUndo'||e.inputType==='historyRedo'){
    e.preventDefault();restore(e.inputType==='historyUndo');return
  }
  before=snapshot()
});
function changed(prev,merge=false){
  if(mode!=='idle'||results)reset();
  if(prev&&prev.v!==editor.value){
    if(!merge||Date.now()-changedAt>650||!history.length)history.push(prev);
    if(history.length>120)history.shift();future=[];
    changedAt=merge?Date.now():0
  }
  before=null;repaint();saveLater()
}
editor.addEventListener('input',e=>changed(before,e.inputType==='insertText'&&e.data!==' '));
function restore(undo=true) {
  const target=undo?history:future,other=undo?future:history;
  if(!target.length)return;
  other.push(snapshot());const snap=target.pop();
  editor.value=snap.v;editor.setSelectionRange(snap.a,snap.b);changedAt=0;changed();editor.focus()
}
$('undo').onclick=()=>restore(true);$('redo').onclick=()=>restore(false);
function insert(value,a=editor.selectionStart,b=editor.selectionEnd,sel=null){
  if(editor.value.length+value.length-(b-a)>50000){toast('מגבלת העורך היא 50,000 תווים');return}
  const prev=snapshot();editor.setRangeText(value,a,b,'end');
  if(sel)editor.setSelectionRange(sel[0],sel[1]);
  editor.focus({preventScroll:true});changed(prev);
  const h=parseFloat(getComputedStyle(editor).lineHeight),ln=editor.value.slice(0,editor.selectionStart).split('\n').length;
  if(ln*h+25>editor.scrollTop+editor.clientHeight)editor.scrollTop=ln*h+35-editor.clientHeight;
  if(ln*h<editor.scrollTop)editor.scrollTop=(ln-1)*h
}
editor.onkeydown=e=>{
  const a=editor.selectionStart,b=editor.selectionEnd,s=editor.value;
  const lineStart=s.lastIndexOf('\n',a-1)+1,line=s.slice(lineStart,a);
  const indent=line.match(/^\s*/)[0];
  if((e.ctrlKey||e.metaKey)&&['z','y'].includes(e.key.toLowerCase())) {
    e.preventDefault();restore(e.key.toLowerCase()==='z'&&!e.shiftKey);return
  }
  if(e.key==='Tab'){
    e.preventDefault();
    if(a===b&&!e.shiftKey)insert(' '.repeat(4-line.length%4));
    else{
      let end=b>a&&s[b-1]==='\n'?b-1:b;
      const block=s.slice(lineStart,end);
      const out=block.split('\n').map(l=>e.shiftKey?l.replace(/^ {1,4}/,''):'    '+l).join('\n');
      const pos=Math.max(lineStart,a+(e.shiftKey?-Math.min(4,indent.length):4));
      insert(out,lineStart,end,[pos,Math.max(pos,b+out.length-block.length)])
    }
  }else if(e.key==='Enter'&&!e.ctrlKey&&!e.metaKey&&!e.isComposing){
    e.preventDefault();const trimmed=line.split('#')[0].trim();
    insert('\n'+indent+(/:$/.test(trimmed)?'    ':''))
  }else if(e.key==='Backspace'&&a===b&&line.length&&/^[ ]+$/.test(line)){
    e.preventDefault();insert('',a-(line.length%4||4),b)
  }
};
['select','scroll','keyup','click','focus'].forEach(ev=>editor.addEventListener(ev,syncEditor));
document.addEventListener('selectionchange',()=>{if(document.activeElement===editor)syncEditor()});
new ResizeObserver(syncEditor).observe(editor);
window.addEventListener('pagehide',()=>{if(level)save(level.id,true)});


// Player command palette. Snippets are small building blocks only.
const groups=['פעולות','חיישנים','Python','תכנון'];
const palette=[
 [
  ['move()','צעד קדימה','move','#64c4ff'],
  ['pick()','איסוף בננה','pick','#ffda65'],
  ['turn_left()','פנייה שמאלה','left','#bd9bfb'],
  ['turn_right()','פנייה ימינה','right','#62dcb5'],
  ['wait()','המתנה ביחידה אחת','gauge','#7ad6ff',10]
 ],[
  ['front_is_clear()','יש מעבר מלפנים?'],['on_banana()','יש כאן בננה?'],
  ['left_is_clear()','יש מעבר משמאל?'],['right_is_clear()','יש מעבר מימין?'],
  ['bananas_left()','כמה בננות נשארו?'],['at_start()','חזרתי להתחלה?'],
  ['facing()','כיוון E, S, W או N'],['position()','מיקום (x, y)','map',null,7]
 ],[
  ['for','לולאה באורך קבוע','flow',null,1,'for i in range(3):\n    '],
  ['while','לולאה עם תנאי','flow',null,1,'while condition:\n    '],
  ['if','בדיקת תנאי','code',null,1,'if condition:\n    '],
  ['def','הגדרת פונקציה','code',null,1,'def my_function():\n    '],
  ['else','אחרת','code',null,1,'else:\n    '],
  ['elif','תנאי נוסף','code',null,1,'elif condition:\n    '],
  ['print()','הצגה בפלט','terminal',null,1,'print(value)'],
  ['return','החזרת ערך','code',null,1,'return value']
 ],[
  ['grid()','מפת המקור','map',null,8],['position()','מיקום נוכחי','map',null,7],
  ['neighbors(cell)','כל השכנות, גם שערים','map',null,8],['go(cell)','מעבר לשכנה','move',null,8],
  ['energy_used()','אנרגיה שהושקעה','bolt',null,8],['energy_limit()','תקציב האנרגיה','bolt',null,8],
  ['keys()','מפתחות שנאספו','box',null,10],['wait()','המתנה ביחידה אחת','gauge',null,10]
 ]
];
const available=g=>palette[g].filter(p=>level.id>=(p[4]||1));
function commands(){
  $('tabs').replaceChildren();
  for(let i=0;i<(level.id>=8?4:3);i++){
    const b=document.createElement('button');b.textContent=groups[i];
    b.className=tab===i?'chosen':'';b.onclick=()=>{tab=i;commands()};$('tabs').append(b)
  }
  const list=$('commands');list.replaceChildren();
  for(const cmd of available(tab)){
    const [name,label,symbol,tone]=cmd;
    const b=document.createElement('button');b.style.setProperty('--tone',tone||['#7fc3ff','#66dfba','#c4a1ff','#7ecaff'][tab]);
    b.innerHTML=icon(symbol||'eye')+'<code>'+esc(name)+'</code><small>'+esc(label)+'</small>';
    if(name.length>12)b.className='long';
    b.title='הוספה לעורך • '+name;
    b.onclick=()=>addCommand(cmd);list.append(b)
  }
  list.scrollTop=0
}
function addCommand(cmd){
  const [name,,,,,snippet]=cmd;
  const s=editor.value,a=editor.selectionStart,b=editor.selectionEnd;
  const before=s.slice(0,a).split('\n').pop(),indent=before.match(/^\s*/)[0];
  const isExpr=tab===1||(tab===3&&!['go(cell)','wait()'].includes(name))||/^(condition|value|cell)$/.test(s.slice(a,b));
  const core=(snippet||name).replace(/\n/g,'\n'+indent);
  const prefix=before.trim()&&!isExpr&&a===b?'\n'+indent:'';
  const extra=!isExpr&&!snippet&&s.charAt(b)!=='\n'?'\n'+indent:'';
  const text=prefix+core+extra;
  const placeholder=text.match(/\b(condition|value|cell|my_function)\b/);
  let sel=placeholder?[a+placeholder.index,a+placeholder.index+placeholder[0].length]:null;
  const bodyStart=s.slice(b).match(/^:\n */);
  if(!sel&&s.slice(a,b)==='condition'&&bodyStart){
    const point=a+text.length+bodyStart[0].length;
    sel=[point,point]
  }
  insert(text,a,b,sel)
}
function nav(){
  $('levels').replaceChildren();
  worlds.forEach((w,i)=>{
    const done=profile.solved[w.id];
    const btn=document.createElement('button');
    btn.className='level'+(index===i?' active':'')+(done?' solved':'');
    btn.textContent=w.id;btn.title='שלב '+w.id+' • '+w.title+' • '+w.topic+(done?' ✓':'');
    btn.setAttribute('aria-label',btn.title);
    if(i===index)btn.setAttribute('aria-current','step');
    btn.onclick=()=>{if(i!==index)openLevel(i)};
    $('levels').append(btn);
    if(i<9){
      const track=document.createElement('span');track.className='track'+(done?' done':'');$('levels').append(track)
    }
  });
  $('count').textContent=Object.keys(profile.solved).length
}
function boardTabs(){
  const box=$('variants');box.hidden=level.maps.length===1;box.replaceChildren();
  level.maps.forEach((board,i)=>{
    const btn=document.createElement('button');btn.textContent=i+1;
    const res=results?.results[i];
    btn.className=(i===variant?'selected ':'')+(res?(res.ok?'right':'wrong'):'');
    btn.title='מפה '+(i+1)+(res?(res.ok?' • עברה':' • נסה שוב'):'');
    btn.setAttribute('aria-label',btn.title);
    btn.onclick=()=>{
      if(i===variant)return;
      halt();variant=i;
      initBoard();
      if(results){
        feedback('תוצאת הבדיקה במפה זו זמינה. לחץ על הרצה או צעד כדי לצפות.');
      }else ready()
    };
    box.append(btn)
  });
  const label=document.createElement('span');label.textContent='מפה';box.append(label)
}
function stats(){
  $('got').textContent=view.picked.size;
  $('total').textContent='/ '+view.fruits.length;
  $('walked').textContent=view.steps;
  $('energy').textContent=view.energy;
  const cap=level.maps[variant].limit;
  $('battery').hidden=!cap;$('capacity').textContent='/ '+(cap||0);
  $('energy').style.color=cap&&view.energy>=cap?'var(--gold)':'';
}
function initBoard(){
  $('scene').classList.toggle('maze',level.id>=6);view.set(level,variant);
  boardTabs();stats();$('where').hidden=true;$('mapFlash').className='';
  const pos=view.start;
  const count=view.fruits.length===1?'בננה אחת':view.fruits.length+' בננות';
  $('map').setAttribute('aria-label','מפה '+(variant+1)+' • '+count+' • מתחילים בכיוון מזרח בנקודה '+pos.join(', '));
  $('prints').textContent='';$('runState').textContent='';
}
function openLevel(i){
  if(level)save(i+1);
  halt();results=null;variant=0;index=i;tab=i>=7?3:0;
  level=worlds[i];profile.current=level.id;
  const {id,title,mission}=level;
  $('stage').textContent='שלב '+id;
  $('title').textContent=title;
  $('task').innerHTML=fmt(mission);
  $('rules').hidden=id!==10;
  const dif=id<3?1:id<5?2:id<7?3:id<9?4:5;
  const text=['','קל','בסיסי','בינוני','קשה',id===9?'מומחה':'קיצוני'][dif];
  const color=['','#67dca9','#82dfbf','#f6ca59','#ff9c61','#ff839b'][dif];
  $('difficulty').style.color=color;
  $('difficulty').innerHTML='<span>'+[1,2,3,4,5].map(j=>'<b style="height:'+(3+j*2.5)+'px;'+(j<=dif?'background:currentColor':'')+'"></b>').join('')+'</span>'+text;
  $('nhint').textContent=profile.hints[id]?profile.hints[id]+'/3':'';
  $('file').textContent='level_'+String(id).padStart(2,'0')+'.py';
  document.title='Banana Quest • '+title;
  editor.value=profile.drafts[id]??level.starter;
  editor.setSelectionRange(editor.value.length,editor.value.length);editor.scrollLeft=0;editor.scrollTop=0;
  history=[];future=[];before=null;changedAt=0;
  nav();initBoard();commands();repaint();ready();saveLater();
  if(dlg.open)dlg.close();
  if(matchMedia('(max-width:820px)').matches)window.scrollTo(0,0)
}
const desc={'S':'התחלה','.':'אבן','#':'מים','B':'בננה','r':'מפתח אדום','p':'מפתח סגול','R':'שער אדום','P':'שער סגול','~':'בוץ, עלות 3','T':'שער זמן'};
$('map').onpointermove=e=>{
  if(!level||level.id<7)return;
  const p=view.locate(e.offsetX,e.offsetY);
  $('where').hidden=!p;
  if(p)$('where').innerHTML='<bdi dir="ltr">('+p.x+', '+p.y+')</bdi> · '+desc[p.c]
};
$('map').onpointerleave=()=>$('where').hidden=true;
function feedback(text,style='info',extra=''){
  const symbol=style==='fail'?'error':style==='good'?'check':style==='running'?'play':'info';
  $('message').innerHTML='<div class="'+style+'">'+icon(symbol)+text+'</div>'+extra;
  $('output').scrollTop=$('output').scrollHeight
}
function ready(){
  const many=level.maps.length>1;
  const desc=many?'אותו קוד צריך לעבור את כל '+level.maps.length+' המפות. אפשר לעבור ביניהן בעזרת המספרים שעל המפה.':
    level.id===1?'לחץ על <b>צעד</b> כדי לראות את הפקודה הראשונה בפעולה. אחר כך הוסף פקודות לעורך.':'הרץ את הקוד או בדוק את המסלול פעולה אחת בכל פעם.';
  feedback('<b>קוקו מוכן!</b> '+desc);
}
function controls(){
  const running=mode==='playing',pending=mode==='loading',paused=mode==='paused';
  $('run').innerHTML=running?icon('pause')+'השהיה':icon('play')+(pending?'בודק…':paused?'המשך':'הרצה');
  $('run').disabled=pending;$('step').disabled=pending;
  $('skip').hidden=!running&&!paused;
  $('runState').textContent=running?'בהרצה':pending?'בודק את כל המפות…':paused?'מושהה':'';
}
function halt(){
  runId++;clearTimeout(actionTimer);mode='idle';playback=0;controls();mark()
}
function reset(){
  halt();results=null;initBoard();ready()
}
function report(){
  const r=results.results[variant],out=r.log.filter(l=>l[0]<=playback).map(l=>l[1]).join('');
  $('prints').textContent=out;
  if(out)$('output').scrollTop=$('output').scrollHeight
}
function finish(){
  clearTimeout(actionTimer);
  const r=results.results[variant],won=results.ok;
  mode='complete';controls();report();
  const passed=results.results.filter(a=>a.ok).length;
  $('runState').textContent=level.maps.length>1?passed+' מתוך '+level.maps.length+' מפות עברו':r.ok?'השלב הושלם':'הריצה הסתיימה';
  if(!r.ok){
    mark(r.line,'mistake');sfx('bad');
    const loc=r.line?'<b>שורה '+r.line+'</b> · ':'';
    const fail=esc(r.error).replace(/([a-zA-Z_]\w*\(\))/g,'<bdi dir="ltr">$1</bdi>');
    feedback(loc+fail,'fail');
    if(r.line&&window.innerWidth>820)editor.focus({preventScroll:true});
    return
  }
  mark();view.win=true;
  if(!won){
    const j=results.results.findIndex(z=>!z.ok);
    feedback('המפה הזו עברה. צריך לתקן את הקוד גם למפות האחרות.','good','<button id="failed" class="secondary">מעבר למפה '+(j+1)+'</button>');
    $('failed').onclick=()=>{variant=j;initBoard();mode='playing';playback=0;controls();advance()};
    return
  }
  const n=level.id;
  const next=worlds.findIndex((w,i)=>i>=n&&!profile.solved[w.id]);
  const j=next<0?worlds.findIndex(w=>!profile.solved[w.id]):next;
  const txt=j===-1?'לכל השלבים':j===n?'לשלב הבא':'לשלב '+(j+1);
  const all=Object.keys(profile.solved).length===10;
  const wrap=()=>{if(j<0)showLevels();else openLevel(j)};
  feedback('<b>כל הכבוד!</b> '+(all?'סיימת את כל עשרת השלבים.':'עברת את השלב.'),'good','<button class="primary" id="nextInline">'+txt+'</button>');
  $('nextInline').onclick=wrap;
  sfx('win');
  showDialog(all?'כל עשרת השלבים הושלמו!':'השלמת את שלב '+n,'trophy',
    '<div class="win"><canvas id="winner" width="46" height="44"></canvas><strong>'+esc(all?'אלוף הג׳ונגל!':level.title)+'</strong><p>'+
    (level.maps.length===1?'אספת את כל הבננות ב־'+r.steps+' צעדים.':'אותה תוכנית עברה את כל '+level.maps.length+' המפות.')+'</p>'+
    (n>=8?'<p>עמדת בתקציב האנרגיה המינימלי בכל מפה.</p>':'')+
    (!results.saved?'<p>השמירה נכשלה. שמור עותק של הקוד בעזרת תפריט העורך.</p>':'')+
    '<div class="dialogAction"><button class="primary" id="next">'+txt+'</button><button class="secondary" id="stay">חזרה לקוד</button></div></div>');
  JungleArt.sprite($('winner'),'win');$('next').onclick=wrap;$('stay').onclick=()=>dlg.close()
}
function advance(single=false){
  clearTimeout(actionTimer);
  if(!results)return;
  const r=results.results[variant];
  if(playback>=r.events.length){finish();return}
  const e=r.events[playback++],delay=Math.max(32,Math.round((e[0]==='m'?480:350)/profile.speed));
  view.event(e,single?160:delay*.82);stats();mark(e[1],'execute');report();
  if(profile.speed<=2||e[0]==='p')sfx(e[0]);
  const action=({m:'צעד קדימה',p:'בננה נכנסה לתיק',r:'פנייה ימינה',l:'פנייה שמאלה',w:'המתנה'})[e[0]];
  feedback(action+' · פעולה '+playback+' מתוך '+r.events.length,'running');
  if(single){mode='paused';controls()}
  if(!single||playback>=r.events.length)actionTimer=setTimeout(()=>advance(false),single?205:delay)
}
async function start(single=false){
  if(mode==='loading')return;
  if(mode==='playing'||mode==='paused'){
    clearTimeout(actionTimer);
    if(single)advance(true);
    else if(mode==='playing'){mode='paused';controls()}
    else{mode='playing';controls();advance()}
    return
  }
  const id=++runId;playback=0;mark();view.reset();stats();$('prints').textContent='';
  mode='loading';controls();feedback('בודק את הקוד…','running');
  try{
    if(!results){
      const reply=await post('run',{id:level.id,code:editor.value});
      if(id!==runId)return;
      if(reply.problem){mode='idle';controls();feedback(esc(reply.problem),'fail');return}
      results=reply;
      if(reply.best){profile.solved[level.id]=reply.best;nav()}
      if(!reply.saved)toast('לא ניתן לשמור התקדמות. הורד את הקוד לפני היציאה.')
    }
    if(!single&&!results.ok&&results.results[variant].ok){
      variant=results.results.findIndex(r=>!r.ok);
      initBoard();flash('עברת למפה '+(variant+1)+' שבה הקוד נתקע')
    }
    boardTabs();mode=single?'paused':'playing';controls();advance(single)
  }catch(err){
    if(id!==runId)return;
    console.error(err);mode='idle';controls();
    feedback('החיבור למשחק נקטע. ודא שחלון הפייתון פתוח. אפשר להוריד את הקוד מתפריט העורך לפני הפעלה מחדש.','fail')
  }
}
$('run').onclick=()=>start();$('step').onclick=()=>start(true);$('reset').onclick=reset;
$('skip').onclick=()=>{
  if(!results)return;
  clearTimeout(actionTimer);const events=results.results[variant].events;
  while(playback<events.length)view.event(events[playback++]);
  stats();finish()
};
$('speed').oninput=()=>{profile.speed=speeds[+$('speed').value];refreshSpeed();saveLater()};
$('sound').onclick=()=>{profile.sound=!profile.sound;setSound();sfx('p');saveLater()};
$('clearLog').onclick=()=>{$('prints').textContent='';$('message').textContent='';$('runState').textContent=''};
$('largeLog').onclick=()=>$('output').parentElement.classList.toggle('bigger');
function focusPanel(type){
  const b=document.body,was=b.classList.contains(type);
  b.classList.remove('codeFocus','mapFocus');
  if(!was&&type)b.classList.add(type);
  $('bigCode').innerHTML=icon(b.classList.contains('codeFocus')?'shrink':'expand');
  $('bigMap').innerHTML=icon(b.classList.contains('mapFocus')?'shrink':'expand');
  if(!was&&type)toast('לחץ על Esc כדי לחזור לתצוגה הרגילה')
}
$('bigCode').onclick=()=>focusPanel('codeFocus');$('bigMap').onclick=()=>focusPanel('mapFocus');


async function boot(){
  try{
    const r=await fetch('init'),data=await r.json();
    worlds=data.worlds;profile=data.progress;
    $('version').textContent='Python '+data.version;setSound();refreshSpeed();openLevel(profile.current-1)
  }catch(err){
    console.error(err);feedback('פתח את המשחק באמצעות play.py והשאר את חלון הפייתון פתוח.','fail')
  }
}
boot();

function showHints(reveal=false) {
  let n=profile.hints[level.id]||0;
  if(n===0||reveal)n=Math.min(3,n+1);
  profile.hints[level.id]=n;$('nhint').textContent=n+'/3';saveLater();
  showDialog('רמזים • '+level.title,'bulb','<p>הנושא בשלב הזה הוא <b>'+esc(level.topic)+'</b>.</p>'+
    level.hints.slice(0,n).map((tip,i)=>'<div class="tip"><b>'+(i+1)+'</b>'+fmt(tip)+'</div>').join('')+
    '<div class="dialogAction"><button class="primary" id="keep">חזרה לקוד</button>'+
    (n<3?'<button class="secondary" id="moreHint">רמז נוסף</button>':'')+'</div>');
  $('keep').onclick=()=>dlg.close();if(n<3)$('moreHint').onclick=()=>showHints(true)
}
function legend(){
  return '<div class="gridRows">'+Object.entries(desc).map(([c,label])=>{
    const visible=level.id===10||'S.B#'.includes(c);
    if(!visible)return '';
    const graphic='SrRpPT~B'.includes(c)?'<canvas width="26" height="26" data-symbol="'+(c==='B'?'banana':c)+'"></canvas>':'';
    return '<span class="swatch"><code>'+c+'</code>'+graphic+'</span><span>'+esc(label)+'</span>'
  }).join('')+'</div>'
}
function renderTokens(){
  document.querySelectorAll('canvas[data-symbol]').forEach(c=>JungleArt.sprite(c,c.dataset.symbol))
}
function advanced(){
  if(level.id<7)return '';
  const xy='<h3>מיקום וכיוון</h3><p>הנקודה <code>(0, 0)</code> היא הפינה השמאלית העליונה. ב־<code>(x, y)</code> הערך <code>x</code> גדל ימינה ו־<code>y</code> גדל למטה. העבר את העכבר מעל אבן כדי לראות את הקואורדינטות שלה.</p>';
  if(level.id===7)return xy+'<p>השלב הזה מיועד לחקירה עם חיישנים בלבד. אפשר לשמור נקודות בקבוצה בעזרת <code>set()</code> ו־<code>add()</code>.</p>';
  return xy+'<h3>קריאת המפה</h3><p><code>grid()</code> מחזירה את מפת הפתיחה כרצף של מחרוזות. היא נשארת קבועה, גם אחרי איסוף. אם שמרת אותה בשם <code>g</code>, התו באבן הנוכחית הוא <code>g[y][x]</code>. אפשר להדפיס כל שורה בנפרד בעזרת <code>print()</code>.</p>'+
    legend()+'<h3>תכנון לעומת תנועה</h3><p><code>neighbors((x, y))</code> מחזירה רצף של זוגות עבור כל השכנות בכיוונים ישרים שאינן מים. היא אינה מזיזה את קוקו ואינה בודקת נעילות, זמן או תקציב. <code>go((x, y))</code> זזה רק אל אבן צמודה חוקית ומכוונת את קוקו אליה. אין תנועה אלכסונית. גם <code>move()</code> זמינה.</p>'+
    '<h3>אנרגיה</h3><p>האנרגיה שהושקעה מתחילה באפס. צעד רגיל עולה יחידה אחת. סיבוב ואיסוף חינם. המספר שליד סמל הברק מציג כמה השקעת מתוך התקציב. התקציב הוא המינימום האפשרי במפה. לחיצה על ״צעד״ מבצעת פעולת משחק אחת, כולל פנייה או איסוף.</p>'+
    (level.id===10?'<h3>חוקי מקדש הזמן</h3><p><b>מפתחות.</b> כניסה לאבן <code>r</code> או <code>p</code> אוספת אוטומטית את המפתח האדום או הסגול. המפתח נשאר עד סוף הריצה ופותח את כל השערים בצבע שלו, <code>R</code> או <code>P</code>. הפונקציה <code>keys()</code> מחזירה מחרוזת של אותיות המפתחות שברשותך.</p>'+
    '<p><b>בוץ.</b> כניסה לאבן <code>~</code> עולה 3 יחידות בסך הכול. עלות היציאה תלויה באבן הבאה.</p>'+
    '<p><b>שער זמן.</b> כניסה לאבן <code>T</code> עולה יחידה אחת. אפשר להיכנס רק אם סך האנרגיה <b>אחרי</b> הצעד מתחלק ב־3 ללא שארית. אם השקעת 5 יחידות מותר להיכנס, כי אחרי הצעד הסכום יהיה 6.</p>'+
    '<p><b>המתנה.</b> הפקודה <code>wait()</code> עולה יחידה אחת ומשאירה אותך במקום. מותר להמתין על כל אבן, כולל שער. כללי הכניסה חלים רק בעת מעבר לאבן חדשה.</p>'+
    '<p><b>ניצחון.</b> אסוף כל בננה עם <code>pick()</code> וחזור ל־<code>S</code> במסגרת התקציב. אין חובה לאסוף מפתח שלא נדרש למסלול.</p>':'')
}
function guide(rulesOnly=false) {
  let text=rulesOnly?'':'<h3>איך משחקים</h3><p>המטרה היא לכתוב תוכנית בפייתון שמכוונת את קוקו אל הבננות. הוא מתחיל עם הפנים ימינה. החץ מצביע על הכיוון שלו. מתקדמים על אבנים בלבד, ואוספים בננה כשעומדים עליה.</p>'+
    '<p>אפשר להקליד בעורך או ללחוץ על פקודה. בתבניות קוד החלף את <code>condition</code> בתנאי, את <code>value</code> בערך ואת <code>cell</code> בזוג קואורדינטות. השתמש בהזחה של 4 רווחים.</p>'+
    '<h3>פעולות וקיצורי מקשים</h3><p>לחץ על <b>הרצה</b> או <kbd dir="ltr">Ctrl + Enter</kbd> כדי לבדוק את כל המפות. אם אחת נכשלת, תוצג מפה שבה הקוד נתקע. <b>צעד</b> או <kbd>F10</kbd> מציגים פעולה אחת במפה שבחרת. פקודות חישוב וחיישנים אינן מזיזות את קוקו ולכן מתבצעות בין הצעדים.</p>'+
    '<p>החץ המעגלי מחזיר את קוקו להתחלה ושומר על הקוד. החץ הכפול מדלג לסוף ההרצה. אפשר לשנות את מהירות התנועה גם בזמן הרצה. עריכה מתחילה בדיקה חדשה בהרצה הבאה.</p>'+
    '<h3>השלב הנוכחי • '+esc(level.topic)+'</h3><p>'+fmt(level.mission)+'</p>';
  text+=advanced();
  if(!rulesOnly){
    text+='<h3>פקודות זמינות</h3><div class="gridRows">';
    const seen=new Set();
    for(const cmd of [...available(0),...available(1),...available(3)]){
      if(seen.has(cmd[0]))continue;seen.add(cmd[0]);
      text+='<code>'+esc(cmd[0])+'</code><span>'+esc(cmd[1])+'</span>'
    }
    text+='</div><h3>פייתון במשחק</h3><p>אפשר להשתמש במשתנים, תנאים, לולאות, פונקציות, רקורסיה, רשימות, מילונים, קבוצות, <code>frozenset</code> ו־<code>print</code>. הכלים <code>deque</code>, <code>heappush</code> ו־<code>heappop</code> זמינים ישירות. אפשר לייבא כלי חישוב נבחרים מתוך <code>math</code>, <code>heapq</code>, <code>collections</code> ו־<code>itertools</code>.</p>'+
    '<p>כל מפה מתחילה מאפס. כדי להפסיק לולאות ארוכות, יש גבול של 3,500 פעולות בכל מפה ומגבלת זמן לחישוב. הפלט מציג עד 100 הדפסות. הקוד רץ בפייתון שבמחשב שלך. השתמש בקוד שלך בלבד.</p>'+
    '<h3>שמירה מקומית</h3><p>הקוד וההתקדמות נשמרים אוטומטית במחשב. בתפריט שלוש הנקודות אפשר גם להוריד קובץ, לפתוח קובץ או לשחזר את הפתרון הטוב ביותר שכתבת.</p>'
  }
  showDialog(rulesOnly?'חוקי מקדש הזמן':'מדריך המשחק',rulesOnly?'map':'book',text);
  renderTokens()
}
function showLevels(){
  const n=Object.keys(profile.solved).length;
  showDialog('ההתקדמות שלי • '+n+' מתוך 10','trophy','<div class="levelList">'+worlds.map((w,i)=>
    '<button class="'+(level.id===w.id?'active':'')+'" data-level="'+i+'"><b>'+w.id+'</b>'+esc(w.title)+'<span class="spacer"></span><small>'+esc(w.topic)+' · '+w.maps.length+' '+(w.maps.length===1?'מפה':'מפות')+'</small>'+(profile.solved[w.id]?icon('check'):'')+'</button>'
  ).join('')+'</div>');
  document.querySelectorAll('[data-level]').forEach(btn=>btn.onclick=()=>openLevel(Number(btn.dataset.level)))
}
function replaceText(text){
  dlg.close();insert(text,0,editor.value.length,[text.length,text.length]);
  editor.scrollTop=0;editor.scrollLeft=0;
}
function download(){
  const blob=new Blob([editor.value],{type:'text/x-python;charset=utf-8'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=$('file').textContent;a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),4000)
}
function editorOptions(){
  showDialog('אפשרויות העורך','code','<div class="opts"><div><button id="smaller" class="secondary">A−</button><span>גודל כתב</span><button id="larger" class="secondary">A+</button></div>'+
    '<button class="secondary" id="download">'+icon('save')+'הורדת הקוד כקובץ פייתון</button>'+
    '<button class="secondary" id="load">'+icon('load')+'פתיחת קובץ מהמחשב</button>'+
    '<button class="secondary" id="best" '+(profile.solved[level.id]?'':'disabled')+'>'+icon('trophy')+'שחזור הפתרון הטוב שלי</button>'+
    '<button class="secondary" id="original">'+icon('reset')+'חזרה לקוד ההתחלתי של השלב</button></div>'+
    '<p style="margin-top:16px">אפשר לבטל החלפת קוד באמצעות חץ הביטול בעורך. קובץ שהורדת משתמש בפקודות המשחק וניתן להריץ אותו מתוך המשחק.</p>');
  function resize(by){
    const val=Math.max(12,Math.min(25,parseInt(getComputedStyle(editor).fontSize)+by));
    document.documentElement.style.setProperty('--code',val+'px');
    document.documentElement.style.setProperty('--lh',Math.round(val*1.67)+'px');repaint()
  }
  $('smaller').onclick=()=>resize(-1);$('larger').onclick=()=>resize(1);
  $('download').onclick=()=>{download();dlg.close()};
  $('load').onclick=()=>$('upload').click();
  $('original').onclick=()=>replaceText(level.starter);
  $('best').onclick=()=>replaceText(profile.solved[level.id].code)
}
$('upload').onchange=async e=>{
  const file=e.target.files[0];if(!file)return;
  e.target.value='';
  if(file.size>200000){dlg.close();return toast('הקובץ גדול מדי')}
  try{const text=await file.text();replaceText(text.replace(/\r\n?/g,'\n'))}
  catch{dlg.close();toast('פתיחת הקובץ נכשלה')}
};
$('options').onclick=editorOptions;$('guide').onclick=()=>guide();$('rules').onclick=()=>guide(true);
$('scores').onclick=showLevels;$('hint').onclick=()=>showHints();
document.addEventListener('keydown',e=>{
  if(!level||dlg.open)return;
  if(e.key==='Escape'&&document.body.className){focusPanel('');return}
  if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();start()}
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'){e.preventDefault();save();download()}
  if(e.key==='F10'){e.preventDefault();start(true)}
});
