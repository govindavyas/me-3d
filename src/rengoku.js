import * as THREE from 'three';
import { createBust } from './rengoku-model.js';

const { damp, clamp, smoothstep } = THREE.MathUtils;
const { sin, PI } = Math;

// Positive Y points down in model space. Preserve the angle to the pointer
// while limiting the turn, even near the edges of a wide desktop.
export function aimAt(x,y,rect) {
  const dx=x-rect.left-rect.width*.5;
  const dy=y-rect.top-rect.height*.47;
  const scale=Math.hypot(rect.width*.68,dx,dy);
  return [dx/scale,dy/scale];
}

const looks = [[0,0],[-.84,-.23],[-.32,.23],[.67,-.12],[0,0],[-.64,-.55],[.38,.21]];
const idle = () => ({ energy:0, draw() {}, feel() {}, smile() {} });

export function createRengoku(canvas, still) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({canvas, alpha:true, antialias:true});
  } catch {
    canvas.hidden = true;
    return idle();
  }
  renderer.setSize(408,480,false);
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-170,170,200,-200,1,850);
  camera.position.z = 500;
  const model=createBust();
  scene.add(model.bust);
  model.bust.scale.y = -1;
  model.bust.position.y = 195;
  const render = () => renderer.render(scene,camera);
  render();
  if (still) {
    let reset;
    return { ...idle(), smile() {
      clearTimeout(reset);
      model.express(1,0);
      render();
      reset=setTimeout(()=>{ model.express(0,0); render(); },1800);
    }};
  }

  const motion=createMotion(model,render);
  let mouse=null, dirty=false;
  function updateTarget() {
    if (!mouse || !dirty) return;
    dirty=false;
    motion.lookAt(...aimAt(mouse.x,mouse.y,canvas.getBoundingClientRect()));
  }
  const moved=()=>{dirty=true;};
  const leave=()=>{mouse=null; motion.release();};
  addEventListener('pointermove', e => {
    if(e.pointerType==='touch') return;
    mouse={x:e.clientX,y:e.clientY};
    moved();
  },{passive:true,capture:true});
  document.documentElement.addEventListener('pointerleave',leave);
  addEventListener('blur',leave);
  addEventListener('resize',moved);
  // Opening and closing the panel changes the position of the face.
  new ResizeObserver(moved).observe(canvas);
  return {
    set energy(value) { motion.energy=value; },
    get energy() { return motion.energy; },
    feel:motion.feel,
    smile:motion.smile,
    draw(now) { updateTarget(); motion.draw(now); },
  };
}

export function createMotion({bust,neck,blink,gaze,express},render) {
  let time=0, previous=0, nextLook=1.3, look=0, nextBlink=2.1;
  let reply=-10, mood='', clicked=-10, smile=0, touched=-10;
  let pointerX=0, pointerY=0;
  return {
    energy:0,
    lookAt(x,y) { pointerX=x; pointerY=y; touched=time; },
    release() { touched=-10; },
    smile() { clicked=time; },
    feel(expression) {
      mood=expression;
      reply=time;
    },
    draw(now) {
      const dt=clamp(now-previous,0,.08);
      previous=now;
      time+=dt;
      if (time>nextLook) {
        look=(look+1)%looks.length;
        nextLook=time+1.6+Math.random()*1.65;
      }
      if (time>nextBlink+.18) nextBlink=time+2.3+Math.random()*3.6;
      const age=time-reply;
      const reaction=smoothstep(age,0,.14)*(1-smoothstep(age,.55,1.35));
      let [x,y]=looks[look];
      if (time-touched<4) { x=pointerX; y=pointerY; }
      else if (age<1.5 || this.energy) { x=0; y=.04; }

      // Eyes move first, followed by a slower neck turn.
      const close=clamp((time-nextBlink)/.18,0,1);
      blink.value=sin(PI*close)**2;
      gaze.x=damp(gaze.x,x*6.7,28,dt);
      gaze.y=damp(gaze.y,y*4.4,28,dt);
      const breath=sin(time*2.05);
      bust.position.y=195+breath*1.65;
      // Open into the laugh, soften briefly, then settle back to the
      // closed smile. Keep the pointer in control of the head and eyes.
      const t=time-clicked;
      const laugh=(1-smoothstep(t,1.16,1.85))*(1-.26*sin(PI*clamp((t-.46)/.48,0,1))**2);
      const target=Math.max(laugh,mood==='happy' ? .74*reaction : 0);
      smile=damp(smile,target,target>smile?16:9,dt);
      const nod=sin(PI*clamp(age/.62,0,1))*(mood==='wide'?-.09:.094);
      neck.rotation.y=damp(neck.rotation.y,.38*x+.018*sin(1.4*time),7,dt);
      const lift=time-touched<4 ? 0 : .048*smile;
      neck.rotation.x=damp(neck.rotation.x,-y*.21-nod+.014*breath+lift,7,dt);
      neck.rotation.z=damp(neck.rotation.z,.047*x+.018*sin(time*1.1)+.045*reaction,4.5,dt);

      const talking=this.energy>0 && this.energy<1;
      express(smile,talking ? Math.abs(sin(time*13))*(.7+.3*Math.cos(9*time)) : 0);
      render();
    },
  };
}
