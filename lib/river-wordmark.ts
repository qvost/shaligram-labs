import { createProgram } from "./webgl";

// The mesh contains the outlines of Newsreader and Newsreader Italic, with
// rounded bevels. Each glyph turns around its own centre, in units of one em.
const vertex = `#version 300 es
layout(location=0) in vec4 glyph;
layout(location=1) in vec3 normal;
layout(location=2) in float italic;
uniform vec3 pointer;
uniform float scale;
uniform bool water;
out vec3 N;
out vec3 P;
out float blue;
out vec2 uv;
void main() {
  if(water) {
    uv=vec2(gl_VertexID==1 ? 2.0 : 0.0, gl_VertexID==2 ? 2.0 : 0.0);
    gl_Position=vec4(uv*2.0-1.0,0.95,1.0);
    return;
  }
  vec4 g=glyph/4096.0;
  float center=g.w*scale;
  float dx=pointer.x-(0.5+center);
  float weight=exp(-dx*dx*53.0)*pointer.z;
  float a=-0.18-center*0.23+weight*dx*2.5;
  float b=0.30+weight*(0.68-pointer.y)*0.39;
  mat3 turn=mat3(cos(a),0.,-sin(a), 0.,1.,0., sin(a),0.,cos(a));
  mat3 pitch=mat3(1.,0.,0., 0.,cos(b),sin(b), 0.,-sin(b),cos(b));
  mat3 rotation=pitch*turn;
  P=rotation*vec3(g.x-g.w,g.y-0.32,g.z)+vec3(g.w,0.32+0.064*weight,0.0);
  N=rotation*normal;
  blue=italic;
  uv=P.xy*scale*vec2(1.,3.25)+vec2(0.5,0.556);
  gl_Position=vec4(uv*2.-1.,-P.z,1.);
}`;

const fragment = `#version 300 es
precision highp float;
in vec3 N;
in vec3 P;
in float blue;
in vec2 uv;
uniform vec3 pointer;
uniform float time;
uniform bool water;
uniform sampler2D letters;
uniform sampler2D river;
uniform sampler2D noiseMap;
out vec4 color;

vec3 enamel() {
  vec3 n=normalize(N);
  float facing=max(n.z,0.);
  float y=P.y+0.034*sin(4.0*P.x+1.8*P.y)+0.06*P.x;
  float focus=uv.x-pointer.x+(uv.y-pointer.y)*0.069;
  float sweep=exp(-focus*focus*264.)*pointer.z;
  vec3 ink=mix(vec3(.018,.046,.16),vec3(.022,.13,.62),blue);
  vec3 sky=mix(vec3(.26,.48,.81),vec3(.28,.68,1.),blue);
  float reflection=0.45*pow(abs(cos(y*5.1+0.34)),4.)+.045;
  reflection+=0.37*exp(-pow(abs(y-.44)*15.,2.));
  reflection+=.32*sweep+.06*cos(5.*P.x-9.*P.y);
  vec3 face=mix(ink,sky,reflection);
  vec3 edge=mix(ink*.5,sky,.13+.5*max(0.,n.y)+.27*max(0.,-n.x));
  edge+=vec3(.12,.17,.28)*sin(14.*P.y+4.*n.x+3.*sweep);
  float strip=pow(max(0.,dot(n,normalize(vec3(-.35,.58,.76)))),12.);
  float rim=pow(max(0.,dot(n,normalize(vec3(.76,.3,.46)))),7.);
  return mix(edge,face,smoothstep(.68,.89,facing)) +
    vec3(.72,.88,1.)*(strip*.85+rim*.68+sweep*sweep*.27);
}

vec3 surface() {
  vec3 sky=vec3(.9294,.9608,1.);
  if(uv.y >= .545) return sky;
  float d=.545-uv.y;
  vec2 xy=vec2(uv.x,d);
  vec2 delta=(uv-pointer.xy)*vec2(2.6,1.9);
  float radius=length(delta);
  float ripple=pointer.z*exp(-radius*5.)*sin(65.*radius-6.*time);
  vec2 q=xy*vec2(.2,2.2)/(1.+1.2*d);
  float t=.007*time;
  float wave=texture(noiseMap,q*.53+vec2(0.,t)).r-.5;
  wave+=.54*(texture(noiseMap,q*1.21-vec2(.03,t)).r-.5);
  wave+=.27*(texture(noiseMap,q*3.4+vec2(t,.2)).r-.5);
  vec2 drift=vec2(.012,.15)*(wave+ripple)*smoothstep(0.,.12,d);
  vec2 sampleAt=vec2(uv.x, .56+d*.99)+drift;
  vec4 mirror=texture(letters,sampleAt);
  vec2 st=vec2(uv.x,1.-uv.y*1.074);
  vec3 bank=texture(river, st+drift*vec2(.16,.036)*pointer.z).rgb;
  sky*=mix(vec3(1.),bank,smoothstep(.035,.47,d));
  float strength=(1.-smoothstep(.03,.468,d))*.54*smoothstep(.0,.015,d);
  strength*=.36+.64*smoothstep(.024,.044,abs(uv.x-.396));
  sky=mix(sky,mirror.rgb,mirror.a*strength);
  return sky+vec3(.62,.83,1.)*(wave*.075+abs(ripple)*.19)*smoothstep(.0,.08,d);
}
void main(){ color=vec4(water ? surface() : enamel(),1.); }`;

