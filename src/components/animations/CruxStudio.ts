import {
  Color, LinearMipmapLinearFilter, Mesh, MeshStandardMaterial, PerspectiveCamera,
  PlaneGeometry, Scene, ShaderMaterial, Vector2, WebGLRenderer, WebGLRenderTarget,
} from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

// Lighting is calculated in the stationary case's coordinate system (+Z is front).
// The camera orbits the case, so a moving reflection stays on its physical surface.
const surfaceVertex = `
  varying vec3 p, n, emission;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.);
    p = world.xyz;
    n = normalize(mat3(modelMatrix) * normal);
    #ifdef USE_COLOR
      emission = color;
    #else
      emission = vec3(0.);
    #endif
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const surfaceFragment = `
  varying vec3 p, n, emission;
  uniform vec3 pigment;
  uniform float studio, roughness, panel, pilot, floorPlane, front;
  const vec3 rose = vec3(1., .023, .26);

  float square(float x) { return x*x; }
  float grain(vec3 v) {
    vec3 q = fract(v * vec3(.1031,.1030,.0973));
    q += dot(q, q.yzx + 33.33);
    return fract((q.x+q.y)*q.z) - .5;
  }
  float spill(float distance, float range) {
    return 1. / (1. + square(distance / range));
  }
  void main(){
    float y = p.y - .054;
    float x = abs(p.x);
    float z = abs(p.z);
    vec3 N = normalize(n);
    vec3 V = normalize(cameraPosition - p);
    #ifdef USE_COLOR
      // Only the emitters write to alpha. It supplies a clean bloom mask even
      // when bright metal edges or the camera catch the studio lights.
      // The model carries the original pink gradient in linear vertex colors.
      vec3 strip = sRGBTransferOETF(vec4(emission, 1.)).rgb * max(front, studio);
      gl_FragColor = vec4(strip, strip.r * .48);
      return;
    #endif
    if (floorPlane > .5) {
      float ground = length(vec2(max(x-.077,0.), max(z-.213,0.)));
      float pool = spill(x-.06,.032) * spill(z,.146);
      float shadow = smoothstep(.0,.042,ground);
      vec3 c = vec3(.05, .05, .055) * exp(-5.*ground)
             + rose * .36 * pool;
      gl_FragColor = vec4(c * shadow * studio, 0.);
      return;
    }

    // Long softboxes and narrow edge lights reflected by satin graphite.
    vec3 R = reflect(-V,N);
    float finish = .12 + .63*roughness;
    float key = max(0.,dot(N, normalize(vec3(-.34,.42,.28) - p)));
    float rim = max(0.,dot(N, normalize(vec3(.26,.43,-.42) - p)));
    float spec = exp(-square((R.x - .33 + p.y*.98)/finish)
                     -square((R.y - .26 + p.y*1.24)/finish));
    float grazing = pow(1.-max(0.,dot(V,N)), 4.);
    float edge = pow(max(0.,dot(R,normalize(vec3(-.86,.42,-.32)))),16.)
               + pow(max(0.,dot(R,normalize(vec3(.43,.81,.39)))),12.);
    float speckle = grain(floor(p * 3100.));
    float shade = .29 + .94*key + .56*rim;
    vec3 satin = pigment * shade * vec3(.985,.988,1.);
    float bevel = 1.-pow(max(max(abs(N.x),abs(N.y)),abs(N.z)),12.);
    float softbox = exp(-square((R.z + .68 - .85*p.z)/finish)
                        -square((R.y - .27 + p.y*1.82)/finish));
    float glint = .38*bevel*max(0., dot(N,normalize(vec3(-.6,.78,.19))));
    satin += (.155*spec + .11*softbox + .46*edge + .12*grazing + glint) * vec3(.94,.965,1.);
    satin *= 1. + speckle * (.06 + panel*.09);

    // Block light in recessed joints and underneath the enclosure.
    float gap = max(1.-smoothstep(.003,.015,abs(y)),1.-smoothstep(.011,.024,x));
    float cavity = (1.-smoothstep(.204,.212,z))*(1.-smoothstep(.068,.075,x));
    satin *= 1. - .72*gap*cavity;
    if(p.y < -.236) satin *= .23 + .70*smoothstep(.15,.216,z);
    float face = smoothstep(.19,.208,z);
    float vertical = spill(x,.009)*face * (1.-smoothstep(.15,.235,abs(p.y)));
    float horizontal = spill(y,.006) * (face * (1.-smoothstep(.038,.08,x))
                      + .46*smoothstep(.085,.204,p.z)*smoothstep(.066,.075,x));
    float crown = spill(x,.009)*smoothstep(.221,.236,p.y);
    float foot = spill(x-.055,.014) * spill(p.y+.253,.022) * (1.-smoothstep(.135,.216,z));
    float bounce = vertical + horizontal + crown + foot;
    satin += rose * (.49 * bounce) * (1. + .45*grazing);
    gl_FragColor = vec4(studio * mix(satin, vec3(.98,.95,.98),pilot), 0.);
  }
