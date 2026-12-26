import { createProgram } from "./webgl";

// All four views share a logarithmic spiral. Repeat the end rings so
// adjacent chambers can slide apart without stretching the surface.
const vertex = `#version 300 es
precision highp float;
uniform vec2 turn;
uniform vec4 lamp;
uniform float split, scan, size, section;
uniform highp int pass;
out vec3 normal;
out vec3 uvw;
out vec3 point;
out float weight;
out vec2 chamber;
const float tau=6.2831853;
uniform highp ivec3 mesh;
float noise1(float n) {
  n=fract(n*.1031); n*=n+33.33; return fract(n*(n+n));
}
vec3 shell(float a,float v) {
  float r=exp(.155*a);
  float phase=a*32.-1.23*cos(v)-1.31*cos(v*2.)+.4*sin(8.*a+cos(v))+.081*cos(a*15.-v*6.);
  float rib=pow(.5+.5*cos(phase),1.65);
  float lip=exp(-abs(a)*70.);
  float h=1.+.004*cos(3.*phase+v)+.008*sin(13.*v-3.*a)+.067*rib+.009*cos(phase*2.)+.012*cos(7.*v+3.*a)+.028*lip;
  h+=.056*pow(abs(cos(v*3.)),6.)*rib;
  float angle=a+1.01+.07*cos(2.*v)-.052*cos(v);
  vec2 radial=vec2(cos(angle),sin(angle));
  return vec3(radial*(1.+.49*h*cos(v)),.567*h*sin(v))*r;
}
// Cut the front half of the tube back to curved septa. The floor of each
// chamber tapers to the original shell at both edges and the partition walls.
vec3 cutaway(float a, float v, float f, vec3 exterior) {
  float rim=sin(v);
  float angle=a+1.08+.145*rim*rim;
  float basin=pow(max(0.,sin(f*tau*.5)*rim),.59);
  // The inner edge meets the preceding whorl after one full turn.
  float width=(1.-exp(-.155*tau))/(1.+exp(-.155*tau));
  vec2 xy=vec2(cos(angle),sin(angle))*(1.+width*cos(v));
  float z=.035*rim-.26*basin;
  return mix(vec3(xy,z)*exp(a*.155),exterior,smoothstep(.0,.57,-rim));
}
mat2 rotate(float a){ return mat2(cos(a),sin(a),-sin(a),cos(a)); }
vec3 pose(vec3 p){
  p.xz=rotate(-turn.x)*p.xz;
  p.yz=rotate(-turn.y)*p.yz;
  return p;
}
void main() {
  int j=gl_VertexID;
  chamber=vec2(0.);
  if(pass==2){
    float k=float(j);
    float u=noise1(k+1.), v=noise1(.56*k+4.), w=noise1(.832*k+17.);
    bool stone=j<34;
    float a=(stone?k*2.4:k*.0167)+turn.x*.7+scan*.35;
    float strand=float(j%3)-1.;
    float jitter=stone?.285:.018+.23*pow(u,3.);
    float r=1.145+.042*sin(3.*a+.23*turn.x)+jitter*(v-.5)+strand*.057*cos(3.*a+turn.x);
    vec3 p=vec3(r*cos(a),r*sin(a),jitter*(w-.5)+.082*strand*sin(a*3.+turn.x));
    p.yz=rotate(1.17+turn.y*.27)*p.yz;
    p.xy=rotate(-.523+turn.x*.097)*p.xy;
    // The lighter grains move farther than the stones when the pointer passes.
    vec2 offset=p.xy*.776/(1.-p.z*.062)-lamp.xy;
    float wake=lamp.z*exp(-dot(offset,offset)*7.);
    p.xy+=wake*(stone?.25:.68)*(offset+vec2(-offset.y,offset.x)*lamp.w);
    normal=vec3(0.,0.,1.);
    weight=stone?1.:(.5+.43*w)*(1.-u*.71);
    uvw=vec3(stone?1.:0.,0.,0.);
    float d=noise1(k*.815+5.);
    gl_PointSize=stone?size*(4.+33.*pow(v,5.)):max(1.,size*(1.5+1.69*v+pow(d,33.)*3.6));
    point=p;
    gl_Position=vec4(p.x*.776,-p.y*.776,-p.z*.45,1.-p.z*.062);
    weight*=1.-smoothstep(.915,1.,max(abs(gl_Position.x),abs(gl_Position.y))/gl_Position.w);
    return;
  }
  float id=float(mesh.z+gl_InstanceID);
  float cut=pass==1?0.:split*(1.-smoothstep(14.,28.,id));
  float a,v,f=0.;
  if(pass==1) {
    a=log(.025+.975*sqrt(noise1(float(j)+34.)))/.155;
    v=tau*noise1(float(j)*.37+16.);
  } else {
    int ring=mesh.x+1;
    int strip=j/(2*ring);
    f=float(strip+j%2)/float(mesh.y);
    v=tau*float(j/2%ring)/float(mesh.x);
    a=-(id+mix(f,.1+.80*f,cut))*tau/15.;
  }
  vec3 p=shell(a,v);
  float r=exp(a*.155);
  vec3 n;
  if(pass==1) {
    // The point cloud only needs the direction out of the spiral tube.
    n=vec3(cos(a+1.01)*cos(v),sin(a+1.01)*cos(v),sin(v));
  } else {
    vec3 da=shell(a+.001,v)-shell(a-.001,v);
    vec3 dv=shell(a,v+.004)-shell(a,v-.004);
    n=normalize(cross(da,dv));
  }
  // The radius increases along the spiral. Keep the transition inside a
  // fraction of one chamber so the leading edge follows the shell as it turns.
  if (pass==0 && section>0. && r<1.02*section) {
    float exposed=smoothstep(r,1.02*r,1.02*section);
    p=mix(p,cutaway(a,v,f,p),exposed);
    chamber=vec2(f,exposed*smoothstep(0.,.1,sin(v)));
  }
  p.xy-=vec2(.263,.198);
  p.z+=cut*.44*r*cos(.61*id+.4);
  p.xy*=1.+cut*.085;
  p=pose(p);
  normal=pose(n);
  uvw=vec3(a,v,r);
  weight=1.;
  if(pass==1) {
    float t=noise1(float(j)*.036+5.);
    p+=normal*sin(3.14159*scan)*(t-.45)*.72;
    weight=(.52+.48*t)*(.4+.6*smoothstep(-.5,.2,p.z));
    gl_PointSize=max(1.2,(1.47+1.7*t)*size);
  }
  point=p;
  float perspective=1.-p.z*.103;
  gl_Position=vec4(vec2(.72,-.72)*p.xy*(1.-.136*split),-.45*p.z,perspective);
}`;
const fragment = `#version 300 es
precision highp float;
in vec3 normal;
in vec3 uvw;
in vec3 point;
in float weight;
in vec2 chamber;
uniform float scan, resolution;
uniform vec4 lamp;
uniform highp int pass;
out vec4 color;
float hash(vec2 p) { vec3 c=fract(vec3(p.xyx)*.1031); c+=dot(c,c.yzx+33.33);return fract((c.x+c.y)*c.z); }
float mineral(vec2 st){
  vec2 i=floor(st),f=fract(st);
  f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
vec3 calcite(vec3 n, float f, float v, float a) {
  vec2 st=vec2(a*11.,cos(v)*7.);
  float stone=mineral(st)+.45*mineral(st*3.2)+.22*mineral(st*9.7);
  float edge=min(min(f,1.-f),.52*(1.-abs(cos(v))));
  float vein=sin(65.*edge+stone*7.1);
  float grain=hash(floor(st*16.));
  float key=dot(n,normalize(vec3(-.42,-.73,.53)));
  float glint=pow(max(0.,dot(n,normalize(vec3(.37,-.32,.87)))),9.);
  float depth=.40*key+.32*stone+.13*vein+.08*grain;
  vec3 body=mix(vec3(.006,.018,.093),vec3(.04,.24,.81),smoothstep(.09,.8,depth));
  vec3 silver=vec3(.81,.91,1.);
  body+=vec3(.34,.79,1.)*(.68*glint+.69*pow(grain,17.)+.32*smoothstep(.65,.95,depth));
  body+=vec3(.21,.73,.94)*smoothstep(.85,.99,vein)*smoothstep(.51,1.,stone);
  float band=edge+.018*(stone-.8);
  body=mix(body,silver,.6*(1.-smoothstep(.002,.014,abs(band-.079))));
  return mix(silver*(.89+.18*key+.13*grain),body,smoothstep(.026,.055,band));
}
vec3 glint(vec3 n){
  if(lamp.z==0.) return vec3(0.);
  vec2 delta=vec2(1.,-1.)*(gl_FragCoord.xy*(2./resolution)-1.)-lamp.xy;
  float falloff=lamp.z*exp(-dot(delta,delta)*mix(13.,5.,lamp.w));
  float reflection=max(0.,dot(n,normalize(vec3(-delta,.34))));
  return vec3(.27,.73,1.)*falloff*(.17+.76*pow(reflection,10.));
}
void main(){
  if(pass==2){
    float d=length(gl_PointCoord-.5);
    if(d>.5) discard;
    if(uvw.x>0.){
      vec2 q=gl_PointCoord*2.-1.;
      vec3 n=vec3(q,sqrt(max(0.,1.-dot(q,q))));
      float l=max(0.,dot(n,normalize(vec3(-.7,-.9,.6))));
      vec3 c=mix(vec3(.025,.065,.4),vec3(.16,.44,1.),l);
      c+=pow(max(0.,dot(n,normalize(vec3(-.4,-.5,.8)))),12.);
      color=vec4(c+glint(n)+.37*pow(1.-n.z,2.),weight*(1.-smoothstep(.4,.5,d)));
      return;
    }
    vec3 tint=point.z<0.?vec3(.06,.21,.85):mix(vec3(.12,.37,1.),vec3(1.),smoothstep(.56,.86,point.z)*smoothstep(-.35,.32,point.x));
    color=vec4(tint,weight*(1.-smoothstep(.24,.5,d)));
    return;
  }
  vec3 n=normalize(normal);
  float a=uvw.x,v=uvw.y,r=uvw.z;
  float light=dot(n,normalize(vec3(-.63,-.73,.43)));
  float front=.5-point.x*.2-point.y*.28;
  float reveal=smoothstep(front-.09,front+.09,1.42*scan-.21);
  if(pass==1) {
    float d=length(gl_PointCoord-.5);
    float alpha=weight*reveal*(1.-smoothstep(.28,.5,d));
    color=vec4(mix(vec3(.01,.045,.35),vec3(.11,.4,1.),light*.5+.45)+glint(n),alpha);
    return;
  }
  if(reveal>.998) discard;
  vec3 face=cross(dFdy(point),dFdx(point));
  if (chamber.y>=.999) {
    vec3 wall=normalize(face);
    color=vec4(calcite(wall,chamber.x,v,a)+glint(wall),1.-reveal);
    return;
  }
  float phase=a*32.-1.23*cos(v)-1.31*cos(v*2.)+.4*sin(8.*a+cos(v))+.081*cos(a*15.-v*6.);
  float ribs=.5+.5*cos(phase);
  float grain=hash(floor(vec2(a*727.,v*380.)))-.5;
  float flake=hash(floor(vec2(a*270.,v*110.)))-.5;
  float grooves=sin(phase*6.+.37*sin(13.*v+3.*a))+.55*sin(phase*11.+sin(v*7.));
  float trace=sin(v*112.+sin(phase)*1.3+sin(8.*a)*.7);
  float cavity=smoothstep(-1.,.15,cos(v));
  float occlusion=(.32+.68*cavity)*(.79+.21*smoothstep(.0,.85,r));
  vec2 strata=vec2(a*3.7+sin(v*4.),v*4.7);
  float crystal=mineral(strata)+.43*mineral(strata*3.4);
  float vein=1.-smoothstep(.0,.039,abs(crystal-.67));
  float lumen=.20+.34*light+.22*ribs+.27*n.z;
  float etch=.023*grooves+.013*trace+.048*grain+.038*flake+.102*(crystal-.64);
  lumen=(lumen+etch)*occlusion;
  vec3 ink=vec3(.008,.022,.082);
  vec3 blue=vec3(.021,.133,.57);
  vec3 pearl=vec3(.90,.949,1.);
  vec3 c=mix(ink,blue,smoothstep(.06,.54,lumen));
  c=mix(c,pearl,smoothstep(.371,.98,lumen));
  float shine=max(0.,dot(n,normalize(vec3(-.46,-.42,.77))));
  float bounce=max(0.,dot(n,normalize(vec3(.83,.5,.22))));
  vec3 reflection=reflect(vec3(0.,0.,-1.),n);
  float strip=1.-smoothstep(.04,.29,abs(reflection.x+.35*reflection.y-.48));
  c+=vec3(.97,.93,1.)*(pow(shine,30.)*.59+pow(bounce,8.)*.43+strip*.42*smoothstep(-.55,.91,reflection.y))*occlusion;
  c+=vec3(.16,.34,.61)*pow(1.-abs(n.z),3.);
  c+=vec3(.51,.76,.93)*(.5*vein+.44*pow(flake+.5,29.))*occlusion;
  float rim=1.-smoothstep(.0,.31,abs(reflection.x-.68*reflection.y+.44));
  c+=vec3(.15,.61,.84)*rim*max(0.,reflection.y)*occlusion;
  c+=.04*grain;
  if(n.z<0.) c=mix(ink*.62,c,.39+.46*exp(a*4.));
  float lip=1.-smoothstep(.0,.014,-a);
  c=mix(c,pearl,.72*lip);
  if (chamber.y>0.) {
    c=mix(c,calcite(normalize(face),chamber.x,v,a),chamber.y);
  }
  color=vec4(c+glint(n),1.-reveal);
}`;

