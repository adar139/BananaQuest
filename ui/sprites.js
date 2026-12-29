'use strict';
/* All sprites and tiles use their own small pixel grids. */
const JungleArt = (() => {
  function surface(w,h) {
    const c=document.createElement('canvas'); c.width=w;c.height=h;
    const g=c.getContext('2d'); g.imageSmoothingEnabled=false;
    const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.floor(x),Math.floor(y),Math.ceil(w),Math.ceil(h))};
    function ellipse(x,y,a,b,c){
      for(let j=-b;j<=b;j++) {
        const span=Math.floor((a+.38)*Math.sqrt(1-(j/(b+.35))**2));
        rect(x-span,y+j,span*2+1,1,c);
      }
    }
    function trace(list,r,c){for(const [x,y] of list)ellipse(x,y,r,r,c)}
    return {c,g,rect,ellipse,trace};
  }
  function monkey(frame,face=false) {
    const {c,rect:r,ellipse:e,trace:t}=surface(46,44);
    const ink='#341722',dark='#67271b',fur='#a74620',medium='#cf6727',lit='#fd9c3b',
      skin='#ffc279',pale='#ffe1a0',shade='#ed8d4e',black='#201523',crimson='#a3182b',
      red='#f83832',coral='#ff7950';
    const walking=frame===2, excited=frame===3, blink=frame===1;
    if(!face){
      const tail=[[20,35],[17,36],[14,37],[11,37],[8,36],[6,34],[4,32],[4,29],[5,27],[7,25],[10,25],[12,26],[12,29],[10,30]];
      t(tail,3,ink);t(tail,1,medium);r(6,24,5,1,lit);r(4,26,2,2,lit);r(7,35,6,1,lit);
      // Back foot, body, belly, front foot
      e(21,35,6,6,ink);e(21,35,4,4,fur);
      e(18,walking?37:41,5,2,ink);e(18,walking?37:41,3,1,skin);
      e(26,33,8,8,ink);e(26,33,6,7,fur);e(28,34,4,5,skin);e(29,33,3,3,pale);
      e(30,39,4,3,ink);e(30,38,2,2,medium);
      e(walking?36:31,41,5,2,ink);e(walking?36:31,41,3,1,skin);
      // Arms and hands
      const arm=excited?[[32,32],[34,30],[36,28],[38,26],[39,24]]:[[31,31],[33,33],[35,34]];
      t(arm,3,ink);t(arm,2,medium);e(excited?40:36,excited?23:34,3,3,ink);e(excited?40:36,excited?23:34,2,2,skin);
      e(20,32,4,5,ink);e(20,32,3,4,medium);r(18,30,2,3,lit);
      e(20,36,3,3,ink);e(20,36,2,2,skin);
      // Red scarf
      t([[19,27],[16,27],[13,26],[10,25]],2,ink);t([[19,27],[16,27],[13,26],[10,25]],1,red);r(12,25,4,1,coral);
      e(26,27,9,3,ink);e(26,27,8,2,crimson);r(19,26,14,2,red);r(29,27,4,1,coral);
    }
    const x=face?22:25,y=face?7:0;
    // Ears
    for(const side of [-1,1]){
      const q=x+side*14;
      e(q,y+16,6,7,ink);e(q,y+16,5,5,medium);e(q,y+16,4,4,skin);e(q,y+16,3,3,shade);e(q,y+17,2,2,dark);
      r(q-2,y+12,4,1,pale);
    }
    // Head, head tuft and highlights
    e(x,y+15,15,13,ink);e(x,y+15,13,12,dark);e(x,y+13,13,10,fur);
    e(x,y+10,11,6,medium);e(x-4,y+8,7,3,lit);
    r(x-5,y,5,5,ink);r(x-3,y+1,6,5,ink);r(x+3,y+1,3,4,ink);r(x-3,y+2,3,3,lit);r(x,y+3,4,4,medium);
    r(x-7,y+5,8,2,medium);r(x-7,y+6,5,1,lit);
    r(x-12,y+10,2,4,lit);r(x-10,y+8,2,2,lit);
    const a=x+(face?0:2);
    for(const side of [-1,1]){
      const q=a+side*5;
      e(q,y+15,6,7,dark);e(q,y+16,6,7,skin);e(q,y+15,5,5,pale);
    }
    e(a,y+20,11,6,shade);e(a,y+19,11,6,skin);e(a,y+20,8,4,pale);
    // Smile
    r(a-2,y+22,5,1,dark);r(a-3,y+21,1,1,dark);r(a+3,y+21,1,1,dark);
    if(excited){r(a-2,y+21,5,2,ink);r(a-1,y+22,3,1,red)}
    r(a-1,y+18,3,1,dark);r(a,y+19,1,1,dark);
    for(const side of [-1,1]){
      const q=a+side*5;
      if(blink){r(q-2,y+16,5,1,black);r(q-1,y+15,3,1,black)}
      else{
        e(q,y+15,2,3,black);r(q-1,y+13,2,2,'#fff');r(q+1,y+16,1,1,'#b97247');
      }
      r(a+side*8-1,y+19,3,1,'#f58b62');
    }
    return c;
  }
  function banana() {
    const {c,rect:r}=surface(27,27);
    const outline='#713317',gold='#f28b12',sun='#ffcb1f',lemon='#ffec58',shine='#fff9c1';
    const body=[[16,19],[16,20],[17,21],[17,22],[17,22],[17,23],[16,23],[16,24],[15,24],[14,24],
      [13,24],[12,24],[10,23],[8,23],[5,23],[2,22],[1,21],[2,20],[3,19],[4,18],[5,17],[7,16],[9,14]];
    body.forEach(([l,h],i)=>{
      r(l,i+2,h-l+1,1,outline);
      if(i>0&&i<22)r(l+1,i+2,h-l-1,1,gold);
      if(i>1&&i<21)r(l+1,i+2,Math.max(1,h-l-3),1,sun);
      if(i>3&&i<20)r(l+1,i+2,Math.max(1,h-l-5),1,lemon);
      if(i>5&&i<17)r(l+1,i+2,2,1,shine)
    });
    r(15,1,5,2,outline);r(16,3,3,1,'#94542a');
    r(18,4,2,2,'#aada42');r(2,17,3,2,outline);r(9,19,4,1,shine);
    return c;
  }
  function seed(s){return ()=>{s=(1664525*s+1013904223)>>>0;return s/4294967296}}
  function tile(k,tall){
    const {c,rect:r}=surface(40,53);
    const rand=seed(k*5553+3927);
    const n=(a,b)=>a+Math.floor(rand()*(b-a+1));
    const band=(x,y,w,h,d,color)=>{
      r(x+d,y,w-2*d,h,color);r(x,y+d,w,h-2*d,color);
      if(d>1)r(x+1,y+1,w-2,h-2,color);
    };
    // Rough blocks and undercut edge
    const bottom=tall?50:43;
    band(0,4,40,bottom-4,3,'#1c4045');
    band(1,4,38,bottom-6,2,'#714a35');
    for(let i=0;i<12;i++){
      const x=n(2,34);r(x,n(36,bottom-4),n(2,5),n(2,4),i%3?'#98623a':'#543d32');
    }
    if(tall){r(3,47,20,1,'#ba7736');r(28,46,8,2,'#b47945')}
    band(0,0,40,40,3,'#214744');
    band(1,1,38,38,3,'#986333');
    band(1,1,38,35,3,'#dd9e49');
    band(2,1,36,33,3,'#f4bf64');
    band(3,2,34,30,3,k%2?'#ffda86':'#ffd67d');
    r(5,2,29,1,'#fff1a4');r(3,3,32,1,'#ffedac');r(2,5,1,22,'#ffe7a0');
    r(35,15,1,14,'#e6ac58');r(4,32,31,1,'#e8ac4d');
    r(5,34,23,1,'#ffce74');r(2,36,34,1,'#bc813e');
    for(let i=0;i<17;i++)r(n(5,31),n(6,28),n(1,3),n(1,2),i%3?'#edbc63':'#ffe49b');
    const crack=n(9,31);r(crack,29,1,5,'#da9f4c');r(crack+1,27,2,3,'#eaba66');
    // Moss and grass around the edge
    const moss=(x,y,depth)=>{
      r(x,y,4,depth,'#335628');r(x,y,3,depth-2,'#559522');r(x,y,4,2,'#8cc51c');r(x+1,y-1,2,2,'#bded3e')
    };
    for(let i=0;i<(tall?13:7);i++){
      const x=i%2?n(1,9):n(25,35);
      moss(x,n(31,35),tall?n(5,13):n(3,7))
    }
    for(let i=0;i<5;i++)moss(i%2?n(1,5):n(29,35),1,n(3,6));
    if(tall&&k%2){r(4,31,2,3,'#f37429');r(3,32,4,1,'#fff2d8');r(5,32,1,1,'#ffb525')}
    return c
  }
  function token(ch) {
    const {c,rect:r,ellipse:e,trace:t}=surface(24,24);
    const purple=ch.toLowerCase()==='p',edge='#192337',color=purple?'#ba6aff':'#ff5546',shine=purple?'#edb1ff':'#ff9a78';
    if(ch==='r'||ch==='p'){
      const handle=[[12,12],[10,14],[8,16],[6,18],[4,20]];
      t(handle,2,edge);r(5,18,4,5,edge);r(9,14,4,5,edge);e(16,8,6,6,edge);
      t(handle,1,color);r(6,19,2,3,color);r(10,15,2,3,color);e(16,8,5,5,color);
      r(14,4,5,1,shine);e(16,8,2,2,edge);
    }else if(ch==='P'||ch==='R'){
      e(12,8,6,6,edge);e(12,8,3,4,'#ecc375');
      r(3,8,18,14,edge);r(5,10,14,10,color);r(5,10,14,2,shine);
      e(12,14,2,2,edge);r(11,14,3,5,edge);
    }else if(ch==='T'){
      e(12,12,10,10,edge);e(12,12,8,8,'#3ba6c5');e(12,12,6,6,'#d4faff');
      r(11,6,2,7,edge);r(11,11,6,2,edge);r(10,0,5,2,edge);
    }else if(ch==='~'){
      e(12,12,10,9,'#754123');e(12,12,9,8,'#a06137');
      r(8,6,8,2,'#fff4b9');r(14,7,2,10,'#fff4b9');r(10,11,5,2,'#fff4b9');r(8,16,8,2,'#fff4b9');
    }else if(ch==='S'){
      r(5,2,3,19,edge);r(5,2,15,12,edge);r(8,4,10,8,'#219aff');r(8,4,10,2,'#8cedff');r(8,6,2,5,'#78d2ff');
      r(2,20,10,2,edge);r(4,19,6,2,edge);
    }
    return c
  }
  const sprites=[0,1,2,3].map(f=>monkey(f)),logo=monkey(0,true),fruit=banana();
  const items={};for(const c of 'SrRpPT~')items[c]=token(c);
  const stones=Array.from({length:12},(_,i)=>tile(i%6,i>=6));
  function icon(canvas,asset) {
    const g=canvas.getContext('2d');g.clearRect(0,0,canvas.width,canvas.height);g.imageSmoothingEnabled=false;
    g.drawImage(asset,0,0,canvas.width,canvas.height);
  }
  function sprite(canvas,id){icon(canvas,id==='logo'?logo:id==='banana'?fruit:id==='win'?sprites[3]:items[id])}
  return {sprite,fruit,items,stones,sprites,seed}
})();

