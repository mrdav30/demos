(() => {
  'use strict';
  const get = id => document.getElementById(id);
  const canvas = document.querySelector('canvas');
  const paint = illustrator(canvas.getContext('2d'), (width,height) => {
    const layer=document.createElement('canvas');
    layer.width=width; layer.height=height;
    return layer;
  });
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const modes=[...document.querySelectorAll('[data-mode]')];
  const keys=['left','right','delay'];
  const params=new URLSearchParams(location.search);
  const cfg={...Traffic.defaults,reserve:params.get('rule')==='reserve'};
  for (const key of keys) {
    const raw=params.get(key), el=get(key);
    if (/^-?\d+$/.test(raw) && +raw>=+el.min && +raw<=+el.max) cfg[key]=Number(raw);
    el.value=cfg[key];
  }
  let sim, last, playing, pos, now=0, elapsed=0, request=0, lastStatus;
  function draw(){
    const f=paint(sim,pos,elapsed);
    const n=sim.units.length;
    get('seek').value=f.tick;
    get('time').textContent='Tick '+f.tick;
    get('count').textContent=f.done+'/'+n+' crossed';
    get('play').textContent=playing?'Pause':pos>=last?'Replay':'Play';
    get('play').disabled=n===0;
    get('step').disabled=pos>=last;
    const side=f.owner===1?'Left':'Right';
    const title= !n?'Nobody’s home.': f.state==='clear'?'Bridge clear!':
      f.state==='stuck'?'Deadlock. Nobody can move.': f.state==='waiting'?'Waiting for arrivals…':
      f.owner?side+' has the bridge.':'Both ends are open.';
    const detail= !n?'Add an elephant on either bank to get started.':
      f.state==='clear'?(n===1?'One elephant':'All '+n)+' crossed in '+f.tick+' ticks. '+(cfg.reserve?'Only one direction was allowed at a time.':cfg.left*cfg.right?'The second herd arrived too late to block the first.':'Traffic went one way.'):
      f.state==='stuck'?'Each leader needs the space the other occupies. Try “Reserve bridge” with the same arrivals.':
      f.state==='waiting'?'The bridge is empty until tick '+Math.abs(cfg.delay)+'.':
      f.owner?(!f.done && cfg.delay===0 && cfg.left*cfg.right?'Both herds arrived together. The lowest ID breaks the tie.':'The other bank waits until the bridge is clear.'):
      'Each herd can enter if its first space is clear. Watch the two entrances.';
    const status=title+detail;
    if (status!==lastStatus){
      lastStatus=status;
      get('outcome').textContent=title;
      get('outcome').style.color=f.state==='stuck'?'#ffb56b':f.owner===-1?'var(--violet)':'var(--teal)';
      get('reason').textContent=detail;
    }
    canvas.setAttribute('aria-label',f.queue[0].length+' waiting on the left, '+f.queue[1].length+
      ' on the right. '+f.done+' of '+n+' crossed. '+title);
  }
  function loop(stamp){
    const dt=now?Math.min(0.1,(stamp-now)/1000):0;
    now=stamp; elapsed+=dt;
    if(playing){
      pos=Math.min(last,pos+dt/(last<=6?.8:.46));
      if(pos>=last) playing=false;
    }
    draw();
    if(playing) request=requestAnimationFrame(loop);
  }
  function seek(p,play){
    cancelAnimationFrame(request);
    now=0; pos=Math.min(last,p); elapsed=pos*.46; playing=play && pos<last;
    draw();
    if(playing)request=requestAnimationFrame(loop)
  }
  function reset(){
    sim=Traffic.run(cfg);last=sim.frames.length-1;
    modes.forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.mode==='reserve')===cfg.reserve)));
    get('seek').max=last;
    for (const key of keys)get(key).value=cfg[key];
    get('leftOut').textContent=cfg.left;
    get('rightOut').textContent=cfg.right;
    const gap=Math.abs(cfg.delay);
    get('delayOut').textContent=gap?(cfg.delay>0?'Left':'Right')+' by '+gap+(gap===1?' tick':' ticks'):'Together';
    get('delay').setAttribute('aria-valuetext',get('delayOut').textContent);
    if(location.protocol.startsWith('http')){
      const url=new URL(location.href);
      url.search='';
      for(const key of keys) if(cfg[key]!==Traffic.defaults[key])url.searchParams.set(key,cfg[key]);
      if(cfg.reserve) url.searchParams.set('rule','reserve');
      history.replaceState(null,'',url);
    }
    seek(reduced.matches?last:0,!reduced.matches);
  }
  get('play').onclick=()=>seek(pos>=last?0:pos,!playing);
  get('step').onclick=()=>seek(Math.floor(pos)+1,false);
  get('seek').oninput=e=>seek(Number(e.target.value),false);
  for(const key of keys)get(key).oninput=e=>{cfg[key]=Number(e.target.value);reset()};
  modes.forEach(b=>b.onclick=()=>{cfg.reserve=b.dataset.mode==='reserve';reset()});
  for(const [id,overrides] of Object.entries({empty:{right:0},jam:{},late:{delay:5}})){
    get(id).onclick=()=>{Object.assign(cfg,Traffic.defaults,overrides);reset()};
  }
  if(get('share'))get('share').onclick=async()=>{
    const button=get('share');
    try {await navigator.clipboard.writeText(location.href);button.textContent='Link copied'}
    catch {button.textContent='Copy the URL from your address bar'}
    setTimeout(()=>button.textContent='Copy setup link',2400);
  };
  reduced.addEventListener('change',()=>{if(reduced.matches)seek(last,false)});
  reset();
})();