export function createShell(canvas: HTMLCanvasElement) {
  const renderer = createProgram(canvas, vertex, fragment);
  if (!renderer) return;
  const { gl, program } = renderer;
  const viewport = gl.getUniformLocation(program, "resolution");
  const lamp = gl.getUniformLocation(program, "lamp");
  const turn = gl.getUniformLocation(program, "turn");
  const split = gl.getUniformLocation(program, "split");
  const scan = gl.getUniformLocation(program, "scan");
  const section = gl.getUniformLocation(program, "section");
  const pass = gl.getUniformLocation(program, "pass");
  const size = gl.getUniformLocation(program, "size");
  const mesh = gl.getUniformLocation(program, "mesh");
  const band = (start: number, count: number, sides: number, rows: number) => {
    gl.uniform3i(mesh, sides, rows, start);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 2 * (sides + 1) * rows, count);
  };
  return {
    paint(
      x: number,
      y: number,
      layers: number,
      points: number,
      cutaway: number,
      moving: boolean,
      light: Float32Array,
      slow = false,
    ) {
      // Supersample the fine ribs, but cap the cost of a drag or mode change.
      const scale = Math.max(1.35, devicePixelRatio);
      const resolution = Math.min(
        moving ? (slow ? 320 : 460) : 1100,
        Math.ceil(canvas.clientWidth * scale) || 1100,
      );
      if (canvas.width !== resolution)
        canvas.width = canvas.height = resolution;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform2f(turn, x, y);
      gl.uniform4fv(lamp, light);
      gl.uniform1f(viewport, resolution);
      gl.uniform1f(split, layers);
      gl.uniform1f(scan, points);
      gl.uniform1f(section, cutaway);
      gl.uniform1f(size, canvas.width / 850);
      const limited = moving && slow;
      if (points < 1) {
        gl.uniform1i(pass, 0);
        // Projected area falls exponentially towards the center.
        if (limited) {
          band(0, 15, 26, 10);
          band(15, 15, 14, 6);
          band(30, 42, 8, 4);
        } else {
          band(0, 15, moving ? 44 : 64, moving ? 15 : 22);
          band(15, 15, moving ? 24 : 36, moving ? 10 : 15);
          band(30, 42, moving ? 12 : 16, moving ? 6 : 8);
        }
      }
      // The last part of the fade no longer shows any of the cloud.
      if (points > 0.05) {
        gl.uniform1i(pass, 1);
        gl.depthMask(false);
        // Keep approximately the same coverage while using fewer points.
        const count = limited ? 7800 : moving ? 26000 : 77000;
        gl.uniform1f(size, (canvas.width / 850) * Math.sqrt(77000 / count));
        gl.drawArrays(gl.POINTS, 0, count);
        gl.uniform1f(size, canvas.width / 850);
        gl.depthMask(true);
      }
      gl.uniform1i(pass, 2);
      gl.drawArrays(gl.POINTS, 0, limited ? 3600 : 7200);
    },
    destroy() {
      gl.deleteProgram(program);
    },
  };
}
