/* Original canvas illustration shared by the offline lab, Pages and video. */
(function(root) {
'use strict';
const tau=Math.PI*2, {sin,cos}=Math;
const colors=['#45f3d0','#c39aff'], dark='#0a172b', warm='#ffb465';
const blend=(a,b,f)=>a+(b-a)*f;
const clamp=v=>Math.min(1,Math.max(0,v));
const ease=v=>clamp(v)**2*(3-2*clamp(v));
function illustrator(ctx,makeCanvas) {
  let c=ctx;
  function ink(fill,stroke,w=1) {
    if(fill){c.fillStyle=fill;c.fill()}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}
  }
  function path(f,fill,stroke,w){c.beginPath();f();ink(fill,stroke,w)}
  function oval(x,y,a,b,h,s,w,rot=0){
    path(()=>c.ellipse(x,y,a,b,rot,0,tau),h,s,w)
  }
  function rect(x,y,w,h,r,col,stroke,size){
    path(()=>c.roundRect(x,y,w,h,r),col,stroke,size)
  }
  function line(points,color,w=2,fill=null){
    path(()=>{ for(let i=0;i<points.length;i+=2) c.lineTo(points[i],points[i+1]) },fill,color,w)
  }
  function quad(x,y,a,b,u,v,col,w){
    path(()=>{c.moveTo(x,y);c.quadraticCurveTo(a,b,u,v)},null,col,w)
  }
  function grad(y,to,...colors){
    let g=c.createLinearGradient(0,y,0,to);
    colors.forEach((h,i)=>g.addColorStop(i/(colors.length-1),h));return g
  }
  function halo(x,y,r,h){
    let g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,h);g.addColorStop(1,h.slice(0,7)+'00');
    oval(x,y,r,r,g)
  }
  function text(str,x,y,size,h,weight=700){
    c.fillStyle=h;c.font=weight+' '+size+'px "Segoe UI",sans-serif';c.textAlign='center';c.fillText(str,x,y)
  }
  function leaf(x,y,a,l,w,h,vein) {
    c.save();c.translate(x,y);c.rotate(a);
    path(()=>{c.moveTo(0,0);c.quadraticCurveTo(l*.3,-w,l,0);c.quadraticCurveTo(l*.58,w,0,0)},h);
    if(vein)quad(0,0,l*.32,-1,l*.86,0,vein,1.7);
    c.restore()
  }
  function plant(x,y,s) {
    for(let i=0;i<9;i++){
      const a=-2.96+i*.34;
      leaf(x,y,a,s*(.72+.28*sin(i*16+1)),s*.24,['#12304a','#165363','#104353','#197169'][i%4],'#33948166')
    }
  }
  const deck=x=>300+32*(1-((x-540)/374)**2);
  function landscape(){
    let seed=338;
    function rng(){seed=seed*16807%2147483647;return seed/2147483647}
    c.lineCap='round';c.lineJoin='round';
    rect(0,0,1080,520,0,grad(0,305,'#18294f','#71588c','#ea8589','#ffca83'));
    halo(536,119,274,'#ff996db0');
    for(let i=0;i<100;i++){
      let x=rng()*1080,y=rng()*120; oval(x,y,rng()*1.6+.35,1,'#fff8e3aa')
    }
    halo(540,110,96,'#ffc768b0');
    oval(540,110,54,54,grad(56,160,'#fffadc','#ffdb87','#ffab64'));
    for(let j=0;j<10;j++) {
      let y=62+j*12,x=210+rng()*535;
      oval(x,y,40+rng()*132,1.2+rng()*3,'#ffd1bb42')
    }
    for(let j=0;j<3;j++){
      let pts=[-5,350];
      for(let x=-5;x<=1090;x+=9){
        const y=155+j*54-90*Math.abs(x-540)/540+sin(x*.021+2*j)*17+cos(x*.049+j)*7+rng()*10;
        pts.push(x,y);
        if(j>0 && rng()>.34) oval(x,y,8+rng()*16,9+rng()*17,['','#584875','#293d60'][j])
      }
      line([...pts,1090,350],null,1,[grad(80,246,'#7b5284','#fa9586'),grad(126,253,'#584875','#b37489'),grad(180,312,'#293d60','#406575')][j])
    }
    for(const [x,y,s] of [[640,86,1],[670,66,.68],[687,95,.46],[419,119,.7]]) {
      quad(x-s*13,y-s*6,x-s*5,y-s*7,x,y+2,'#382951',2.6);
      quad(x,y+2,x+s*6,y-s*10,x+s*14,y-s*9,'#382951',2.6)
    }
    rect(0,287,1080,240,0,grad(287,520,'#eb9292','#897aab','#28648a','#0c3352','#0b223e'));
    for(let i=0;i<250;i++){
      const x=135+rng()*810,y=290+rng()*238;
      rect(x,y,rng()*57+4,rng()*3+1,2,Math.abs(x-520)<100?'#ffca9766':'#75d4fa35')
    }
    for (let side=0;side<2;side++){
      c.save(); if(side){c.translate(1080,0);c.scale(-1,1)}
      // Cascades on the far shore
      for(let j=0;j<3;j++){
        const x=245+j*14+side*37;
        rect(x,216-rng()*35,12,87,5,grad(189,292,'#48839c','#85d6db','#e4ecd4'))
      }
      for(let j=0;j<15;j++)oval(267+side*37+rng()*63-30,285+rng()*9,7+rng()*12,6+rng()*7,'#b6e9e694')
      for(let j=0;j<26;j++){
        let x=rng()*240,y=102+x*.49+rng()*39;
        rect(x-26,y,58,143,22,grad(y,308,'#182d4e','#24536a'));
        oval(x,y,22+rng()*33,13+rng()*21,'#165163');
        oval(x+3,y-7,24,17,'#22706c')
      }
      // High banks, entry ledge and the lower exit path
      line([-10,170,122,190,163,240,181,322,160,361,185,431,147,499,0,540],null,1,'#10213c');
      for(let j=0;j<23;j++){
        let x=rng()*156,y=295+rng()*160,s=rng()*56;
        line([x-s,y,x,y-29,x+s*.48,y,x+s*.74,y+43,x-8,y+86],null,0,['#1d3b52','#235063','#193147','#102941'][j%4])
      }
      path(()=>{c.moveTo(0,239);c.quadraticCurveTo(149,233,184,307);c.lineTo(166,331);c.lineTo(-5,331)},'#19304a');
      quad(-20,242,131,228,174,300,'#478c7d',26);quad(-20,242,131,228,174,300,'#c5986e',16);
      quad(-30,350,104,367,174,306,'#3c675e',36);quad(-30,350,104,367,174,306,'#ba7955',20);
      plant(12,242,66);plant(158,246,48);plant(110,316,33);
      for(let j=0;j<8;j++)plant(rng()*229,532+rng()*37,94+rng()*103);
      for(let j=0;j<24;j++) {
        let x=rng()*230,y=420+rng()*91;
        if (x>145 && y<463) continue;
        oval(x,y,4,9,j%3===0?'#ff9077':'#ffcb78',null,0,.49);
        leaf(x-7,y+25,-1.8,24,6,'#239680')
      }
      for(let j=0;j<18;j++){
        const x=rng()*244,y=rng()*40;
        oval(x,y,42+rng()*42,30+rng()*44,'#0c253d');
        const len=rng()*90;
        if(j%3===0){quad(x,0,x-12,62,x+4,60+len,'#0d2c42',4);for(let k=0;k<len/15;k++)leaf(x-3,50+k*15,k%2?.85:2.4,25,11,'#14485b')}
      }
      for(let j=0;j<9;j++)leaf(205+rng()*90,0,.3+j*.23,rng()*48+39,23,j%2?'#143951':'#0e273f');
      c.restore()
    }
    // Far handrail and hanging ropes
    quad(160,203,540,342,920,203,'#10243a',7);quad(160,201,540,340,920,201,'#da985d',2);
    for(let j=0;j<=18;j++) {
      let u=j/18,x=160+u*760;
      line([x,203+278*u*(1-u),x,deck(x)],'#442941',4)
    }
    for(const x of [163,917]) {
      rect(x-8,174,16,141,6,'#452b38','#171b30',4);
      rect(x-6,174,4,118,2,'#a5674b');
      for(let j=0;j<4;j++)rect(x-12,194+6*j,24,4,2,'#e3af69');
      rect(x-16,146,32,33,6,'#37243b');rect(x-11,149,22,26,4,'#ffbe56');
      line([x-24,148,x,128,x+24,148],null,0,'#20233b');halo(x,163,53,'#ffae4eb5');oval(x,162,6,10,'#fff5ad')
    }
    for(let j=0;j<36;j++){
      const x=168+j*20.667,y=deck(x);
      rect(x-2,y,24,42,2,'#7b4240','#1c1931',3);
      rect(x-2,y-6,23,17,2,['#d78450','#e6a35e','#ba6951'][j%3],'#592e39',1.6);
      rect(x,y-5,17,3,1,'#ffce7c')
    }
  }
  function nearRail(){
    quad(166,333,540,403,914,333,'#261f36',13);
    quad(166,330,540,400,914,330,'#b57145',3);
    for(let i=0;i<=6;i++){
      let x=168+124*i,y=deck(x);
      rect(x-8,y-11,16,68,4,'#603541','#191c30',3);
      for(let j=0;j<3;j++)rect(x-11,y+9+j*6,22,4,2,'#f3b873');
      oval(x,y-10,9,4,'#fdbc66')
    }
    for(let i=0;i<3;i++){
      let x=168+248*i;
      quad(x,deck(x)+45,x+124,deck(x+124)+124,x+248,deck(x+248)+45,'#152d3c',6);
      for(let k=1;k<=8;k++) {
        const u=k/9,y=(deck(x)+45)*(1-u)**2+2*u*(1-u)*(deck(x+124)+124)+(deck(x+248)+45)*u*u;
        leaf(x+248*u,y,k%2?2.35:.93,15+sin(k)*8,10,'#278373')
      }
    }
  }

  function elephant(x,y,d,id,stride,t,active,scale=1){
    const lilac=d<0, hi=colors[+lilac], base=lilac?'#8050b8':'#078d8e',
      skin=gradLocal(), rim='#232342', motion=t*4+id*1.3, step=stride*tau, walk=+active;
    function gradLocal(){return lilac?'#b3a8e8':'#90bdd3'}
    c.save(); c.translate(x,y);c.scale(d*scale,scale);
    oval(0,0,49,6,'#0c0e2380');
    const bounce=sin(motion)*.8-3*Math.abs(sin(step))*walk;
    const belly=grad(-76,-18,skin,lilac?'#736bb2':'#5076a2');
    function leg(x,j,far){
      const a=step+j;
      c.save();c.translate(x,-30+bounce);
      c.rotate(walk*.31*cos(a));
      let yy=30-bounce-walk*6*Math.max(0,sin(a));
      rect(-8,-7,17,yy+6,5,far?'#48517c':skin,rim,2.2);
      if(!far)for(let k=0;k<3;k++)oval(6-k*4,yy-4,1.9,2.3,'#f5e2c2');
      c.restore()
    }
    leg(-19,0,true);leg(19,Math.PI+.42,true);
    const tx=-51+sin(motion)*3,ty=-24+sin(step)*walk*4;
    quad(-33,-60,-51,-60,tx,ty,rim,3.3);oval(tx,ty,3,5,'#322944');
    leg(-30,Math.PI,false);leg(9,.42,false);
    c.translate(0,bounce);
    oval(-9,-47,37,30,belly,rim,2.4);
    // Woven saddle cloth and brass trim
    path(()=>{c.moveTo(-37,-66);c.quadraticCurveTo(-28,-81,0,-78);
      c.lineTo(7,-43);c.lineTo(-17,-34);c.lineTo(-37,-42);c.closePath()},base,rim,2);
    line([-34,-61,-33,-46,-17,-40,1,-46,0,-69],'#ffcb70',3.3);
    rect(-34,-74,32,26,5,hi);
    line([-27,-61,-17,-71,-7,-61,-17,-51,-27,-61],null,0,base);
    oval(-17,-61,4,4,'#fff3bc');
    oval(-17,-33,3,4,'#ffbf53');
    // Forehead, curling trunk, ivory, flapping ear
    c.translate(23,-55);c.rotate(.036*sin(motion)+.04*walk*cos(step));
    const trunk=sin(motion)*4+cos(step)*walk*3;
    oval(0,0,24,25,skin,rim,2.5);
    path(()=>{c.moveTo(16,2);c.bezierCurveTo(28,5,21,39,31,31+trunk);
      c.quadraticCurveTo(36,26+trunk,38,32+trunk);c.bezierCurveTo(36,47+trunk,11,48,10,17)},skin,rim,2.5);
    quad(4,16,17,24,30,13,'#fff3d1',4);
    oval(14,-1,3.3,((t+id*.36)%3.1<.105)?.55:4.4,rim);
    oval(15,-2,1.2,1.4,'#fff');
    quad(10,-10,14,-12,18,-9,rim,1.8);
    oval(7,7,5,3,'#ee9d9b');
    c.rotate(-.14+.11*sin(motion));
    path(()=>{c.moveTo(1,-16);c.bezierCurveTo(-25,-42,-39,-15,-23,9);
      c.bezierCurveTo(-11,31,0,21,1,-16)},grad(-23,17,lilac?'#d4c5ff':'#bddbec',lilac?'#9580bb':'#769bc5'),rim,2.3);
    quad(-19,-12,-16,0,-10,6,'#916c923d',6);
    c.restore()
  }
  const base=makeCanvas(1080,520);
  c=base.getContext('2d');landscape();c=ctx;
  function arrow(x,y,d,color,scale=1) {
    c.save();c.translate(x,y);c.scale(d*scale,scale);
    line([-24,0,22,0],color,7);line([9,-13,23,0,9,13],color,7);c.restore()
  }
  return function draw(sim,time,t,zoom=1,hud=true){
    const {frames,units}=sim, last=frames.length-1;
    time=Math.max(0,Math.min(time,last));
    const i=Math.floor(time), a=frames[i], b=frames[Math.min(last,i+1)], f=time-i;
    const u=f*.72+ease(f)*.28;
    c.save();c.lineCap='round';c.lineJoin='round';
    c.translate(540,260);c.scale(zoom,zoom);c.translate(-540,-260);
    c.drawImage(base,0,0);
    for(let j=0;j<27;j++) {
      let x=255+(j*113+t*15)%540;
      oval(x,405+j*61%115,12+10*sin(j+t*2),1.5,'#94faff57')
    }
    for(let j=0;j<18;j++){
      const x=70+j*137%942+9*sin(j+t*.8), y=80+j*113%130+7*cos(1.2*t+j);
      halo(x,y,7,'#ffca7259');oval(x,y,1.8,1.8,'#ffe3a3')
    }
    // Show the front of each queue on the upper path. Exits take the lower path.
    for(const unit of units) {
      const {id,d}=unit, team=+(d<0), p=a.pos[id], q=b.pos[id];
      if(p===6) continue;
      if(p===-1 && q===-1){
        const emerging=b.queue[team][0]===id && a.queue[team][0]!==id;
        if(a.queue[team][0]!==id && !emerging)continue;
        const amount=emerging?ease(f):1;
        elephant(540-d*(455+143*(1-amount)),248,d,id,i+u,t,emerging,.93);continue
      }
      const s=blend(p,q,u);
      let x=540+d*(s-2.5)*124, y=deck(x);
      if(s<0){x=540-d*(455-145*(s+1));y=blend(248,deck(230),s+1)}
      if(s>5){x=540+d*(310+301*(s-5));y=blend(deck(850),357,ease((s-5)*1.65))}
      elephant(x,y,d,id,s+(s>5?(s-5):0),t,p!==q,s<0?1+s*.07:1)
    }
    nearRail();
    if(a.state==='stuck'){
      const front=Math.max(...a.pos.slice(0,units.filter(o=>o.d===1).length));
      const x=540+(front-2)*124;
      for(let k of [-1,1]){
        const cx=x+k*(60-4*sin(t*5));
        rect(cx-32,173,64,46,23,'#101831ed',colors[+(k>0)],2);
        arrow(cx,196,-k,colors[+(k>0)],.82);
      }
      for(let j=-1;j<=1;j++)line([x+j*5,228+Math.abs(j)*3,x+j*12,211+Math.abs(j)*5],'#ffdf8d',4)
    }
    c.restore();
    if(hud){
      c.save();c.lineCap='round';c.lineJoin='round';
      for(const j of [0,1]){
        const x=j?974:106,d=j?-1:1,color=colors[j];
        rect(x-79,24,158,63,22,'#071326ee',color,2);
        text(String(a.queue[j].length),x-d*28,70,40,color);
        arrow(x+d*32,55,d,color,.9)
      }
      if(a.owner){
        const d=a.owner;
        rect(432,426,216,63,26,'#071326ed',colors[+(d<0)],2);
        text('OPEN',514,469,32,colors[+(d<0)]);arrow(600,458,d,colors[+(d<0)],.86)
      }
      c.restore()
    }
    return a
  }
}
if(typeof module!=='undefined')module.exports=illustrator;
else root.illustrator=illustrator;
})(globalThis);
