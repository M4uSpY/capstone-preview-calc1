// Lógica del juego: estado, preguntas, simulación de saltos y combate. El dibujo y la animación están en js/escena.js (Phaser).
/* ===== Estado ===== */
const $=id=>document.getElementById(id);
let S;
const render=()=>Vista.sync(S,$('axesOn').checked); // el dibujo y la animación están en js/escena.js (Phaser)
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
// Cada partida tiene un número; al reiniciar, lo pendiente de la partida anterior ya no actúa
let partida=0;
function luego(f,ms){const g=partida;return setTimeout(()=>{if(g===partida)f()},ms)}
function reset(){partida++;
  S={step:0,hearts:3,stars:0,tries:0,hero:{x:2,y:3},path:[],busy:false,phase:'jump',boss:0,bossHp:4,flash:0,slash:0,won:false,collected:[]};
  render();setupQuestion();
}
function setupQuestion(){
  $('hearts').textContent='♥'.repeat(S.hearts)+'♡'.repeat(3-S.hearts);
  $('stars').textContent=`★ ${S.stars}/5`;
  $('fb').textContent='';$('fb').className='fb';S.tries=0;$('pista').hidden=true;
  if(S.phase==='jump'){
    const J=JUMPS[S.step];
    $('zone').textContent=J.zone;$('stepLbl').textContent=`Salto ${S.step+1} de ${JUMPS.length}`;$('q').innerHTML=Mate.conMate(J.q);
    $('math').innerHTML=`Origen (0, 0) = donde está Wilhelm.<br>Meta: <b>(${J.meta[0]}, ${J.meta[1]})</b><br>El salto sigue y = f(x) desde el origen.`;
    makeOpts(J.opts.map(o=>o[0]),i=>jump(i));
  } else if(S.phase==='boss'){
    const B=BOSS[S.boss];
    $('zone').textContent='Jefe · Derivadas';$('stepLbl').textContent=`Golpe ${S.boss+1} de ${BOSS.length}`;
    $('q').innerHTML=Mate.conMate(`El jefe es $P(x) = ${B.p}$. Cada derivada correcta lo debilita. ¿Cuál es $P′(x)$?`);
    $('math').innerHTML=`Vida del jefe: <b>P(x) = ${B.p}</b><br>Regla de la potencia: (xⁿ)′ = n·xⁿ⁻¹ · constante → 0`;
    makeOpts(B.opts.map(o=>o[0]),i=>attack(i));
  }
}
// Solo se juega cuando no hay ningún aviso abierto (inicio o final)
const jugando=()=>$('intro').hidden&&$('endOv').hidden&&$('cuento').hidden;
function bloquear(){document.querySelector('.console').inert=!jugando()}
for(const id of['intro','endOv','cuento'])new MutationObserver(bloquear).observe($(id),{attributes:true,attributeFilter:['hidden']});
bloquear();
function makeOpts(labels,cb){
  const orden=mezclar(labels.length);
  $('opts').innerHTML=orden.map((i,n)=>`<button class="opt" data-i="${i}"><kbd>${n+1}</kbd><span>${Mate.mat(labels[i])}</span></button>`).join('');
  $('opts').onclick=e=>{const b=e.target.closest('.opt');if(b&&!b.disabled&&!S.busy&&jugando())cb(+b.dataset.i)};
}
function lock(on){document.querySelectorAll('.opt').forEach(b=>b.disabled=on)}
addEventListener('keydown',e=>{if(/^[1-4]$/.test(e.key)&&!S.busy&&jugando()){const b=$('opts').children[+e.key-1];if(b&&!b.disabled)b.click()}});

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
  Vista.saltar(sim.pts,sim.end==='land'&&right?'land':sim.end==='land'?'wall':sim.end,((g)=>()=>{if(g!==partida)return;
    const btn=document.querySelector(`.opt[data-i="${i}"]`);
    if(sim.end==='land'&&right){
      btn.classList.add('right');S.hero={x:J.from.x+J.meta[0],y:J.from.y+J.meta[1]};S.path=[];
      if(S.tries===1){S.stars++;Vista.estrella(S.step);S.collected.push(S.step)}
      $('fb').className='fb good';$('fb').innerHTML='¡Aterrizó! '+J.ok;
      luego(()=>{S.busy=false;S.step++;if(S.step>=JUMPS.length){S.phase='boss';contar('antesJefe')}setupQuestion();render()},reduce?300:1400);
    } else {
      btn.classList.add('wrong');S.hearts--;Vista.dano(S);
      const why={spikes:'¡Tocó la bola de pinchos!',ceiling:'¡Chocó con las estalactitas!',top:'Salió volando fuera de la cueva.',water:'¡Cayó al agua!',wall:'Chocó contra una pared de roca.',short:'No llegó a la plataforma.',gap:'La función no existe en ese tramo.',land:'Cayó en otra plataforma.'}[sim.end];
      $('fb').className='fb bad';$('fb').textContent=`${why} ${J.bad[i]||''}`;
      luego(()=>{S.path=[];S.busy=false;render();
        if(S.hearts<=0)return gameOver();
        $('hearts').textContent='♥'.repeat(S.hearts)+'♡'.repeat(3-S.hearts);lock(false);btn.disabled=true},reduce?300:1100);
    }
  })(partida));
}