`;

// Mip levels give the light both a tight luminous edge and a wider optical halo.
const bloomFragment = `
  varying vec2 vUv;
  uniform sampler2D frame;
  uniform float lod;
  float halo(float level) {
    vec2 offset = exp2(level) / vec2(textureSize(frame, 0)) * .45;
    return .25 * (textureLod(frame,vUv + offset,level).a
                + textureLod(frame,vUv - offset,level).a
                + textureLod(frame,vUv + vec2(offset.x,-offset.y),level).a
                + textureLod(frame,vUv - vec2(offset.x,-offset.y),level).a);
  }
  void main() {
    vec4 pixel = texture(frame, vUv);
    float glow = .57*halo(lod) + .95*halo(lod+1.65) + .76*halo(lod+3.);
    gl_FragColor = vec4(pixel.rgb + vec3(1.,.085,.48)*glow, 1.);
  }
`;

export async function createStudio(canvas: HTMLCanvasElement, bytes: ArrayBuffer) {
  const { scene } = await new GLTFLoader().parseAsync(bytes, "");
  const renderer = new WebGLRenderer({ canvas, alpha: false });
  const target = new WebGLRenderTarget(1, 1, {
    samples: 4,
    generateMipmaps: true,
    minFilter: LinearMipmapLinearFilter,
  });
  const studio = { value: 0 };
  const lod = { value: 2 };
  const camera = new PerspectiveCamera(15, 1, .1, 12);
  const leds = scene.getObjectByName("FrontLED")!;
  const floor = new Mesh(new PlaneGeometry(4, 4), new MeshStandardMaterial());
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -.276;
  scene.add(floor);
  scene.traverse(mesh => {
    if (!(mesh instanceof Mesh)) return;
    const source = mesh.material;
    const pigment = new Color().copy(source.color).convertLinearToSRGB();
    mesh.material = new ShaderMaterial({
      vertexShader: surfaceVertex,
      fragmentShader: surfaceFragment,
      vertexColors: source.vertexColors,
      uniforms: {
        studio,
        pigment: { value: pigment },
        panel: { value: Number(source.name === "Bead-blasted graphite") },
        pilot: { value: Number(source.name === "Status light") },
        front: { value: Number(mesh.parent === leds) },
        roughness: { value: source.roughness ?? .4 },
        floorPlane: { value: Number(mesh === floor) },
      },
    });
    source.dispose();
  });
  const pass = new Scene();
  const screen = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({
    uniforms: { frame: { value: target.texture }, lod },
    vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }",
    fragmentShader: bloomFragment,
    depthTest: false,
    depthWrite: false,
  }));
  screen.frustumCulled = false;
  pass.add(screen);
  const size = new Vector2();

  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    const scale = Math.min(devicePixelRatio, 2, 1440/Math.max(w,h));
    renderer.setSize(Math.round(w*scale), Math.round(h*scale), false);
    renderer.getSize(size);
    target.setSize(size.x, size.y);
    lod.value = Math.max(1, Math.log2(size.y/190));
    camera.aspect = w/h;
    camera.updateProjectionMatrix();
  }

  function draw(yaw: number, pitch: number, light: number, zoom = 1) {
    studio.value = light;
    for (const part of leds.parent!.children) part.visible = part === leds || light > 0;
    floor.visible = light > 0;
    const width = Math.abs(Math.cos(yaw))*.155 + Math.abs(Math.sin(yaw))*.426;
    const height = Math.max(.61 + .15*light, (width+.055)/camera.aspect);
    const distance = (height / (2 * Math.tan(Math.PI/24)) + .204) / zoom;
    const center = -.018*light;
    camera.position.setFromSphericalCoords(distance, Math.PI/2-pitch, -yaw);
    camera.position.y += center;
    camera.lookAt(0,center,0);
    renderer.setRenderTarget(target);
    renderer.setClearColor(0,0);
    renderer.render(scene,camera);
    renderer.setRenderTarget(null);
    renderer.render(pass,camera);
  }

  function dispose() {
    for (const root of [scene, pass]) root.traverse(mesh => {
      if (mesh instanceof Mesh) {
        mesh.geometry.dispose();
        mesh.material.dispose();
      }
    });
    target.dispose();
    renderer.dispose();
  }
  resize();
  return { draw, resize, dispose };
}
