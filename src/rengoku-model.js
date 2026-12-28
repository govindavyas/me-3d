import * as THREE from 'three';

// Model space uses y down, +z towards the viewer. Contours are specified in
// the same units as the reference, with x=0 running down the bridge of the nose.
const { sin, cos, PI, abs, sqrt, max, min, exp } = Math;
const ink = 0x291923, sienna = 0x713325, gold = 0xffcf52, peach = 0xffdfbf;
const sides = [-1, 1];
const mix = THREE.MathUtils.lerp;
const colors = new Map();
function color(hex) {
  if (!colors.has(hex)) colors.set(hex, new THREE.Color(hex).toArray());
  return colors.get(hex);
}

// Batch the fixed parts of each joint into a single vertex-coloured mesh.
// Each parametric patch can have its own hard edges and painted shadow bands.
class Surface {
  positions = [];
  colors = [];
  indices = [];
  grid(cols, rows, point, shade) {
    const base = this.positions.length / 3;
    for (let j=0; j<=rows; j++) for (let i=0; i<=cols; i++) {
      const u=i/cols, v=j/rows, p=point(u,v);
      this.positions.push(...p);
      this.colors.push(...color(typeof shade === 'function' ? shade(u,v,p) : shade));
      if (i && j) {
        const k = base + j*(cols+1) + i;
        this.indices.push(k-cols-2,k-cols-1,k, k-cols-2,k,k-1);
      }
    }
  }
  oval(x,y,z,rx,ry,rz,shade) {
    this.grid(24,14,(u,v) => {
      const t=u*2*PI, a=PI*(v-.5);
      return [x+rx*sin(t)*cos(a), y+ry*sin(a), z+rz*cos(t)*cos(a)];
    },shade);
  }
  // A curved ink or piping stripe with a variable width.
  strip(edgeA,edgeB,shade,n=24) {
    this.grid(n,1,(u,v) => v ? edgeB(u) : edgeA(u),shade);
  }
  build() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(this.positions,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(this.colors,3));
    g.setIndex(this.indices);
    return new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide}));
  }
}

// Piecewise cross sections: y, half width, depth at the front, back.
function section(rows,y) {
  let i=1;
  while(i<rows.length-1 && y>rows[i][0]) i++;
  const a=rows[i-1], b=rows[i], t=THREE.MathUtils.clamp((y-a[0])/(b[0]-a[0]),0,1);
  return [mix(a[1],b[1],t),mix(a[2],b[2],t),mix(a[3],b[3],t)];
}
const skull = [
  [52,1,0,-2],[65,49,46,-54],[88,76,70,-79],[122,89,82,-89],
  [156,91,86,-90],[181,88,83,-83],[206,84,82,-64],[226,76,80,-40],
  [240,66,77,-14],[254,49,75,10],[269,27,73,32],[283,6,69,56],[284,0,64,64],
];
function features(x,y) {
  const bump=(cx,cy,w,h) => exp(-(((abs(x)-cx)/w)**2 + ((y-cy)/h)**2));
  return 10*bump(0,213,9,24) + 12*bump(0,230,8,8) + 3*bump(0,248,19,10)
    + 3*bump(45,211,24,15) - 3*bump(43,185,25,17);
}
function faceZ(x,y) {
  const [w,f,b]=section(skull,y);
  return (f+b)/2+(f-b)/2*sqrt(max(0,1-abs(x/(w||1))**2.55))+features(x,y);
}

