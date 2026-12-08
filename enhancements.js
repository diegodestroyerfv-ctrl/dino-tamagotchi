/* DINO TAMAGOTCHI v7 — animación, ambiente y sonido */
(() => {
  'use strict';
  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => [...root.querySelectorAll(s)];
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sceneSelectors = ['.pet-scene','.feed-stage','.petting-stage','.training-arena','.runner-track'];
  const rand = (a,b) => Math.random()*(b-a)+a;

  function decorateScene(el) {
    if (!el || el.querySelector('.v7-particle-layer')) return;
    const layer = document.createElement('div');
    layer.className = 'v7-particle-layer';
    for (let i=0;i<13;i++) {
      const p = document.createElement('i');
      p.className = 'v7-particle';
      p.style.left = `${rand(4,96)}%`;
      p.style.setProperty('--dur', `${rand(5.5,10)}s`);
      p.style.setProperty('--delay', `${rand(-9,0)}s`);
      p.style.opacity = `${rand(.2,.65)}`;
      layer.appendChild(p);
    }
    el.prepend(layer);
  }
  sceneSelectors.forEach(s => $$(s).forEach(decorateScene));

  function animateSprites(root=document) {
    $$('.dino-sprite,.arcade-pet-sprite',root).forEach(img => {
      img.classList.add('v7-scene-dino');
      img.draggable = false;
      img.decoding = 'async';
      img.addEventListener('error', () => img.classList.add('sprite-error'), {once:true});
    });
  }
  animateSprites();

  // Small tactile pixel bursts, deliberately lightweight for Android.
  function burst(x,y,glyph='✦') {
    if (reduced) return;
    const node = document.createElement('span');
    node.className = 'v7-tap-burst';
    node.textContent = glyph;
    node.style.left = `${x}px`; node.style.top = `${y}px`;
    document.body.appendChild(node);
    setTimeout(()=>node.remove(),700);
  }
  document.addEventListener('pointerdown', e => {
    const target = e.target.closest('button,.dino-sprite,#petVisual,.pet-zone,.memory-cell');
    if (!target) return;
    const glyph = target.matches('.pet-zone,#petVisual,.dino-sprite') ? '♥' : '✦';
    burst(e.clientX,e.clientY,glyph);
  }, {passive:true});

  // WebAudio effects are created only after a user gesture and respect the game's sound toggle.
  let audio = null;
  function soundEnabled() {
    try {
      const save = JSON.parse(localStorage.getItem('dinoTamagotchiSave') || '{}');
      return save.sound !== false;
    } catch (_) { return true; }
  }
  function tone(freq=600,duration=.09,type='sine',volume=.045,slide=0) {
    if (!soundEnabled()) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      audio = audio || new Ctx();
      if (audio.state === 'suspended') audio.resume();
      const osc=audio.createOscillator(), gain=audio.createGain();
      osc.type=type; osc.frequency.setValueAtTime(freq,audio.currentTime);
      if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(60,freq+slide),audio.currentTime+duration);
      gain.gain.setValueAtTime(volume,audio.currentTime);
      gain.gain.exponentialRampToValueAtTime(.001,audio.currentTime+duration);
      osc.connect(gain); gain.connect(audio.destination);
      osc.start(); osc.stop(audio.currentTime+duration);
    } catch (_) {}
  }
  function jingle(kind) {
    const notes = kind==='evolve' ? [523,659,784,1046] :
                  kind==='eat' ? [392,494,587] :
                  kind==='pet' ? [660,784] :
                  kind==='win' ? [523,659,784] : [440,554];
    notes.forEach((n,i)=>setTimeout(()=>tone(n,.12,'triangle',.04),i*95));
  }
  document.addEventListener('click', e => {
    const t=e.target.closest('button');
    if (!t) return;
    if (t.matches('[data-eat],.food-card,.food-emoji')) jingle('eat');
    else if (t.matches('[data-part],#petVisual,.pet-zone')) jingle('pet');
    else if (t.matches('#startTraining,#memoryStart,#runnerStart,#newBlackjack')) tone(740,.11,'square',.025,180);
    else if (t.matches('.arcade-game-card')) tone(560,.08,'triangle',.035,130);
    else if (t.matches('#hitCard,#standCards,.memory-cell,.runner-lane')) tone(680,.06,'square',.025);
  }, true);

  // React to hatch/evolution changes by watching the saved stage without touching game internals.
  let previous = null;
  function readSave() {
    try { return JSON.parse(localStorage.getItem('dinoTamagotchiSave') || '{}'); }
    catch (_) { return {}; }
  }
  function checkEvolution() {
    const s=readSave();
    const current = `${!!s.hatched}:${s.species||''}:${s.stage||''}`;
    if (previous !== null && current !== previous && s.hatched) {
      const old = previous.split(':')[2];
      if (old && old !== s.stage) {
        const scene=$('#petScene') || $('.pet-scene');
        if (scene) {
          const flash=document.createElement('div');
          flash.className='v7-evolution-flash';
          flash.innerHTML='<span>✦ ¡EVOLUCIÓN! ✦</span>';
          scene.appendChild(flash);
          setTimeout(()=>flash.remove(),1450);
        }
        jingle('evolve');
        const img=$('#petVisual .dino-sprite');
        if (img) { img.classList.remove('v7-reaction'); void img.offsetWidth; img.classList.add('v7-reaction'); }
      } else if (!old && s.hatched) {
        jingle('win');
        const scene=$('#petScene');
        if (scene) {
          const flash=document.createElement('div');
          flash.className='v7-evolution-flash';
          flash.innerHTML='<span>🥚 ¡HA NACIDO!</span>';
          scene.appendChild(flash); setTimeout(()=>flash.remove(),1450);
        }
      }
    }
    previous=current;
  }
  checkEvolution();
  setInterval(checkEvolution,900);

  // Animate any sprite newly inserted by the original game's renderPet().
  const observer = new MutationObserver(records => {
    for (const rec of records) {
      if (rec.type==='childList') rec.addedNodes.forEach(n => {
        if (n.nodeType===1) {
          if (n.matches?.('.dino-sprite,.arcade-pet-sprite')) animateSprites(n.parentNode||document);
          animateSprites(n);
        }
      });
    }
  });
  ['#petVisual','#feedPet','#pettingVisual','#profileAvatar'].forEach(s => {
    const el=$(s); if (el) observer.observe(el,{childList:true,subtree:true});
  });

  // Give game scenes a gentle parallax response to touch without affecting hit targets.
  $$('.pet-scene,.feed-stage,.petting-stage').forEach(el => {
    el.addEventListener('pointermove', e => {
      if (e.pointerType==='mouse' || reduced) return;
      const r=el.getBoundingClientRect();
      const x=(e.clientX-r.left)/r.width-.5;
      const y=(e.clientY-r.top)/r.height-.5;
      const img=$('.dino-sprite',el);
      if (img) img.style.translate=`${x*5}px ${y*3}px`;
    },{passive:true});
    el.addEventListener('pointerleave',()=>{
      const img=$('.dino-sprite',el); if(img) img.style.translate='';
    });
  });

  // A small, unobtrusive live status mark for the pet scene.
  const petScene=$('#petScene');
  if (petScene && !$('.v7-live-mark',petScene)) {
    const mark=document.createElement('span');
    mark.className='v7-live-mark';
    mark.textContent='✦ COMPAÑERO VIVO';
    Object.assign(mark.style,{position:'absolute',right:'12px',bottom:'10px',zIndex:'3',fontSize:'8px',fontWeight:'1000',letterSpacing:'1px',color:'#d9f4ff',opacity:'.72',pointerEvents:'none'});
    petScene.appendChild(mark);
  }
})();
