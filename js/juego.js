// Lógica del juego: estado, simulación de saltos, combate con el jefe y dibujo en el canvas.
/* ===== Estado ===== */
const cv=document.getElementById('cv'),ctx=cv.getContext('2d'),$=id=>document.getElementById(id);
let S, anim=null, t0=performance.now();
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
function reset(){
  S={step:0,hearts:3,stars:0,tries:0,hero:{x:2,y:3},path:[],busy:false,phase:'jump',boss:0,bossHp:4,flash:0,slash:0,won:false,collected:[]};
  render();setupQuestion();
}
function setupQuestion(){
  $('hearts').textContent='♥'.repeat(S.hearts)+'♡'.repeat(3-S.hearts);
  $('stars').textContent=`★ ${S.stars}/5`;
  $('fb').textContent='';$('fb').className='fb';S.tries=0;
  if(S.phase==='jump'){
    const J=JUMPS[S.step];
    $('zone').textContent=J.zone;$('stepLbl').textContent=`Salto ${S.step+1} de ${JUMPS.length}`;$('q').textContent=J.q;
    $('math').innerHTML=`Origen (0, 0) = donde está Valentín.<br>Meta: <b>(${J.meta[0]}, ${J.meta[1]})</b><br>El salto sigue y = f(x) desde el origen.`;
    makeOpts(J.opts.map(o=>o[0]),i=>jump(i));
  } else if(S.phase==='boss'){
    const B=BOSS[S.boss];
    $('zone').textContent='Jefe · Derivadas';$('stepLbl').textContent=`Golpe ${S.boss+1} de ${BOSS.length}`;
    $('q').textContent=`El Jefe Polinomio es P(x) = ${B.p}. Cada derivada correcta lo debilita. ¿Cuál es P′(x)?`;
    $('math').innerHTML=`Vida del jefe: <b>P(x) = ${B.p}</b><br>Regla de la potencia: (xⁿ)′ = n·xⁿ⁻¹ · constante → 0`;
    makeOpts(B.opts.map(o=>o[0]),i=>attack(i));
  }
}
function makeOpts(labels,cb){
  $('opts').innerHTML=labels.map((l,i)=>`<button class="opt" data-i="${i}"><kbd>${i+1}</kbd><span>${l}</span></button>`).join('');
  $('opts').onclick=e=>{const b=e.target.closest('.opt');if(b&&!b.disabled&&!S.busy)cb(+b.dataset.i)};
}
function lock(on){document.querySelectorAll('.opt').forEach(b=>b.disabled=on)}
addEventListener('keydown',e=>{if(/^[1-4]$/.test(e.key)&&!S.busy&&$('intro').hidden&&$('endOv').hidden){const b=document.querySelector(`.opt[data-i="${+e.key-1}"]`);if(b&&!b.disabled)b.click()}});