function face(m) {
  // The front and back meet at the jawline. A narrow darker band outlines
  // the silhouette, including the chin when the head tips upwards.
  m.grid(138,112,(u,v) => {
    const y=mix(52,284,v), [w,f,b]=section(skull,y);
    const a=(u-.5)*2*PI, x=sin(a)*w;
    return [x,y,cos(a)>=0 ? faceZ(x,y) : (f+b+(f-b)*cos(a))/2];
  }, (u,v,[x,y]) => {
    const edge=abs(u-.5);
    if(edge>.236 || y>281) return ink;
    if(edge>.214 || y<100) return 0xbd7252;
    if(edge>.182 || y<89+abs(x)*.15 || (y>270 && x>13)) return 0xedac81;
    return x>49 ? 0xffd1a6 : peach;
  });
  for (const s of sides) {
    m.oval(87*s,178,0,18,30,12,ink);
    m.oval(87*s,177,2,16,28,12,0xf9c08e);
    m.oval(91*s,177,10,9,20,5,0xb76b4b);
    m.oval(90*s,182,13,6,13,4,0xffd2ac);

    // Arched, forked flame brows and the thin crease just above the eyelid.
    const brow=(x,y)=>[s*x,y,faceZ(s*x,y)+3.6];
    m.strip(u=>brow(10+67*u,176-43*u-13*sin(PI*u)**.89),
      u=>brow(10+67*u,176-43*u+3*sin(PI*u)+1.8*sin(PI*2*u)),ink);
    m.strip(u=>brow(35+21*u,146-34*u**1.4),u=>brow(51+5*u,144-32*u),ink);
    m.strip(u=>brow(41+36*u,149-16*u),u=>brow(41+36*u,139+4*u-10*u**3),ink);
    const jaw=(u,d)=>{
      const y=209+74*u, [w,f,b]=section(skull,y);
      return [s*(w+d),y,(f+b)*.5+3];
    };
    m.strip(u=>jaw(u,1),u=>jaw(u,-1),ink);
    const crease=(u,d) => {
      const x=s*(11+57*u), y=191-32*u-15*sin(PI*u)+d;
      return [x,y,faceZ(x,y)+1.7];
    };
    m.strip(u=>crease(u,0),u=>crease(u,-2*sin(PI*u)),0x874536);
    m.strip(u=>crease(u,3),u=>crease(u,4.5-.9*u),0xd08662);
  }
  const detail=(x,y)=>[x,y,faceZ(x,y)+1.6];
  // The nose shadow follows the bridge and ends at the tip.
  m.grid(18,7,(u,v)=>{
    const x=v*14*sin(PI*u)**.8;
    const y=198+42*u+v*8*sin(PI*u);
    return [x,y,faceZ(x,y)+.85];
  },0xd79d7e);
  m.strip(u=>detail(2-11*u,240-9*u),u=>detail(2-11*u,240-9*u+2*sin(PI*u)),0xbe795d);
  m.strip(u=>detail(11*u-10,231+6*u),u=>detail(11*u-10,231+6*u+2.4*sin(PI*u)),sienna);
  m.strip(u=>detail(4+5*u,232-u),u=>detail(4+5*u,232-u-1.3*sin(PI*u)),sienna);
}

// The lids change the aperture itself. Both irises share a gaze target in
// head space, so highlights and irises disappear behind the eyelids on a blink.
function eye(s, uniforms) {
  const g=new THREE.PlaneGeometry(1,1,40,10);
  const pos=g.attributes.position, uv=g.attributes.uv;
  const closed=[];
  for(let i=0;i<pos.count;i++) {
    const u=uv.getX(i), v=uv.getY(i), x=s*(16+56*u);
    const a=197-29*u, bulge=sin(PI*u)**.74;
    const top=a-20.4*bulge-1.2*sin(2*PI*u), bottom=a+17.2*bulge-4.3*sin(2*PI*u);
    const y=mix(top,bottom,v), shut=a+8*bulge;
    pos.setXYZ(i,x,y,faceZ(x,y)+3+bulge*3);
    closed.push(x,shut+(v-.5)*3.5*bulge,faceZ(x,shut)+3+bulge*3);
  }
  g.setAttribute('shut',new THREE.Float32BufferAttribute(closed,3));
  const material = new THREE.ShaderMaterial({
    side:THREE.DoubleSide,uniforms,
    vertexShader:`
      attribute vec3 shut;
      uniform float blink, warmth;
      varying vec2 local, st;
      void main(){
        vec3 p = mix(position,shut,blink);
        p.y -= warmth*(1.-blink)*3.8*uv.y*sin(3.14159*uv.x);
        local = p.xy;
        st = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p,1.);
      }`,
    fragmentShader:`
      uniform vec2 gaze;
      uniform float blink;
      varying vec2 local, st;
      void main(){
        vec2 p = local - vec2(sign(local.x)*40.4,184.) - gaze;
        float r = length(p);
        vec3 line=vec3(.145,.10,.145);
        float lid=.143+.041*st.x+.87*blink;
        vec3 c=mix(vec3(.995,.99,1.),vec3(.73,.68,.72),1.-smoothstep(lid+.10,lid+.18,st.y));
        vec3 iris=mix(vec3(.70,.33,.15),vec3(1.,.89,.41),smoothstep(-9.,10.,p.y));
        iris=mix(iris,vec3(.70,.105,.07),1.-smoothstep(6.6,7.25,r));
        iris=mix(iris,vec3(1.,.96,.89),1.-smoothstep(2.55,3.12,r));
        c=mix(c,line,1.-smoothstep(11.55,12.25,r));
        c=mix(c,iris,1.-smoothstep(10.35,11.,r));
        if(st.y<lid || st.y>.954 || st.x<.025 || st.x>.967) c=line;
        gl_FragColor=vec4(c,1.);
      }`,
  });
  return new THREE.Mesh(g,material);
}