/* ===== Jefe ===== */
function attack(i){
  const B=BOSS[S.boss],right=B.opts[i][1];S.busy=true;lock(true);
  const btn=document.querySelector(`.opt[data-i="${i}"]`);
  if(right){
    btn.classList.add('right');$('fb').className='fb good';$('fb').textContent='¡Tajo! '+B.ok;
    S.bossHp--;S.boss++;
    Vista.atacar(true,S,((g)=>()=>g===partida&&luego(()=>{S.busy=false;if(S.boss>=BOSS.length){S.phase='done';win()}else{setupQuestion();render()}},reduce?200:500))(partida));
  } else {
    btn.classList.add('wrong');S.hearts--;Vista.atacar(false,S);$('fb').className='fb bad';$('fb').textContent='El jefe contraataca. Revisa la regla de la potencia: baja el exponente y réstale 1.';
    luego(()=>{S.busy=false;if(S.hearts<=0)return gameOver();$('hearts').textContent='♥'.repeat(S.hearts)+'♡'.repeat(3-S.hearts);lock(false);btn.disabled=true},reduce?300:900);
  }
}
function win(){S.won=true;S.hero={x:22.1,y:7};Vista.victoria(S);$('endT').textContent='¡Princesa rescatada!';luego(()=>contar('final',()=>{$('endOv').hidden=false}),reduce?300:2600);$('endP').textContent=`Wilhelm derrotó al Jefe Polinomio con ${S.hearts} ${S.hearts===1?'vida':'vidas'} y ${S.stars} de 5 estrellas (una por cada salto acertado al primer intento).`}
function gameOver(){$('endT').textContent='Wilhelm se quedó sin vidas';$('endP').textContent='Revisa la explicación de cada error y vuelve a intentarlo.';$('endOv').hidden=false}

$('startBtn').onclick=()=>{$('intro').hidden=true;bloquear();document.querySelector('.opt')?.focus()};
$('endBtn').onclick=()=>{$('endOv').hidden=true;bloquear();reset()};
$('restartBtn').onclick=()=>{$('endOv').hidden=true;bloquear();reset()};
$('axesOn').onchange=render;
$('pistaBtn').onclick=()=>{const t=S.phase==='jump'?PISTAS_SALTO[S.step]:PISTAS_JEFE[S.boss];if(t){$('pista').innerHTML='Pista: '+Mate.conMate(t);$('pista').hidden=false}};
if(window.ARTE&&ARTE.portada){$('cover').src=ARTE.portada;$('cover').hidden=false}
Vista.alListo(reset);

/* ===== Historia (js/historia1.js): dibujo, texto letra a letra, Continuar y Saltar ===== */
let cuento=null,reloj=null;
function contar(parte,fin){cuento={lista:HISTORIA1[parte],n:0,fin};$('cuento').hidden=false;pantalla()}
function pantalla(){
  const p=cuento.lista[cuento.n],e=$('cuentoEscena');$('cuentoImg').src=`assets/${p.img}.png`;$('cuentoBestia').hidden=!p.bestia;
  // Reinicia las animaciones de la escena (acercamiento lento, aparición y efecto)
  e.dataset.fx=p.fx||'';e.dataset.lado=cuento.n%2;e.classList.remove('nueva');void e.offsetWidth;e.classList.add('nueva');
  $('cuentoVoz').textContent=p.txt;clearInterval(reloj);
  if(reduce){$('cuentoTxt').textContent=p.txt;}else{let k=0;$('cuentoTxt').textContent='';reloj=setInterval(()=>{$('cuentoTxt').textContent=p.txt.slice(0,++k);if(k>=p.txt.length)clearInterval(reloj)},28)}
  $('cuentoSeguir').focus({preventScroll:true});
}
function cerrarCuento(){if(!cuento)return;clearInterval(reloj);const f=cuento.fin;cuento=null;$('cuento').hidden=true;bloquear();if(f)f();else document.querySelector('#opts .opt')?.focus({preventScroll:true})}
$('cuentoSeguir').onclick=()=>{if(!cuento)return;const t=$('cuentoVoz').textContent;if($('cuentoTxt').textContent!==t){clearInterval(reloj);$('cuentoTxt').textContent=t;return}if(++cuento.n<cuento.lista.length)pantalla();else cerrarCuento()};
$('cuentoSaltar').onclick=cerrarCuento;
contar('inicio',()=>{$('intro').hidden=false;$('startBtn').focus({preventScroll:true})});
