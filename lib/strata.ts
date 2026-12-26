import { createProgram } from "./webgl";

// Read each continuous stroke once from the original 460-unit mark. The same
// silhouette determines the plates' width and position in every view.
function strokes(mark: HTMLImageElement) {
  const surface = document.createElement("canvas");
  surface.width = surface.height = 920;
  const ctx = surface.getContext("2d");
  if (!ctx) return;
  ctx.drawImage(mark, 0, 0, 920, 920);
  const pixels = ctx.getImageData(0, 0, 920, 920).data;
  const rows = [];
  for (let row = 0; row < 56; row++) {
    const y = 79 + row * 13;
    let start = -1;
    for (let x = 0; x < 920; x++) {
      if (pixels[4 * (920 * y + x)] < 185) {
        if (start < 0) start = x;
      } else if (start >= 0) {
        if (x - start > 3)
          rows.push(
            (x + start - 908) / 760,
            (436 - y) / 380,
            (x - start) / 760,
          );
        start = -1;
      }
    }
  }
  return new Float32Array(rows);
}

// Shared cross section of a polished plate, with a round shoulder on both faces.
function plate() {
  const vertices = [],
    indices = [];
  const sides = 24;
  const profile = [
    [0, 1, 0, 1],
    [0.89, 1, 0.04, 1],
    [0.97, 0.92, 0.32, 0.95],
    [1, 0.55, 0.93, 0.38],
    [1, -0.55, 0.93, -0.38],
    [0.97, -0.92, 0.32, -0.95],
    [0.89, -1, 0.04, -1],
    [0, -1, 0, -1],
  ];
  for (let i = 0; i < sides; i++) {
    const angle = (i * Math.PI * 2) / sides;
    for (const [j, [r, h, n, ny]] of profile.entries()) {
      vertices.push(
        r * Math.cos(angle),
        h,
        r * Math.sin(angle),
        n * Math.cos(angle),
        ny,
        n * Math.sin(angle),
      );
      if (!j) continue;
      const a = i * profile.length + j,
        b = ((i + 1) % sides) * profile.length + j;
      indices.push(a - 1, b - 1, b, a - 1, b, a);
    }
  }
  return {
    vertices: new Float32Array(vertices),
    indices: new Uint16Array(indices),
  };
}

const vertex = `#version 300 es
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
layout(location=2) in vec3 stroke;
uniform vec3 pose;
uniform float grains;
uniform vec4 pointer;
out vec3 N;
out vec3 P;
out float layer;
out float heat;
float rand(float f){return fract(sin(f*10.753)*1484.73);}
mat2 turn(float a) { return mat2(cos(a),sin(a),-sin(a),cos(a)); }
void main(){
  if(grains>0.) {
    float i=float(gl_VertexID)+1.;
    float angle=rand(i)*6.28318;
    float t=rand(i+104.);
    float spread=rand(i+10.)*rand(i+55.);
    float z=cos(angle*2.+.42);
    vec2 p=vec2(cos(angle),sin(angle)*.87)*(.95-.5*t+spread*.41);
    p.y+=.068*sin(angle*3.+t*6.);
    p=turn(.3*pose.x-.2*pose.z+.1*z)*p;
    vec2 d=p-pointer.xy*vec2(1.,-1.);
    p+=d*pointer.z*exp(-12.*dot(d,d))*(.62+pointer.w)*t;
    gl_Position=vec4(p,-.58*z,1.);
    gl_PointSize=grains*(.44+2.8*pow(rand(i+781.),12.));
    heat=(1.-smoothstep(.74,1.,length(p)))*(.21+rand(i+311.)*.66);
    return;
  }
  float y=stroke.y, w=stroke.z, x=stroke.x;
  float separation=pose.z;
  float radius=sqrt(max(0.0,1.0-x*x-y*y));
  float depth=(.035+.45*radius)*min(1.,sqrt(3.9*w));
  float ridge=.067*sin(5.*y+3.*x);
  vec3 p=vec3(x,y,ridge)+position*vec3(w,.011,depth);
  vec3 n=normalize(normal*vec3(1.,1.,w/depth));
  float fold=5.*p.x+3.3*p.y+2.1*p.z;
  p.y+=.034*sin(fold)+.012*sin(fold*1.7);
  n.xz-=n.y*vec2(5.,2.1)*(.034*cos(fold)+.0204*cos(fold*1.7));
  float part=clamp(floor((y+1.)*1.5),0.,2.)-1.;
  float turnAmount=separation*.42*part;
  p.xz=turn(turnAmount)*p.xz;
  n.xz=turn(turnAmount)*n.xz;
  p.y+=part*.353*separation;
  p.x+=.18*part*separation;
  float cursorY=-pointer.y*1.2;
  float band=(y-cursorY)*6.;
  heat=pointer.z*exp(-band*band);
  p.z+=heat*(.10+.08*pointer.w);
  p.y+=heat*band*.055;
  mat2 yaw=turn(-pose.x), pitch=turn(pose.y), roll=turn(-.16+.16*separation);
  p.xz=yaw*p.xz;
  n.xz=yaw*n.xz;
  p.yz=pitch*p.yz;
  n.yz=pitch*n.yz;
  p.xy=roll*p.xy;
  n.xy=roll*n.xy;
  P=p; N=n; layer=y;
  gl_Position=vec4(p.xy*(.85-.20*separation),-.46*p.z,1.-.09*p.z);
}`;