// Each lock sweeps a closed, ridged cross-section along a cubic spine.
// The red and gold streaks follow the surface all the way around the tips.
function lock(m,s,points,width,flame=.55,shade=false) {
  const spine = new THREE.CubicBezierCurve3(...points.map(([x,y,z])=>new THREE.Vector3(x*s,y,z)));
  const segments=24, cols=20;
  const rings=[];
  for(let i=0;i<=segments;i++) {
    const t=i/segments, p=spine.getPoint(t), dir=spine.getTangent(t);
    const r=width*(.09+.91*sin(PI*t)**.86)*(1-t**4);
    const normal=new THREE.Vector2(-dir.y,dir.x).normalize().multiplyScalar(r*s);
    rings.push({p,normal,r});
  }
  const at=(j,k,d)=>{
    const {p,normal,r}=rings[j];
    return [p.x+normal.x*k,p.y+normal.y*k,p.z+r*.56*d];
  };
  // Follow the ridge with a sharp, forked colour boundary. Use two
  // adjacent patches so each tip keeps its inked edges from every angle.
  const cut = u => min(1,flame + .13*sin(u*10*PI+1.3) + .085*cos(u*22*PI));
  const along = (u,t) => {
    const a=(u-.5)*PI*2, row=t*segments;
    const lo=Math.floor(row), hi=min(lo+1,segments);
    const k=sin(a), d=cos(a);
    const p=at(lo,k,d), q=at(hi,k,d);
    return [mix(p[0],q[0],row-lo),mix(p[1],q[1],row-lo),mix(p[2],q[2],row-lo)];
  };
  m.grid(cols,flame<1 ? 16 : segments,(u,v)=>along(u,v*cut(u)),(u,v)=>{
    const k=abs(u-.5);
    if(k>.23) return 0x64271b;
    if(k>.18 || v<.07) return shade ? 0x99391c : 0xb76730;
    if(k>.13 || shade) return u<.5 ? 0xd9863e : 0xeaa448;
    return u<.5 ? 0xffd258 : 0xffdf6c;
  });
  if (flame<=1.2) {
    m.grid(cols,9,(u,v)=>along(u,mix(cut(u),1,v)),u=>{
      if(abs(u-.5)>.22) return 0x531418;
      return u<.39 ? 0x9c1418 : 0xcf2419;
    });
  }
  for(const side of sides) {
    const edge=(u,d)=>at(Math.round(u*segments),side*d,.23);
    m.strip(u=>edge(u,1.018),u=>edge(u,.947),0x64251d,segments);
  }
}