/* ===== Saltos ===== */
function simulate(J,f){
  const pts=[],o=J.from,tgt=PLAT[J.plat],range=J.meta[0]+3;
  for(let u=0;u<=range;u+=.02){
    const x=o.x+u,y=o.y+f(u);pts.push({x,y});
    if(!isFinite(y))return{pts,end:'gap'};
    if(x>=tgt.x1&&x<=tgt.x2&&y>=tgt.top-.6&&y<=tgt.top+.15)return{pts:[...pts.slice(0,-1),{x,y:tgt.top}],end:'land',at:{x,y:tgt.top}};
    if(x>=tgt.x1&&x<=tgt.x2&&y<tgt.top-.6&&y>=(tgt.column?WATER:tgt.top-1))return{pts,end:'wall'};
    if(Math.hypot(x-BALL.x,y-BALL.y)<BALL.r)return{pts,end:'spikes'};
    if(x>=STAL.x1&&x<=STAL.x2&&y>=STAL.bottom)return{pts,end:'ceiling'};
    if(y>H+.3)return{pts,end:'top'};
    if(y<WATER)return{pts,end:'water'};
    for(const p of PLAT){if(p===tgt||(o.x>=p.x1-.01&&o.x<=p.x2+.01&&Math.abs(o.y-p.top)<.01))continue;const bottom=p.column?WATER:p.top-.8;if(x>=p.x1&&x<=p.x2&&y<=p.top-.12&&y>=bottom)return{pts,end:'wall'}}
  }
  return{pts,end:'short'};
}
function jump(i){
  const J=JUMPS[S.step],[label,f,right]=J.opts[i];
  S.busy=true;lock(true);S.tries++;
  const sim=simulate(J,f);
  play(sim.pts,()=>{
    const btn=document.querySelector(`.opt[data-i="${i}"]`);
    if(sim.end==='land'&&right){
      btn.classList.add('right');S.hero={x:J.from.x+J.meta[0],y:J.from.y+J.meta[1]};S.path=[];
      if(S.tries===1){S.stars++;S.collected.push(S.step)}
      $('fb').className='fb good';$('fb').innerHTML='¡Aterrizó! '+J.ok;
      setTimeout(()=>{S.busy=false;S.step++;if(S.step>=JUMPS.length){S.phase='boss';}setupQuestion();render()},reduce?300:1400);
    } else {
      btn.classList.add('wrong');S.hearts--;S.flash=1;
      const why={spikes:'¡Tocó la bola de pinchos!',ceiling:'¡Chocó con las estalactitas!',top:'Salió volando fuera de la cueva.',water:'¡Cayó al agua!',wall:'Chocó contra una pared de roca.',short:'No llegó a la plataforma.',gap:'La función no existe en ese tramo.',land:'Cayó en otra plataforma.'}[sim.end];
      $('fb').className='fb bad';$('fb').textContent=`${why} ${J.bad[i]||''}`;
      setTimeout(()=>{S.path=[];S.busy=false;render();
        if(S.hearts<=0)return gameOver();
        $('hearts').textContent='♥'.repeat(S.hearts)+'♡'.repeat(3-S.hearts);lock(false);btn.disabled=true},reduce?300:1100);
    }
  });
}
function play(pts,done){
  if(reduce){S.path=pts;S.anim=pts[pts.length-1];render();return done()}
  let k=0;const step=()=>{k=Math.min(pts.length,k+5);S.path=pts.slice(0,k);S.anim=pts[k-1];render();if(k<pts.length)anim=requestAnimationFrame(step);else{S.anim=null;done()}};
  anim=requestAnimationFrame(step);
}

/* ===== Jefe ===== */
function attack(i){
  const B=BOSS[S.boss],right=B.opts[i][1];S.busy=true;lock(true);
  const btn=document.querySelector(`.opt[data-i="${i}"]`);
  if(right){
    btn.classList.add('right');S.slash=1;$('fb').className='fb good';$('fb').textContent='¡Tajo! '+B.ok;
    S.bossHp--;S.boss++;
    setTimeout(()=>{S.busy=false;if(S.boss>=BOSS.length){S.phase='done';win()}else setupQuestion();render()},reduce?300:1300);
  } else {
    btn.classList.add('wrong');S.hearts--;S.flash=1;$('fb').className='fb bad';$('fb').textContent='El jefe contraataca. Revisa la regla de la potencia: baja el exponente y réstale 1.';
    setTimeout(()=>{S.busy=false;if(S.hearts<=0)return gameOver();$('hearts').textContent='♥'.repeat(S.hearts)+'♡'.repeat(3-S.hearts);lock(false);btn.disabled=true;render()},reduce?300:900);
  }
  fx();
}
function fx(){if(reduce){S.flash=0;S.slash=0;render();return}const f=()=>{S.flash=Math.max(0,S.flash-.05);S.slash=Math.max(0,S.slash-.04);render();if(S.flash>0||S.slash>0)requestAnimationFrame(f)};requestAnimationFrame(f)}
function win(){S.won=true;S.hero={x:21.2,y:7};render();$('endT').textContent='¡Princesa rescatada!';$('endP').textContent=`Valentín derrotó al Jefe Polinomio con ${S.hearts} ${S.hearts===1?'vida':'vidas'} y ${S.stars} de 5 estrellas (una por cada salto acertado al primer intento).`;$('endOv').hidden=false}
function gameOver(){$('endT').textContent='Valentín se quedó sin vidas';$('endP').textContent='Revisa la explicación de cada error y vuelve a intentarlo.';$('endOv').hidden=false}