const fragment = `#version 300 es
precision highp float;
in vec3 N;
in vec3 P;
in float layer;
in float heat;
uniform float grains;
uniform vec4 pointer;
out vec4 color;
float stripe(float x, float scale) { return exp(-x*x*scale); }
void main(){
  if(grains>0.){
    color=vec4(vec3(.07,.36,.95),heat*(1.-smoothstep(.25,.5,length(gl_PointCoord-.5))));
    return;
  }
  vec3 n=normalize(N);
  vec3 view=normalize(vec3(-P.xy*.14,1.));
  vec3 r=reflect(-view,n);
  float wave=P.x+.36*P.y+.14*sin(P.y*5.);
  float fleck=fract(sin(dot(gl_FragCoord.xy,vec2(21.847,65.04)))*2312.53);
  float facing=max(0.,dot(n,view));
  float fresnel=pow(1.-facing,3.);
  float edge=clamp(.4+.8*P.z+.18*P.y,0.,1.);
  vec3 ink=vec3(.006,.017,.084);
  vec3 blue=vec3(.04,.23,.93);
  vec3 ice=vec3(.35,.68,1.);
  vec3 light=vec3(.96,1.,1.);
  float sun=.39+.34*dot(n,normalize(vec3(-.55,.86,.32)));
  vec3 c=mix(ink,blue,edge*sun+.18*stripe(wave-.56,15.));
  float windowLight=stripe(r.x+.22*r.y+.53+wave*.3,18.)+.39*stripe(r.x+.37,100.);
  float streak=stripe(r.x-.78+.24*P.y,94.);
  float bounce=stripe(wave+.34-.23*r.y,33.);
  c+=ice*(fresnel*.42+.48*bounce+.5*streak+.15*heat);
  c+=light*(.52*windowLight+.65*stripe(r.y-.74,290.))*(.4+.6*edge);
  c+=ice*.5*stripe(r.x+wave*.15-.05,75.)*edge;
  float spec=dot(n,normalize(vec3(pointer.x,-pointer.y,1.6)));
  c+=heat*light*(.14+.83*pow(max(0.,spec),12.));
  c*=.71+.25*edge+.055*sin(layer*107.);
  c+=light*.8*stripe(r.x-.41+wave*.24,380.)*edge;
  c+=vec3(.13,.4,.92)*stripe(wave-.55,16.)*max(.0,n.z);
  color=vec4(c+.035*(fleck-.5),1.);
}`;

export function createStrata(
  canvas: HTMLCanvasElement,
  mark: HTMLImageElement,
) {
  const spans = strokes(mark);
  if (!spans?.length) return;
  const ctx = createProgram(canvas, vertex, fragment);
  if (!ctx) return;
  const { gl, program } = ctx;
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  const grains = gl.getUniformLocation(program, "grains");
  const { vertices, indices } = plate();
  const buffers = [gl.createBuffer(), gl.createBuffer(), gl.createBuffer()];
  gl.bindBuffer(gl.ARRAY_BUFFER, buffers[0]);
  gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0);
  gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffers[1]);
  gl.bufferData(gl.ARRAY_BUFFER, spans, gl.STATIC_DRAW);
  gl.vertexAttribPointer(2, 3, gl.FLOAT, false, 12, 0);
  gl.vertexAttribDivisor(2, 1);
  for (const slot of [0, 1, 2]) gl.enableVertexAttribArray(slot);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buffers[2]);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
  const pose = gl.getUniformLocation(program, "pose");
  const pointer = gl.getUniformLocation(program, "pointer");
  gl.enable(gl.CULL_FACE);
  gl.disable(gl.BLEND);
  return {
    draw(
      size: number,
      yaw: number,
      pitch: number,
      split: number,
      light: Float32Array,
    ) {
      if (canvas.width !== size || canvas.height !== size) {
        canvas.width = canvas.height = size;
        gl.viewport(0, 0, size, size);
      }
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform3f(pose, yaw, pitch, split);
      gl.uniform4fv(pointer, light);
      gl.bindVertexArray(vao);
      gl.uniform1f(grains, 0);
      gl.drawElementsInstanced(
        gl.TRIANGLES,
        indices.length,
        gl.UNSIGNED_SHORT,
        0,
        spans.length / 3,
      );
      gl.bindVertexArray(null);
      gl.enable(gl.BLEND);
      gl.uniform1f(grains, size / 490);
      gl.drawArrays(gl.POINTS, 0, 5800);
      gl.disable(gl.BLEND);
    },
    destroy() {
      for (const b of buffers) gl.deleteBuffer(b);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(program);
    },
  };
}