class Lagoon {
  constructor(canvas){
    this.canvas=canvas;this.ctx=canvas.getContext('2d',{alpha:false});
    this.scenery=document.createElement('canvas');
    this.bg=new Image();this.bg.onload=()=>this.build();this.bg.src='lagoon.png';
    this.w=this.h=0;this.ratio=1;this.idle=0;
    const random=JungleArt.seed(43);
    this.flies=Array.from({length:35},()=>[random(),random(),random()*10]);
    this.reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    new ResizeObserver(()=>this.size()).observe(canvas);
    this.size();
    this.redraw(0);
  }
  size(){
    const w=this.canvas.clientWidth,h=this.canvas.clientHeight;
    if(w<5||h<5) return;
    const r=Math.min(2,window.devicePixelRatio||1);
    this.canvas.width=this.scenery.width=Math.round(w*r);
    this.canvas.height=this.scenery.height=Math.round(h*r);
    this.w=w;this.h=h;this.ratio=r;this.build()
  }
  set(level,idx) {
    this.level=level;this.map=level.maps[idx].grid;this.rows=this.map.length;this.cols=this.map[0].length;
    this.fruits=[];this.tiles=[];this.particles=[];
    this.map.forEach((row,y)=>[...row].forEach((z,x)=>{
      if(z==='S')this.start=[x,y];if(z==='B')this.fruits.push([x,y]);
      if(z!=='#')this.tiles.push([x,y,z]);
    }));
    this.reset();this.build()
  }
  reset(){
    this.picked=new Set();this.particles=[];this.itemKeys=0;this.steps=0;this.energy=0;
    this.x=this.start[0];this.y=this.start[1];this.face=0;this.from=null;this.action='';this.win=false;
    this.last=0;this.timeMs=0
  }
  event(e,ms=0){
    const [act,,x,y,d,energy,,keys]=e;
    this.from=[this.x,this.y];this.direction=d;
    this.face=d;this.action=act;this.last=performance.now();this.timeMs=this.reduced?0:ms;
    this.x=x;this.y=y;this.energy=energy;this.itemKeys=keys;
    if(act==='m')this.steps++;
    if(act==='p'){
      this.picked.add(x+','+y);
      if(ms&&!this.reduced){
        for(let i=0;i<13;i++)this.particles.push({a:i*Math.PI*2/13,t:this.last,x,y})
      }
    }
  }
  locate(cx,cy){
    if(!this.geom)return;
    const {left,top,s,sy}=this.geom;
    const x=Math.floor((cx-left)/s),y=Math.floor((cy-top)/sy);
    if(x<0||y<0||x>=this.cols||y>=this.rows)return;
    return {x,y,c:this.map[y][x]};
  }
  build(){
    if(!this.level||!this.w||!this.h)return;
    const {w,h,cols,rows,ratio:r}=this, g=this.scenery.getContext('2d');
    g.setTransform(r,0,0,r,0,0);g.imageSmoothingEnabled=false;
    const single=rows===1, multi=this.level.maps.length>1;
    const sides=multi && rows>=5 && w>=525 && h>=251;
    this.canvas.parentElement.classList.toggle('sides',sides);
    const aspect=single ? .73 : rows<5 ? .83 : .90;
    const roof=sides ? 17 : single ? 0 : rows<=4 ? Math.max(h*.20,55) : 54;
    const floor=sides ? 17 : multi ? 51 : Math.max(12,h*.052);
    const width=sides ? w-193 : w*.89;
    const s=single ? Math.min((w*.8)/cols,h*.33,136) : Math.min(width/cols,(h-roof-floor)/(rows*aspect+.31),114);
    const sy=s*aspect;
    const left=(w-s*cols)/2+(sides?23:0),top=single?(h-(multi?25:0))*.704-sy*.46:
        roof+(h-roof-floor-sy*rows)/2+s*.035;
    this.geom={left,top,s,sy};
    g.fillStyle='#126b71';g.fillRect(0,0,w,h);
    if(this.bg.naturalWidth){
      const scale=Math.max(w/this.bg.naturalWidth,h/this.bg.naturalHeight);
      const bw=this.bg.naturalWidth*scale,bh=this.bg.naturalHeight*scale;
      g.drawImage(this.bg,(w-bw)*.50,(h-bh)*.50,bw,bh);
    }
    if(!single){
      let shade=g.createLinearGradient(0,0,0,h);
      shade.addColorStop(0,'#06192c44');shade.addColorStop(.32,rows>=5?'#06243bb5':'#06364b92');
      shade.addColorStop(1,'#07193299');g.fillStyle=shade;g.fillRect(0,0,w,h)
    }
    const depth=single?.318:.136;
    for(const [x,y] of this.tiles) {
      if(this.map[y+1]&&this.map[y+1][x]!=='#')continue;
      const a=left+x*s,b=top+y*sy;
      g.fillStyle='#002f4580';g.fillRect(a+3,b+(1+depth)*sy-2,s-6,sy*.12+3);
      g.fillStyle='#87eef643';g.fillRect(a+8,b+(1.15+depth)*sy,s*.56,2)
    }
    for(const [x,y,z] of this.tiles) {
      const a=left+x*s,b=top+y*sy;
      const stone=JungleArt.stones[(x*5+y*3+this.level.id)%6+(single?6:0)];
      g.drawImage(stone,Math.round(a),Math.round(b),Math.ceil(s),Math.ceil(sy*1.325));
      if(z==='~'){g.fillStyle='#83472c77';g.fillRect(a+2,b+2,s-4,sy-3)}
    }
    this.draw(performance.now());
  }
  star(g,x,y,k,c){
    g.fillStyle=c;g.fillRect(x-k*.5,y-k*1.7,k,k*3.4);g.fillRect(x-k*1.7,y-k*.5,k*3.4,k)
  }
  shadow(g,x,y,rx,ry){
    g.fillStyle='#5d341880';g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill()
  }
  draw(now){
    if(!this.geom||!this.level||!this.w)return;
    const g=this.ctx,{w,h,ratio,rows,geom}=this;
    const {left,top,s,sy}=geom;
    const t=this.reduced?0:now/1000,single=rows===1;
    g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false;g.drawImage(this.scenery,0,0);
    g.setTransform(ratio,0,0,ratio,0,0);
    const cx=x=>left+(x+.5)*s,cy=y=>top+(y+.5)*sy;
    for(const [a,b,c] of this.flies){
      const y=h*b,x=a*w;
      if(y<top-s*.25||y>top+rows*sy+sy*.35||x<left||x>w-left){
        g.globalAlpha=.35+.34*Math.sin(c+t*2);
        if(b>.52){g.fillStyle='#a9fffb';g.fillRect(x+Math.sin(t+c)*9,y,c+4,1.6)}
        else{g.fillStyle='#fff596';g.fillRect(x+Math.sin(t+c)*6,y+8*Math.cos(c+t),2.4,2.4)}
      }
    }
    g.globalAlpha=1;
    for(const [x,y,z] of this.tiles){
      if(z==='.'||z==='B'||(z==='S'&&!this.level.home))continue;
      if(('rR'.includes(z)&&(this.itemKeys&1))||('pP'.includes(z)&&(this.itemKeys&2)))continue;
      if(this.x===x&&this.y===y&&z!=='S')continue;
      const k=.84*s;
      const ico=JungleArt.items[z];if(ico)g.drawImage(ico,cx(x)-k/2,cy(y)-k/2,k,k);
    }
    for(const [x,y] of this.fruits){
      if(this.picked.has(x+','+y))continue;
      const overlap=this.x===x&&this.y===y;
      const k=s*(overlap?.51:single?.83:.8),a=cx(x)+(overlap?.35*s:0),
          b=cy(y)-s*(overlap?.50:single?.39:.14)+Math.sin(t*3+x*.5)*Math.min(s*.05,4);
      this.shadow(g,cx(x),cy(y)+sy*.18,k*.34,k*.085);
      const light=g.createRadialGradient(a,b,0,a,b,k*.79);
      light.addColorStop(0,'#ffef61b0');light.addColorStop(1,'#ffeb4800');
      g.fillStyle=light;g.fillRect(a-k,b-k,k*2,k*2);
      g.drawImage(JungleArt.fruit,a-k/2,b-k/2,k,k);
      for(let i=0;i<(single?5:2);i++){
        const phase=i*5.32+t*.7,sz=k*(.022+.017*Math.sin(t*4+i*2));
        this.star(g,a+k*.54*Math.cos(phase),b+k*.49*Math.sin(phase),sz,'#ffffad')
      }
    }
    const progress=this.timeMs?Math.min(1,(now-this.last)/this.timeMs):1;
    const moving=progress<1&&this.action==='m'&&this.from;
    const f=progress*progress*(3-2*progress);
    const ax=moving?this.from[0]+(this.x-this.from[0])*f:this.x;
    const ay=moving?this.from[1]+(this.y-this.from[1])*f:this.y;
    const jump=moving?Math.sin(Math.PI*progress)*s*.28:0;
    const side=single?1.15:rows>=5?1.1:1.06;
    const mw=s*side,mh=mw*.957,x=cx(ax),y=cy(ay)+sy*.26;
    this.shadow(g,x,y,s*.36,sy*.129);
    const excited=this.win||(this.action==='p'&&progress<1);
    const frame=excited?3:moving?2:((t+1)%4.3<.145?1:0);
    const breath=(!this.reduced&&Math.sin(t*3.5)>.32)?mh*.022:0;
    const extra=excited?Math.abs(Math.sin(t*6))*s*.07:0;
    g.save();g.translate(x,y-jump-extra);if(this.face===2)g.scale(-1,1);
    g.drawImage(JungleArt.sprites[frame],Math.round(-mw*.55),Math.round(-mh-breath),Math.round(mw),Math.round(mh+breath));
    g.restore();
    // A high contrast direction marker, always aligned to the grid
    const angle=this.face*Math.PI/2,arrowSize=Math.max(5,Math.min(12,s*.131));
    let px=x+(s*.59+1)*Math.cos(angle),py=y-mh*.46-jump+Math.sin(angle)*mh*.58;
    if(this.face===3)py=Math.max(10,py);
    g.save();g.translate(px,py);g.rotate(angle);g.scale(arrowSize,arrowSize);
    g.beginPath();g.moveTo(1.02,0);g.lineTo(-.53,-.86);g.lineTo(-.53,.86);g.closePath();
    g.lineJoin='round';g.lineWidth=.40;g.strokeStyle='#1b2c30';g.stroke();g.fillStyle='#fffaab';g.fill();g.restore();
    this.particles=this.particles.filter(p=>now-p.t<680);
    for(const p of this.particles){
      const frac=(now-p.t)/680;
      this.star(g,cx(p.x)+Math.cos(p.a)*s*frac,cy(p.y)-s*.3+Math.sin(p.a)*s*frac-s*frac*.48,Math.max(1,(1-frac)*s*.06),'#fff894')
    }
  }
  redraw(now){
    if(now-this.idle>(this.timeMs&&now-this.last<this.timeMs+80?14:38)){
      this.idle=now;
      if(this.canvas.clientWidth)this.draw(now);
    }
    requestAnimationFrame(t=>this.redraw(t))
  }
}
