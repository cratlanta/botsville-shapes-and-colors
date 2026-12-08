(function(){
'use strict';
var SHAPES=['circle','square','triangle','star','heart','diamond'];
var COLORS=['red','blue','yellow','green','purple','orange'];
var SHAPE_WORD={circle:'circle',square:'square',triangle:'triangle',star:'star',heart:'heart',diamond:'diamond'};
var COLOR_WORD={red:'red',blue:'blue',yellow:'yellow',green:'green',purple:'purple',orange:'orange'};
var ROUND=6;
var PRAISE=['Yes!','You found it!','Wonderful!','Great job!'];
var TRY=["Oops, not that one. Try again.","Almost! Look one more time."];
var $=function(id){return document.getElementById(id)};
var screens={start:$('start'),play:$('play'),done:$('done')};
var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
var st={mode:'easy',qs:[],i:0,q:null,locked:false,wrongs:0,prompt:'',hearClip:'',needIntro:false};

/* Audio: pre-recorded voice clips of Nana in audio/. Missing clips are skipped and Hear it stays hidden. Never uses browser speech. */
var audio=new Audio(); audio.preload='auto';
var queue=[], unlocked=false, playToken=0;
var PRESENT=null, presentWaiters=[];
function loadPresent(){
  fetch('audio/present.json').then(function(r){ return r.ok?r.json():[]; }).then(function(list){
    PRESENT={}; (Array.isArray(list)?list:[]).forEach(function(n){ PRESENT[n]=true; });
    presentWaiters.splice(0).forEach(function(fn){ fn(); });
  }).catch(function(){ PRESENT={}; presentWaiters.splice(0).forEach(function(fn){ fn(); }); });
}
function whenPresent(fn){ if(PRESENT) fn(); else presentWaiters.push(fn); }
function hasClip(name){ return !!(PRESENT && name && PRESENT[name]); }
function clipSrc(name){ return name.charAt(0)==='/'?name:('audio/'+name+'.mp3'); }
function unlock(){
  if(unlocked) return; unlocked=true;
  try{
    var first=null; if(PRESENT){ for(var k in PRESENT){ if(PRESENT[k]){ first=k; break; } } }
    if(!first) return;
    audio.src=clipSrc(first); audio.muted=true;
    var p=audio.play(); if(p&&p.then) p.then(function(){audio.pause();audio.muted=false;},function(){audio.muted=false;});
    else audio.muted=false;
  }catch(e){audio.muted=false;}
}
function say(items,done){
  whenPresent(function(){
    var list=(items||[]).filter(function(it){
      var n=typeof it==='string'?it:(it&&it.clip);
      if(!n) return false;
      if(n.charAt(0)==='/') return true;
      return hasClip(n);
    });
    playToken++; var tok=playToken; queue=list.slice();
    unlock();
    function step(){
      if(tok!==playToken) return;
      if(!queue.length){ if(done) done(); return; }
      var it=queue.shift(); if(typeof it==='string') it={clip:it};
      audio.onended=null; audio.onerror=null;
      try{ audio.pause(); }catch(e){}
      if(it.on) it.on();
      audio.muted=false; audio.src=clipSrc(it.clip);
      var next=function(){ audio.onended=null; audio.onerror=null; setTimeout(step,it.gap||150); };
      audio.onended=next; audio.onerror=next;
      var p=audio.play(); if(p&&p.catch) p.catch(function(){ if(tok===playToken) setTimeout(step,300); });
    }
    step();
  });
}
function hush(){ playToken++; queue=[]; try{audio.pause();}catch(e){} }
function setHear(clip){
  st.hearClip=clip||'';
  var btn=$('hear');
  whenPresent(function(){
    if(st.hearClip!==clip) return;
    var ok=hasClip(st.hearClip);
    btn.hidden=!ok; btn.disabled=!ok;
  });
}
loadPresent();

function cap(s){ return s?s.charAt(0).toUpperCase()+s.slice(1):s; }
function promptClip(q){
  if(q.kind==='both') return 'tap-'+q.ansColor+'-'+q.ansShape;
  if(q.kind==='shape') return 'tap-'+q.ansShape;
  return 'tap-'+q.ansColor;
}
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=a[i];a[i]=a[j];a[j]=t;}return a;}
function rnd(n){return Math.floor(Math.random()*n);}
function show(name){ for(var k in screens) screens[k].hidden=(k!==name); window.scrollTo(0,0); }
function el(tag,cls,text){ var e=document.createElement(tag); if(cls) e.className=cls; if(text!=null) e.textContent=text; return e; }
function shapeSvg(shape,color){
  var s=document.createElementNS('http://www.w3.org/2000/svg','svg');
  s.setAttribute('class','ob fill-'+color); s.setAttribute('aria-hidden','true'); s.setAttribute('focusable','false');
  var u=document.createElementNS('http://www.w3.org/2000/svg','use'); u.setAttribute('href','#o-'+shape); s.appendChild(u); return s;
}
function makeQuestions(mode){
  var qs=[], used=[];
  var kinds=mode==='easy'?['both','both','color','shape','both','color']:['both','shape','color','both','shape','both'];
  for(var i=0;i<ROUND;i++){
    var kind=kinds[i];
    var ansShape=SHAPES[rnd(SHAPES.length)];
    var ansColor=COLORS[rnd(COLORS.length)];
    var token=kind+'|'+ansShape+'|'+ansColor;
    var guard=0; while(used.indexOf(token)>=0&&guard++<20){ ansShape=SHAPES[rnd(SHAPES.length)]; ansColor=COLORS[rnd(COLORS.length)]; token=kind+'|'+ansShape+'|'+ansColor; }
    used.push(token);
    var how=mode==='easy'?3:4;
    var opts=[{shape:ansShape,color:ansColor,ok:true}];
    var guard2=0;
    while(opts.length<how&&guard2++<80){
      var sh=SHAPES[rnd(SHAPES.length)], co=COLORS[rnd(COLORS.length)];
      if(kind==='both'&&sh===ansShape&&co===ansColor) continue;
      if(kind==='shape'&&sh===ansShape) continue;
      if(kind==='color'&&co===ansColor) continue;
      var dup=opts.some(function(o){return o.shape===sh&&o.color===co;});
      if(dup) continue;
      opts.push({shape:sh,color:co,ok:false});
    }
    var prompt;
    if(kind==='both') prompt='Tap the '+COLOR_WORD[ansColor]+' '+SHAPE_WORD[ansShape]+'.';
    else if(kind==='shape') prompt='Tap the '+SHAPE_WORD[ansShape]+'.';
    else prompt='Tap the '+COLOR_WORD[ansColor]+' shape.';
    qs.push({kind:kind,ansShape:ansShape,ansColor:ansColor,opts:shuffle(opts),prompt:prompt});
  }
  return qs;
}
function start(mode){
  hush(); st.mode=mode; st.qs=makeQuestions(mode); st.i=0; st.needIntro=true;
  var dots=$('dots'); dots.innerHTML='';
  for(var i=0;i<ROUND;i++) dots.appendChild(document.createElement('li'));
  show('play'); loadQ();
}
function loadQ(){
  var q=st.qs[st.i]; st.q=q; st.locked=false; st.wrongs=0; st.prompt=q.prompt;
  $('count').textContent=(st.i+1)+' / '+ROUND;
  var lis=$('dots').children; for(var i=0;i<lis.length;i++) lis[i].className=i<st.i?'done':(i===st.i?'on':'');
  var ch=$('choices'); ch.innerHTML='';
  $('oops').textContent=''; $('after').hidden=true;
  $('promptText').textContent=q.prompt;
  $('play').setAttribute('data-answer', q.ansColor+'-'+q.ansShape);
  ch.setAttribute('aria-label','Pick the picture');
  q.opts.forEach(function(o){
    var b=el('button','choice scard'); b.type='button';
    if(o.ok) b.setAttribute('data-ok','1');
    b.setAttribute('aria-label',COLOR_WORD[o.color]+' '+SHAPE_WORD[o.shape]);
    b.appendChild(shapeSvg(o.shape,o.color));
    b.addEventListener('click',function(){ pick(b); });
    ch.appendChild(b);
  });
  var clip=promptClip(q);
  setHear(clip);
  var seq=st.needIntro?['intro',clip]:[clip];
  st.needIntro=false;
  say(seq);
}
function pick(b){
  if(st.locked||b.disabled) return;
  if(b.getAttribute('data-ok')!=='1'){
    st.wrongs++; b.classList.remove('nope'); void b.offsetWidth; b.classList.add('nope'); b.disabled=true;
    $('oops').textContent=TRY[(st.wrongs-1)%2];
    say(['try'+(st.wrongs===1?1:2)]);
    return;
  }
  st.locked=true;
  b.classList.add('right'); $('oops').textContent='';
  $('choices').querySelectorAll('.choice').forEach(function(c){ if(c!==b) c.disabled=true; });
  var pi=rnd(PRAISE.length);
  $('praise').textContent=PRAISE[pi]+' '+cap(st.q.prompt.replace(/^Tap the /,'').replace(/\.$/,''))+'!';
  $('dots').children[st.i].className='done';
  $('next').textContent=(st.i+1<ROUND?'Next':'See my prize')+' \u2794';
  $('after').hidden=false;
  say(['good'+(pi+1)]);
  setTimeout(function(){ try{$('next').focus({preventScroll:true});}catch(e){} },50);
}
function next(){
  if(!st.locked) return;
  st.i++; if(st.i<ROUND){ hush(); loadQ(); window.scrollTo(0,0); }
  else celebrate();
}
function celebrate(){
  show('done');
  say(['done']);
  var c=$('confetti'); c.innerHTML='';
  if(reduce) return;
  for(var k=0;k<40;k++){
    var b=document.createElement('i');
    b.className='p'+(k%10)+' c'+(k%6)+' d'+(k%8);
    c.appendChild(b);
  }
}
document.querySelectorAll('.mode').forEach(function(b){ b.addEventListener('click',function(){ start(b.getAttribute('data-mode')); }); });
$('hear').addEventListener('click',function(){ if(st.hearClip&&hasClip(st.hearClip)){ unlock(); say([st.hearClip]); } });
$('next').addEventListener('click',next);
$('home').addEventListener('click',function(){ hush(); show('start'); setHear(''); });
$('again').addEventListener('click',function(){ start(st.mode); });
$('switch').addEventListener('click',function(){ start(st.mode==='easy'?'big':'easy'); });
window.__shapesGame=st;
})();