function hair(m) {
  m.oval(0,137,-38,109,121,85,0xa55225);
  lock(m,1,[[1,71,13],[-21,47,16],[5,34,11],[-17,1,4]],29,1.4);
  lock(m,1,[[0,66,22],[6,27,23],[15,38,32],[34,5,22]],17,1.4);
  lock(m,1,[[-1,92,55],[-18,56,54],[-5,53,49],[-28,14,36]],26,1.4);
  // Underlayers spread down the nape, behind the shoulders.
  for(const s of sides) {
    const tuft=(a,b,c,d,w,t,h)=>lock(m,s,[a,b,c,d],w,t,h);
    for(let i=0;i<4;i++) {
      const x=42+18*i;
      tuft([x,143,-54],[x+8,209,-72],[x+52,259,-60],
        [x+22,350-16*i,-38],42,.70,true);
    }
    tuft([74,111,-47],[125,99,-15],[121,158,-24],[156,168,-17],34,.95);
    tuft([88,128,-39],[132,181,-5],[106,184,7],[161,215,5],25,.86);
    tuft([74,171,-14],[91,250,-15],[174,209,4],[148,286,1],32,.57);
    tuft([67,182,-17],[107,249,-22],[144,247,14],[130,324,39],31,.68);
    tuft([74,209,6],[48,258,23],[129,283,71],[76,350,88],29,.68);
    tuft([72,199,11],[106,238,41],[79,285,72],[122,327,73],21,.65);
    // Crown: staggered layers of swept, tapering spikes.
    tuft([7,91,-19],[18,37,-30],[80,57,-63],[97,9,-71],41,.84,true);
    tuft([26,73,-32],[47,44,-15],[101,86,-31],[127,22,-54],37,.56);
    tuft([47,114,-8],[99,81,-11],[115,125,-29],[158,68,-24],39,.55);
    tuft([71,121,10],[108,141,14],[127,107,8],[156,106,9],30,.89);
    tuft([78,126,7],[111,123,19],[112,162,14],[144,142,0],21,.92);
    tuft([74,111,14],[110,125,35],[101,177,31],[127,194,35],23,.99);
    tuft([1,78,23],[9,29,7],[49,43,-21],[68,6,-25],35,1.4);
    tuft([1,95,54],[25,29,36],[70,57,8],[94,14,4],32,.86);
    tuft([33,91,48],[58,49,44],[105,87,27],[114,11,22],28,.51);
    tuft([50,101,41],[81,70,41],[129,111,24],[149,39,17],25,.5);
    tuft([76,102,44],[117,113,42],[137,123,28],[158,80,32],20,.52);
    tuft([73,107,42],[96,122,38],[118,109,38],[134,134,33],16,.99);
    // Face framing locks break up the silhouette with separate hooks.
    tuft([85,109,41],[82,165,61],[75,204,63],[50,205,79],11,1.4);
    tuft([85,129,46],[70,194,67],[78,202,60],[110,216,61],12,1.4);
    tuft([89,156,36],[84,231,61],[146,203,56],[147,244,43],19,.63);
    tuft([84,174,47],[69,230,54],[124,244,69],[116,290,67],20,.56);
    tuft([85,175,43],[66,226,61],[95,226,71],[64,267,86],15,.68);
    tuft([78,195,58],[66,236,70],[110,246,71],[82,296,84],18,.55);
    tuft([84,212,58],[96,240,75],[88,260,75],[106,278,78],11,.47);

    // The hairline fans away from a narrow central point. The two sides
    // split at different heights, like the swept fringe in the reference.
    tuft([5,103,78],[39,59,78],[86,105,54],[115,62,51],22,.91);
    tuft([1,104,77],[24,58,88],[69,75,70],[85,35,49],20,1.4);
    tuft([0,104,85],[2,58,98],[42,73,78],[41+s*4,19+s*8,74],16,1.4);
    tuft([1,103,84],[33,75,87],[76,88,62],[94,126,51],13,1.4);
    tuft([1,104,86],[21,90,93],[45,77,84],[66,96,69],6,1.4);
    tuft([8,91,86],[33,60,93],[50,80,78],[76,53,73],8,1.4);
  }
}

function uniform(m) {
  function coat(rows,shade) {
    for(let i=1;i<rows.length;i++) {
      const [y,w,f,b]=rows[i-1], [y1,w1,f1,b1]=rows[i];
      m.grid(56,1,(u,v)=>{
        const a=u*PI*2, z=mix(b,b1,v);
        return [mix(w,w1,v)*sin(a),mix(y,y1,v),mix(z,mix(f,f1,v),.5+.5*cos(a))];
      },shade);
    }
  }
  coat([[199,43,32,-46],[278,48,40,-44],[317,60,48,-53]],0xb16a53);
  coat([[275,60,56,-58],[306,65,64,-62],[329,114,71,-70],[409,139,82,-77]],
    (u,v,p)=>p[0]>38?0x24161b:0x422528);
  coat([[267,60,54,-61],[270,62,57,-62],[277,63,59,-62]],0xc4b7b9);
  coat([[278,62,56,-62],[300,63,59,-62],[313,65,64,-63]],0x25151b);
  for(const s of sides) {
    const trim=(u,d)=>[s*d,275+38*u,61+5*u];
    m.strip(u=>trim(u,1),u=>trim(u,5),0xc4b7b9);
    // A high collar and two broad, folded panels of the white haori.
    const cape=(u,v)=>{
      const x=60+u*(101+35*v)+43*v*v;
      return [s*x,267+34*u+v*(147-34*u),36+56*v+21*sin(u*PI)+14*sin(u*PI*4)*v];
    };
    m.grid(26,10,cape,(u,v)=>u<.028 || u>.98 ? ink :
      u<.12 || u>.8 || (u>.39 && u<.46 && v>.58) ? 0xcac1c8 : 0xfff9ef);
    m.strip(u=>cape(0,u),u=>cape(.018,u),ink);
    m.strip(u=>[s*(12+56*u),388-65*u,84-25*u],u=>[s*(12+63*u),388-65*u,84-25*u],0x20141b);
  }
  for(const y of [338,389]) {
    const z=y===338 ? 74 : 82;
    m.oval(0,y,z,13,13,6,ink);
    m.oval(0,y,z+3,11.5,11.5,6,(u,v)=>v<.48?0xffb520:0xb05309);
    m.oval(-3,y-4,z+8,5,3,2,0xffe57a);
    m.oval(1,y+1,z+8,4,4,2,0xd48012);
  }
  // The wrapped hilt sits in front of the left shoulder.
  const grip=(u,t,r=14)=>{
    const a=u*PI*2;
    return [-123+59*t+r*cos(a)*.86,324+90*t-r*cos(a)*.51,112+r*sin(a)];
  };
  m.grid(28,42,(u,t)=>grip(u,t), (u,t)=>{
    const d=abs(sin(t*PI*6+u*PI*2)*sin(t*PI*6-u*PI*2));
    if (t<.12) return 0xc7560d;
    if (u<.06 || u>.44) return 0x723b2c;
    if (d>.7) return 0x4b2625;
    return d<.13 ? 0xc6b8a6 : 0xfff4d6;
  });
  m.oval(-123,324,112,16,16,16,0xba420c);
  m.oval(-125,321,118,13,13,13,0xff9911);
  m.oval(-129,317,129,5,6,3,0xffdf69);
}

