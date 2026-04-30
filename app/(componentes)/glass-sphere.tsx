import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

export function initGlassSphere(container: HTMLElement, options?: { onLoad?: () => void }) {
  // 1. Scene setup
  const scene = new THREE.Scene();

  // 2. Camera setup
  const camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 100);
  camera.position.z = 4;

  // 3. Renderer setup
  const renderer = new THREE.WebGLRenderer({ 
    alpha: true, 
    antialias: true,
    powerPreference: "high-performance" // Fase 5: Forzar alto rendimiento
  });
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5)); // Fase 1: Limitar resolución para evitar lag en 4k
  container.appendChild(renderer.domElement);

  // 4. Lighting & Environment (Fase 4: HDRI estático para eliminar luces costosas)
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  pmremGenerator.compileEquirectangularShader();
  const environmentTexture = pmremGenerator.fromScene(new RoomEnvironment()).texture;
  scene.environment = environmentTexture;

  const ambientLight = new THREE.AmbientLight(0xffffff, 1.5);
  scene.add(ambientLight);

  const directionalLight = new THREE.DirectionalLight(0xffffff, 2);
  directionalLight.position.set(10, 10, 10);
  scene.add(directionalLight);

  // 5. Mesh & Material (Fase 1: Reducir detalle base)
  // De 128 (160k vértices) a 64 (~40k vértices), más que suficiente para shaders suaves
  const geometry = new THREE.IcosahedronGeometry(1.2, 64); 
  geometry.computeVertexNormals();

  const material = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    metalness: 0.1,
    roughness: 0.1,
    transmission: 1, // Glass-like transparency
    ior: 1.5,
    thickness: 0.5,
    clearcoat: 1,
    clearcoatRoughness: 0.1,
    transparent: true,
    side: THREE.DoubleSide
  });

  // Fase 2: Inyección de GLSL para mover la carga de CPU a GPU
  const customUniforms = {
    uTime: { value: 0 }
  };

  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = customUniforms.uTime;
    
    // Inyectar Simplex 3D Noise y funciones auxiliares en el Vertex Shader
    shader.vertexShader = `
      uniform float uTime;
      
      vec4 permute(vec4 x){return mod(((x*34.0)+1.0)*x, 289.0);}
      vec4 taylorInvSqrt(vec4 r){return 1.79284291400159 - 0.85373472095314 * r;}

      float snoise(vec3 v){ 
        const vec2  C = vec2(1.0/6.0, 1.0/3.0) ;
        const vec4  D = vec4(0.0, 0.5, 1.0, 2.0);

        vec3 i  = floor(v + dot(v, C.yyy) );
        vec3 x0 = v - i + dot(i, C.xxx) ;

        vec3 g = step(x0.yzx, x0.xyz);
        vec3 l = 1.0 - g;
        vec3 i1 = min( g.xyz, l.zxy );
        vec3 i2 = max( g.xyz, l.zxy );

        vec3 x1 = x0 - i1 + 1.0 * C.xxx;
        vec3 x2 = x0 - i2 + 2.0 * C.xxx;
        vec3 x3 = x0 - 1.0 + 3.0 * C.xxx;

        i = mod(i, 289.0 ); 
        vec4 p = permute( permute( permute( 
                   i.z + vec4(0.0, i1.z, i2.z, 1.0 ))
                 + i.y + vec4(0.0, i1.y, i2.y, 1.0 )) 
                 + i.x + vec4(0.0, i1.x, i2.x, 1.0 ));

        float n_ = 1.0/7.0; 
        vec3  ns = n_ * D.wyz - D.xzx;

        vec4 j = p - 49.0 * floor(p * ns.z *ns.z);  

        vec4 x_ = floor(j * ns.z);
        vec4 y_ = floor(j - 7.0 * x_ );    

        vec4 x = x_ *ns.x + ns.yyyy;
        vec4 y = y_ *ns.x + ns.yyyy;
        vec4 h = 1.0 - abs(x) - abs(y);

        vec4 b0 = vec4( x.xy, y.xy );
        vec4 b1 = vec4( x.zw, y.zw );

        vec4 s0 = floor(b0)*2.0 + 1.0;
        vec4 s1 = floor(b1)*2.0 + 1.0;
        vec4 sh = -step(h, vec4(0.0));

        vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy ;
        vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww ;

        vec3 p0 = vec3(a0.xy,h.x);
        vec3 p1 = vec3(a0.zw,h.y);
        vec3 p2 = vec3(a1.xy,h.z);
        vec3 p3 = vec3(a1.zw,h.w);

        vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2, p2), dot(p3,p3)));
        p0 *= norm.x;
        p1 *= norm.y;
        p2 *= norm.z;
        p3 *= norm.w;

        vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
        m = m * m;
        return 42.0 * dot( m*m, vec4( dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3) ) );
      }

      // Replicando la lógica de JS original en GLSL
      vec3 getDisplacement(vec3 pos) {
          float noise = snoise(pos * 0.8 + uTime * 0.2);
          return normalize(pos) * (1.2 + 0.3 * noise); 
      }
      
      vec3 getOrthogonal(vec3 v) {
          return abs(v.x) > abs(v.z) ? vec3(-v.y, v.x, 0.0) : vec3(0.0, -v.z, v.y);
      }
    ` + shader.vertexShader;

    // Calcular normales dinámicas mediante derivadas parciales de vértices vecinos (evita CPU recalcular normales)
    shader.vertexShader = shader.vertexShader.replace(
      '#include <beginnormal_vertex>',
      `
      vec3 displacedPos = getDisplacement(position);
      
      vec3 tangent = normalize(getOrthogonal(position));
      vec3 bitangent = normalize(cross(position, tangent));
      
      float eps = 0.01;
      vec3 p1 = getDisplacement(position + tangent * eps);
      vec3 p2 = getDisplacement(position + bitangent * eps);
      
      vec3 objectNormal = normalize(cross(p1 - displacedPos, p2 - displacedPos));
      `
    );

    // Reemplazar la posición del vértice final
    shader.vertexShader = shader.vertexShader.replace(
      '#include <begin_vertex>',
      `
      vec3 transformed = displacedPos;
      `
    );
  };

  const sphere = new THREE.Mesh(geometry, material);
  scene.add(sphere);

  // 6. Animation setup (¡Ya no requiere recorrer miles de vértices por frame!)
  const clock = new THREE.Clock();
  let animationFrameId: number;

  let hasLoaded = false;

  const animate = () => {
    animationFrameId = requestAnimationFrame(animate);

    const time = clock.getElapsedTime();
    
    // Simplemente enviamos el tiempo a la GPU
    customUniforms.uTime.value = time;

    // Automatic rotation
    sphere.rotation.y += 0.005;
    sphere.rotation.x += 0.002;

    renderer.render(scene, camera);

    if (!hasLoaded) {
      hasLoaded = true;
      if (options?.onLoad) {
        options.onLoad();
      }
    }
  };

  animate();

  // 7. Resize handler
  const handleResize = () => {
    if (!container) return;
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
  };

  window.addEventListener("resize", handleResize);

  // 8. Cleanup function
  return () => {
    window.removeEventListener("resize", handleResize);
    cancelAnimationFrame(animationFrameId);
    if (container.contains(renderer.domElement)) {
      container.removeChild(renderer.domElement);
    }
    geometry.dispose();
    material.dispose();
    environmentTexture.dispose();
    pmremGenerator.dispose();
    renderer.dispose();
  };
}
