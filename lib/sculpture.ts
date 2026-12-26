import { createProgram } from "./webgl";

// Sweep a cross section around a curve. The paper stack and memory slices
// use the same mesh with separate rings for the top and bottom of each layer.
const shapes = { reify: 0, uncede: 1, emend: 2, archive: 3 };
export type Shape = keyof typeof shapes;
const vertex = `
uniform vec2 turn;
const float tau=6.2831853;
out vec3 normal;
out vec3 position;
out vec2 uv;
mat2 rot(float a){ return mat2(cos(a),sin(a),-sin(a),cos(a)); }
vec3 curve(float a, int link) {
  if(shape==0) {
    return .32*vec3(sin(a)+2.*sin(2.*a),cos(a)-2.*cos(2.*a),-.98*sin(3.*a));
  }
  vec3 p=vec3(.613*cos(a),.431*sin(a),0.);
  p.yz=rot(link==0?-.73:.84)*p.yz;
  p.x+=link==0?-.422:.422;
  return p;
}
vec3 surface(float u, float v, int link) {
  float a=tau*u, b=tau*v;
  vec3 p=curve(a,link);
  vec3 dir=normalize(curve(a+.001,link)-curve(a-.001,link));
  vec3 across=normalize(cross(dir,vec3(0.,0.,1.)));
  vec3 up=cross(dir,across);
  float twist=shape==0?3.*a:2.*a;
  vec2 q=rot(twist)*vec2(.9*cos(b),1.21*sin(b));
  float r=shape==0?.181:.144;
  return p+(q.x*across+q.y*up)*r;
}
vec3 orient(vec3 p) {
  if(shape==0){ p.xy=rot(-.65)*p.xy; p.yz=rot(-.51)*p.yz; }
  if(shape==1){ p.xz=rot(.39)*p.xz; p.xy=rot(.36)*p.xy; }
  if(shape==2){ p.yz=rot(-.33)*p.yz; p.xy=rot(-.63)*p.xy; }
  if(shape==3){ p.yz=rot(.38)*p.yz; p.xy=rot(.26)*p.xy; }
  p.xz=rot(turn.x)*p.xz;
  p.yz=rot(turn.y)*p.yz;
  return p;
}
void main() {
  int id=gl_VertexID;
  int band=gl_InstanceID;
  vec3 p,n;
  if(shape<2){
    float u=float(band%288+id%2)/288., v=float(id/2)/48.;
    int link=band/288;
    p=surface(u,v,link);
    vec3 dx=surface(u+.0004,v,link)-surface(u-.0004,v,link);
    vec3 dy=surface(u,v+.0004,link)-surface(u,v-.0004,link);
    n=normalize(cross(dy,dx));
    uv=vec2(u,v);
  } else {
    float t=float(band)/32.;
    float y=2.*t-1.;
    float a=tau*float(id/16+id%2)/64.;
    int step=id/2%8;
    vec2 q=vec2(cos(a),sin(a));
    if(shape==3) q=sign(q)*pow(abs(q),vec2(.15))*vec2(.78,.535);
    else q*=.83*sqrt(1.-.94*y*y);
    float angle=shape==3?2.85*t-.97+turn.x:0.;
    vec2 rim=rot(angle)*q;
    if(step==0 || step==7) q*=0.;
    if(step==1 || step==6) q*=.989;
    if(step==2 || step==5) q*=.998;
    float h=step<4?-1.:1.;
    float edge=step==3 || step==4?.5:1.;
    p=vec3(q.x,(shape==3?.57:.818)*y+h*.012*edge,q.y);
    p.xz=rot(angle)*p.xz;
    if(shape==2) p.x+=.07*sin(t*9.4+.8)+.36*turn.x*sin(t*14.)+.14*smoothstep(.375,.38,t);
    n=normalize(vec3(rim.x,h*(edge<1.?.065:step==2 || step==5?.85:50.),rim.y));
    uv=vec2(t,float(step)/7.);
  }
  normal=orient(n);
  position=orient(p);
  if(shape==0) position.y-=.035;
  float scale=shape==0?.879:shape==1?1.03:shape==2?.93:.91;
  gl_Position=vec4(position*vec3(.7042,1.,-.4)*scale,1.-position.z*.135);
}`;

const fragment = `
in vec3 normal;
in vec3 position;
uniform vec3 lamp;
in vec2 uv;
out vec4 color;
float hash(vec2 p) { vec3 c=fract(vec3(p.xyx)*.1031); c+=dot(c,c.yzx+33.33);return fract((c.x+c.y)*c.z); }
void main(){
  vec3 n=normalize(normal);
  if(n.z<0.) n=-n;
  vec3 r=reflect(normalize(vec3(position.xy*.135,-1.)),n);
  float key=dot(n,normalize(vec3(-.55,.82,.55)));
  float facing=.5+.5*key;
  float stripe=abs(r.x+.51*r.y+.14*sin(r.z*5.));
  float light=.29*facing+.30*smoothstep(-.2,.15,r.y)+.12*r.z;
  light+=.09*cos(uv.x*6.28*3.)+.24*position.z;
  light+=.24*pow(1.-abs(n.z),2.);
  if(shape<2){
    float rib=sin(6.283*uv.x*(shape==0?132.:108.));
    light+=(shape==0?.14:.065)*rib+.041*sin(uv.y*420.+uv.x*32.);
  } else {
    light+=.086+.16*position.y+.052*sin(uv.x*77.);
    if(shape==3) light-=.24*n.y;
  }
  vec3 ink=vec3(.009,.042,.26), blue=vec3(.048,.236,.86), pearl=vec3(.89,.963,1.);
  vec3 c=mix(ink,blue,smoothstep(-.09,.53,light));
  c=mix(c,pearl,smoothstep(.45,.88,light));
  c+=.56*(1.-smoothstep(.023,.21,stripe))*(.18+.72*facing);
  c+=.44*smoothstep(.23,.67,r.y)*smoothstep(.98,1.,r.y);
  c+=.45*pow(max(0.,dot(n,normalize(vec3(-.37,.54,.8)))),33.);
  vec2 delta=position.xy-lamp.xy;
  float sweep=exp(-dot(delta,delta)*3.)*lamp.z;
  c+=vec3(.31,.71,1.)*sweep*(.15+.65*pow(max(0.,r.z),6.));
  c+=.09*(hash(gl_FragCoord.xy)-.5);
  color=vec4(c,1.);
}`;

export function createSculpture(canvas: HTMLCanvasElement, shape: Shape) {
  // Each canvas keeps one shape. Let the compiler omit the other meshes.
  const header = `#version 300 es
precision highp float;
const int shape = ${shapes[shape]};`;
  const renderer = createProgram(canvas, header + vertex, header + fragment);
  if (!renderer) return;
  const { gl, program } = renderer;
  const lamp = gl.getUniformLocation(program, "lamp");
  const turn = gl.getUniformLocation(program, "turn");
  return {
    paint(x: number, y: number, light = 0) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform2f(turn, x, y);
      gl.uniform3f(lamp, x * 3.3, y * 5.26, light);
      if (shape === "archive" || shape === "emend") {
        // Each disk connects adjacent cross sections, from center to center.
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 64 * 16, 33);
      } else {
        gl.drawArraysInstanced(
          gl.TRIANGLE_STRIP,
          0,
          98,
          shape === "reify" ? 288 : 576,
        );
      }
    },
    destroy() {
      gl.deleteProgram(program);
    },
  };
}