// Animate lips, tooth bands and tongue within one curved surface. Closing
// the lips clips the interior continuously, even when speech follows a click.
function createMouth() {
  const geo=new THREE.PlaneGeometry(1,1,48,12);
  const {position,uv}=geo.attributes;
  const opened=[];
  for(let i=0;i<position.count;i++) {
    const a=2*uv.getX(i)-1, v=uv.getY(i), k=abs(a);
    const x=a*30;
    // Bow at the centre and a small lift at each corner, as in the quiet smile.
    const line=253-1.35*(1-exp(-k*7))-2.1*k-3.5*k**6-.65*a;
    const thickness=1.75+1.1*exp(-k*7)+1.45*exp(-((k-.945)**2)/.002);
    const y=line+(v-.5)*thickness*min(1,30*(1-k));
    position.setXYZ(i,x,y,faceZ(x,y)+2);
    const ox=34*a, oy=244-3.2*k*k+.4*a+v*(22*(1-k**2.25)+1);
    opened.push(ox,oy,faceZ(ox,oy)+2.7);
  }
  geo.setAttribute('openLip',new THREE.Float32BufferAttribute(opened,3));
  const opening={value:0};
  const material=new THREE.ShaderMaterial({
    side:THREE.DoubleSide, uniforms:{opening},
    vertexShader:`
      attribute vec3 openLip;
      uniform float opening;
      varying vec2 st;
      void main() {
        st=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(mix(position,openLip,opening),1.);
      }`,
    fragmentShader:`
      uniform float opening;
      varying vec2 st;
      void main() {
        float x=abs(2.*st.x-1.), y=st.y;
        vec3 edge=vec3(.145,.087,.12), teeth=vec3(1.,.975,.92);
        float inset=.075+.05*x*x+.38*(1.-smoothstep(.08,.86,opening));
        vec3 c=vec3(.24,.077,.11);
        if(y>.53+.14*x*x) c=vec3(.69,.30,.31);
        if(y<.30+.075*x || y>.80+.31*x*x) c=teeth;
        if(y<inset || y>1.-inset || x>.89+.04*opening) c=edge;
        gl_FragColor=vec4(mix(edge,c,smoothstep(.13,.48,opening)),1.);
      }`
  });
  return {mesh:new THREE.Mesh(geo,material),opening};
}

export function createBust() {
  const body = new Surface(), sculpt = new Surface();
  uniform(body);
  face(sculpt);
  hair(sculpt);
  const bust = body.build(), neck = new THREE.Group(), head = sculpt.build();
  neck.position.set(0,247,0);
  head.position.set(0,-247,0);
  neck.add(head);
  bust.add(neck);
  const blink={value:0}, gaze={value:new THREE.Vector2()}, warmth={value:0};
  for(const side of sides) head.add(eye(side,{blink,gaze,warmth}));
  const {mesh,opening}=createMouth();
  head.add(mesh);
  const lowerLip=new Surface();
  lowerLip.strip(u=>[18*u-9,-2*sin(PI*u),0],u=>[18*u-9,3*sin(PI*u),0],0xce9479);
  const accent=lowerLip.build();
  head.add(accent);
  function express(smile,speech) {
    opening.value=smile+(1-smile)*.56*speech-.16*smile*speech;
    warmth.value=smile;
    const y=263+7*opening.value;
    accent.position.set(0,y,faceZ(0,y)+1.5);
    accent.scale.setScalar(1-.65*opening.value);
  }
  express(0,0);
  return { bust, neck, blink, gaze:gaze.value, express };
}