export function createWordmark(
  canvas: HTMLCanvasElement,
  mesh: ArrayBuffer,
  stones: HTMLImageElement,
) {
  if (!canvas.getContext("webgl2", { antialias: true })) return;
  const context = createProgram(canvas, vertex, fragment);
  if (!context) return;
  const { gl, program } = context;
  const vertices = gl.createBuffer(),
    faces = gl.createBuffer();
  const count = new DataView(mesh).getUint32(0, true);
  const width = new DataView(mesh).getFloat32(4, true);
  const indices = new Uint16Array(mesh, 8 + 12 * count);
  gl.bindBuffer(gl.ARRAY_BUFFER, vertices);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Uint8Array(mesh, 8, count * 12),
    gl.STATIC_DRAW,
  );
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, faces);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
  // Four fixed-point coordinates, a signed unit normal and an italic flag.
  gl.vertexAttribPointer(0, 4, gl.SHORT, false, 12, 0);
  gl.vertexAttribPointer(1, 3, gl.BYTE, true, 12, 8);
  gl.vertexAttribPointer(2, 1, gl.UNSIGNED_BYTE, false, 12, 11);
  for (const slot of [0, 1, 2]) gl.enableVertexAttribArray(slot);
  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const pointer = uniform("pointer"),
    time = uniform("time"),
    water = uniform("water");
  gl.uniform1f(uniform("scale"), 0.88 / width);
  gl.disable(gl.BLEND);
  const textures = ["letters", "river", "noiseMap"].map((name, i) => {
    const texture = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    const wrap = i === 2 ? gl.REPEAT : gl.CLAMP_TO_EDGE;
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.uniform1i(uniform(name), i);
    return texture;
  });
  let seed = 52;
  const noise = Uint8Array.from({ length: 192 * 192 }, () => {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return seed >>> 24;
  });
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    gl.R8,
    192,
    192,
    0,
    gl.RED,
    gl.UNSIGNED_BYTE,
    noise,
  );
  gl.activeTexture(gl.TEXTURE1);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, stones);
  gl.activeTexture(gl.TEXTURE0);
  return {
    resize(w: number) {
      canvas.width = w;
      canvas.height = Math.round(w / 3.25);
      gl.viewport(0, 0, w, canvas.height);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        w,
        canvas.height,
        0,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        null,
      );
    },
    draw(x: number, y: number, strength: number, seconds: number) {
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform3f(pointer, x, y, strength);
      gl.uniform1f(time, seconds);
      gl.uniform1i(water, 0);
      gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
      // Reuse the lit, rotated letters as the reflection without a CPU readback.
      const bottom = Math.floor(canvas.height * 0.4);
      gl.copyTexSubImage2D(
        gl.TEXTURE_2D,
        0,
        0,
        bottom,
        0,
        bottom,
        canvas.width,
        canvas.height - bottom,
      );
      gl.uniform1i(water, 1);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose() {
      textures.forEach((texture) => gl.deleteTexture(texture));
      gl.deleteBuffer(vertices);
      gl.deleteBuffer(faces);
      gl.deleteProgram(program);
    },
  };
}
