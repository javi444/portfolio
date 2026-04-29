import * as THREE from "three";
import { createNoise3D } from "simplex-noise";

export function initGlassSphere(container: HTMLElement) {
  // 1. Scene setup
  const scene = new THREE.Scene();

  // 2. Camera setup
  const camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 100);
  camera.position.z = 4;

  // 3. Renderer setup
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  container.appendChild(renderer.domElement);

  // 4. Lighting (Simulating a studio environment)
  const ambientLight = new THREE.AmbientLight(0xffffff, 1.5);
  scene.add(ambientLight);

  const directionalLight = new THREE.DirectionalLight(0xffffff, 2);
  directionalLight.position.set(10, 10, 10);
  scene.add(directionalLight);

  // Adding some colored point lights to simulate environment reflections
  const light1 = new THREE.PointLight(0xffffff, 4, 20);
  light1.position.set(0, 5, -9);
  scene.add(light1);

  const light2 = new THREE.PointLight(0xffffff, 2, 20);
  light2.position.set(-5, 1, -1);
  scene.add(light2);

  const light3 = new THREE.PointLight(0xffffff, 2, 20);
  light3.position.set(10, 1, 0);
  scene.add(light3);

  // 5. Mesh & Material
  const geometry = new THREE.IcosahedronGeometry(1.2, 128);
  geometry.computeVertexNormals();

  // Store original positions for calculating displacement
  const originalPositions = geometry.attributes.position.clone();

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

  const sphere = new THREE.Mesh(geometry, material);
  scene.add(sphere);

  // 6. Animation setup
  const noise3D = createNoise3D();
  const clock = new THREE.Clock();
  let animationFrameId: number;

  const animate = () => {
    animationFrameId = requestAnimationFrame(animate);

    const time = clock.getElapsedTime();

    // Automatic rotation
    sphere.rotation.y += 0.005;
    sphere.rotation.x += 0.002;

    // Displacement
    const positionAttribute = geometry.attributes.position;
    const vertex = new THREE.Vector3();

    for (let i = 0; i < positionAttribute.count; i++) {
      vertex.fromBufferAttribute(originalPositions, i);

      const noise = noise3D(
        vertex.x * 0.8 + time * 0.2,
        vertex.y * 0.8 + time * 0.3,
        vertex.z * 0.8 + time * 0.2
      );

      const displacement = 0.3 * noise;
      vertex.normalize().multiplyScalar(1.2 + displacement);

      positionAttribute.setXYZ(i, vertex.x, vertex.y, vertex.z);
    }

    positionAttribute.needsUpdate = true;
    geometry.computeVertexNormals();

    renderer.render(scene, camera);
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
    renderer.dispose();
  };
}
