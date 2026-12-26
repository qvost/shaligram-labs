import { createProgram } from "./webgl";

// The river illustration and this relief share a height field. RG stores its
// surface normals, B its mineral pattern and A the height in units of 1.32.
const cells = 112;
const vertex = `#version 300 es
uniform sampler2D relief;
uniform mat3 rotation;
uniform float scale;
out vec2 uv;
out float side;
void main() {
  const int stride = ${cells + 1};
  uv = vec2(gl_VertexID % stride, gl_VertexID / stride) / float(stride - 1);
  side = gl_InstanceID == 0 ? 1. : -1.;
  float height = textureLod(relief, uv, 0.).a;
  vec3 p = rotation * vec3(2. * uv - 1., side * height * .96);
  gl_Position = vec4(p.xy * vec2(scale, -scale), -.7 * p.z, 1.);
}`;

const fragment = `#version 300 es
precision highp float;
uniform sampler2D relief;
uniform mat3 rotation;
uniform vec2 light;
in vec2 uv;
in float side;
out vec4 color;
void main() {
  vec4 rock = texture(relief, uv);
  if (rock.a < .018) discard;
  vec2 slope = (rock.rg * 255. - 128.) / 127.;
  float z = sqrt(max(.001, 1. - dot(slope, slope)));
  vec3 n = rotation * normalize(vec3(slope * .75, side * z));
  vec3 key = normalize(vec3(-.62, -.69, .37));
  vec3 lamp = normalize(vec3(light, .72));
  float diffuse = max(0., dot(n, key));
  float fill = max(0., dot(n, lamp));
  float gloss = max(0., dot(n, normalize(lamp + vec3(0., 0., 1.))));
  float spec = pow(gloss, 28.) + .45 * pow(gloss, 124.);
  float rim = pow(max(0., dot(n, vec3(.76, .62, -.12))), 3.);
  float mineral = max(0., rock.b - .11);
  float lit = .035 + .23 * diffuse + .12 * fill + mineral * (.52 + .5 * diffuse + .38 * fill);
  vec3 stone = vec3(.82, .95, 1.) * lit + vec3(.0, .025, .137 + .092 * fill);
  stone += vec3(.12, .32, .78) * rim + vec3(.8, .92, 1.) * spec * (.3 + mineral);
  color = vec4(stone, 1.);
}`;

export function createRiverStone(
  canvas: HTMLCanvasElement,
  image: HTMLImageElement,
) {
  const context = createProgram(canvas, vertex, fragment);
  if (!context) return;
  const { gl, program } = context;
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
  gl.generateMipmap(gl.TEXTURE_2D);

  // One triangle strip per row, with fixed-index restart. The second instance
  // closes the back of the stone so the far edge stays solid as it turns.
  const stride = cells + 1;
  const indices = new Uint16Array(cells * (stride * 2 + 1));
  let index = 0;
  for (let row = 0; row < cells; row++) {
    for (let col = 0; col <= cells; col++) {
      indices[index++] = row * stride + col;
      indices[index++] = (row + 1) * stride + col;
    }
    indices[index++] = 0xffff;
  }
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
  const rotation = gl.getUniformLocation(program, "rotation");
  const light = gl.getUniformLocation(program, "light");
  const scale = gl.getUniformLocation(program, "scale");
  return {
    draw(x: number, y: number, amount: number) {
      const a = -x * 0.46,
        b = -y * 0.34;
      const ca = Math.cos(a),
        sa = Math.sin(a);
      const cb = Math.cos(b),
        sb = Math.sin(b);
      gl.uniformMatrix3fv(rotation, false, [
        ca,
        -sa * sb,
        -sa * cb,
        0,
        cb,
        -sb,
        sa,
        ca * sb,
        ca * cb,
      ]);
      gl.uniform2f(light, x * 1.45 - 0.28, y * 1.25 - 0.52);
      gl.uniform1f(scale, (26 / 30) * (1 + 0.09 * amount));
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.drawElementsInstanced(
        gl.TRIANGLE_STRIP,
        indices.length,
        gl.UNSIGNED_SHORT,
        0,
        2,
      );
    },
    dispose() {
      gl.deleteBuffer(buffer);
      gl.deleteTexture(texture);
      gl.deleteProgram(program);
    },
  };
}