/* ===== Dibujo ===== */
function size(){const w=cv.clientWidth||cv.parentElement.clientWidth,dpr=window.devicePixelRatio||1;cv.width=Math.round(w*dpr);cv.height=Math.round(w*9/16*dpr);ctx.setTransform(cv.width/W,0,0,-cv.height/H,0,cv.height);render()}
function P(x,y){return[x,y]}
function render(){
  if(!S)return;const tm=(performance.now()-t0)/1000;
  // fondo
  const g=ctx.createLinearGradient(0,H,0,0);g.addColorStop(0,'#0b1730');g.addColorStop(1,'#163a63');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  ctx.fillStyle='#0d2242';poly([[0,1],[2,5],[4,3.5],[7,7],[9,4],[12,6.5],[15,3.8],[18,6],[21,4],[24,5.5],[24,1]]);
  ctx.fillStyle='#0a1b36';poly([[0,1],[1.5,3],[3.5,2],[6,4.2],[8.5,2.4],[11,3.6],[14,2.2],[17,3.4],[20,2],[24,3],[24,1]]);
  // cristales
  for(const c of [[1.2,1.3,.5],[8.3,1.3,.7],[16.6,1.3,.6],[23,1.3,.5]]){ctx.fillStyle='rgba(127,231,255,.55)';poly([[c[0],c[1]],[c[0]+c[2]*.35,c[1]+c[2]*2.6],[c[0]+c[2]*.7,c[1]]]);ctx.fillStyle='rgba(127,231,255,.3)';poly([[c[0]+c[2]*.5,c[1]],[c[0]+c[2]*.9,c[1]+c[2]*1.6],[c[0]+c[2]*1.2,c[1]]])}
  // estalactitas
  ctx.fillStyle='#b89a6a';for(let x=STAL.x1;x<STAL.x2-.1;x+=.45){const d=(Math.sin(x*7)+1)*.5;poly([[x,H],[x+.22,STAL.bottom+d*1.2],[x+.45,H]])}
  ctx.fillStyle='#8c7550';ctx.fillRect(STAL.x1-.2,H-.5,STAL.x2-STAL.x1+.4,.5);
  // agua
  ctx.fillStyle='#1e6fa8';ctx.beginPath();ctx.moveTo(0,0);for(let x=0;x<=W;x+=.25)ctx.lineTo(x,WATER+.08*Math.sin(x*2+(reduce?0:tm*2)));ctx.lineTo(W,0);ctx.closePath();ctx.fill();
  // plataformas
  for(const p of PLAT){
    if(p.column){ctx.fillStyle='#5a4a3a';ctx.fillRect(p.x1,WATER,p.x2-p.x1,p.top-WATER);ctx.fillStyle='#5fbf6a';ctx.fillRect(p.x1-.05,p.top-.15,p.x2-p.x1+.1,.18);continue}
    ctx.fillStyle='#6b4f37';poly([[p.x1,p.top-.15],[p.x2,p.top-.15],[p.x2-.15,p.top-.65],[(p.x1+p.x2)/2,p.top-1],[p.x1+.15,p.top-.65]]);
    ctx.fillStyle='#5fbf6a';ctx.fillRect(p.x1,p.top-.18,p.x2-p.x1,.2);
  }
  // bola de pinchos
  ctx.save();ctx.translate(BALL.x,BALL.y);ctx.rotate(reduce?0:tm*.6);ctx.fillStyle='#3a3f4a';for(let k=0;k<14;k++){const a=k/14*Math.PI*2;poly([[Math.cos(a-.15)*.45,Math.sin(a-.15)*.45],[Math.cos(a)*BALL.r*1.05,Math.sin(a)*BALL.r*1.05],[Math.cos(a+.15)*.45,Math.sin(a+.15)*.45]])}ctx.beginPath();ctx.arc(0,0,.47,0,7);ctx.fillStyle='#262a33';ctx.fill();ctx.restore();
  ctx.strokeStyle='#555';ctx.lineWidth=.04;ctx.beginPath();ctx.moveTo(BALL.x,BALL.y+.7);ctx.lineTo(BALL.x,STAL.bottom+.3);ctx.stroke();
  // estrellas
  JUMPS.forEach((J,k)=>{const p=PLAT[J.plat];const sx=(p.x1+p.x2)/2,sy=p.top+1.1;if(S.collected.includes(k))return;if(k>=S.step||true){ctx.fillStyle=k<S.step?'rgba(255,209,102,.25)':'#ffd166';star(sx,sy+(reduce?0:Math.sin(tm*2+k)*.08),.28)}});
  // jefe
  if(S.phase!=='done'){const bx=21.2,by=7;const sc=.6+.4*(S.bossHp/4);ctx.fillStyle='#8b5cf6';ctx.beginPath();ctx.ellipse(bx,by+1.1*sc,1.2*sc,1.1*sc,0,0,7);ctx.fill();
    ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(bx-.4*sc,by+1.4*sc,.18*sc,0,7);ctx.arc(bx+.3*sc,by+1.45*sc,.18*sc,0,7);ctx.fill();ctx.fillStyle='#1a1030';ctx.beginPath();ctx.arc(bx-.38*sc,by+1.38*sc,.08*sc,0,7);ctx.arc(bx+.32*sc,by+1.43*sc,.08*sc,0,7);ctx.fill();
    ctx.fillStyle='#c4b5fd';poly([[bx-.7*sc,by+2*sc],[bx-.5*sc,by+2.6*sc],[bx-.3*sc,by+2.05*sc]]);poly([[bx+.3*sc,by+2.05*sc],[bx+.5*sc,by+2.6*sc],[bx+.7*sc,by+2*sc]]);
    if(S.phase==='boss'&&BOSS[S.boss]){txt('P(x) = '+BOSS[S.boss].p,20.4,by+3.2,.34,'#e9e3ff','center')}}
  // princesa (original): vestido turquesa y corona
  const px=23.0,py=7;ctx.fillStyle='#3ecfb0';poly([[px-.35,py],[px,py+1.1],[px+.35,py]]);ctx.fillStyle='#f2c7a5';ctx.beginPath();ctx.arc(px,py+1.3,.22,0,7);ctx.fill();ctx.fillStyle='#ffd166';poly([[px-.2,py+1.48],[px-.12,py+1.68],[px,py+1.52],[px+.12,py+1.68],[px+.2,py+1.48]]);
  if(S.phase!=='done'){ctx.strokeStyle='rgba(180,200,230,.6)';ctx.lineWidth=.05;for(let k=-2;k<=2;k++){ctx.beginPath();ctx.moveTo(px+k*.18,py);ctx.lineTo(px+k*.18,py+1.9);ctx.stroke()}ctx.beginPath();ctx.moveTo(px-.45,py+1.9);ctx.lineTo(px+.45,py+1.9);ctx.stroke()}
  // ejes locales
  if($('axesOn').checked&&S.phase==='jump'&&!S.busy){const J=JUMPS[S.step],o=J.from;ctx.setLineDash([.12,.12]);ctx.strokeStyle='rgba(255,255,255,.35)';ctx.lineWidth=.03;ctx.beginPath();ctx.moveTo(o.x-1,o.y);ctx.lineTo(o.x+J.meta[0]+2,o.y);ctx.moveTo(o.x,o.y-2);ctx.lineTo(o.x,Math.min(H,o.y+4));ctx.stroke();ctx.setLineDash([]);
    for(let k=1;k<=J.meta[0]+1;k++){ctx.beginPath();ctx.moveTo(o.x+k,o.y-.1);ctx.lineTo(o.x+k,o.y+.1);ctx.stroke();txt(String(k),o.x+k,o.y-.42,.26,'rgba(255,255,255,.6)','center')}
    const mx=o.x+J.meta[0],my=o.y+J.meta[1];ctx.strokeStyle='#ffd166';ctx.lineWidth=.05;ctx.beginPath();ctx.arc(mx,my,.25,0,7);ctx.stroke();txt(`meta (${J.meta[0]}, ${J.meta[1]})`,mx,my+.45,.28,'#ffd166','center')}
  // trayectoria
  if(S.path.length>1){ctx.strokeStyle='#ffd166';ctx.lineWidth=.07;ctx.beginPath();ctx.moveTo(S.path[0].x,S.path[0].y);for(const q of S.path)ctx.lineTo(q.x,q.y);ctx.stroke()}
  // Valentín (explorador original: bufanda dorada y casco azul)
  const h=S.anim||S.hero;hero(h.x,h.y);
  if(S.slash>0){ctx.strokeStyle=`rgba(127,231,255,${S.slash})`;ctx.lineWidth=.15;ctx.beginPath();ctx.arc(21.2,8.2,1.4,-.8,.9);ctx.stroke()}
  if(S.flash>0){ctx.fillStyle=`rgba(255,80,80,${S.flash*.35})`;ctx.fillRect(0,0,W,H)}
}
function hero(x,y){const s=.55;ctx.fillStyle='#24324d';ctx.fillRect(x-.18*s*2,y,.14,.35);ctx.fillRect(x+.06,y,.14,.35);
  ctx.fillStyle='#3a6ea5';ctx.fillRect(x-.25,y+.33,.5,.5);ctx.fillStyle='#ffd166';ctx.fillRect(x-.27,y+.75,.54,.12);ctx.fillRect(x-.38,y+.6,.14,.2);
  ctx.fillStyle='#f2c7a5';ctx.fillRect(x-.2,y+.87,.4,.34);ctx.fillStyle='#2b4f8a';ctx.fillRect(x-.24,y+1.15,.48,.16);ctx.fillStyle='#1a1a1a';ctx.fillRect(x+.04,y+.98,.07,.08);
  if(S.phase!=='jump'){ctx.fillStyle='#7fe7ff';ctx.fillRect(x+.28,y+.5,.08,.9);ctx.fillStyle='#ffd166';ctx.fillRect(x+.2,y+.5,.24,.07)}}
function poly(pts){ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();ctx.fill()}
function star(x,y,r){ctx.beginPath();for(let k=0;k<10;k++){const a=Math.PI/2+k*Math.PI/5,rr=k%2?r*.45:r;ctx.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}ctx.closePath();ctx.fill()}
function txt(s,x,y,size,color,align){ctx.save();ctx.translate(x,y);ctx.scale(1,-1);ctx.font=`600 ${size}px ${getComputedStyle(document.documentElement).getPropertyValue('--mono')}`;ctx.fillStyle=color;ctx.textAlign=align||'left';ctx.fillText(s,0,0);ctx.restore()}
function idle(){render();if(!reduce)requestAnimationFrame(idle)}

$('startBtn').onclick=()=>{$('intro').hidden=true;document.querySelector('.opt')?.focus()};
$('endBtn').onclick=()=>{$('endOv').hidden=true;reset()};
$('restartBtn').onclick=()=>{$('endOv').hidden=true;reset()};
$('axesOn').onchange=render;
addEventListener('resize',size);
reset();size();idle();
