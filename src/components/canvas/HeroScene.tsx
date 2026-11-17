"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

const ORB_DATA = [
  { pos: [2.5, 0.5, -1] as [number, number, number],    scale: 0.35, color: "#7C5CFF", speed: 0.7 },
  { pos: [-2.8, -0.8, -0.5] as [number, number, number], scale: 0.25, color: "#00D4AA", speed: 0.5 },
  { pos: [0.5, 2.2, -2] as [number, number, number],    scale: 0.18, color: "#9B82FF", speed: 0.9 },
  { pos: [-1.5, 1.8, 0.5] as [number, number, number],  scale: 0.14, color: "#00C8FF", speed: 1.1 },
  { pos: [3.2, -1.5, 0] as [number, number, number],    scale: 0.2,  color: "#FFB940", speed: 0.6 },
];

export default function HeroScene() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(canvas.offsetWidth, canvas.offsetHeight);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, canvas.offsetWidth / canvas.offsetHeight, 0.1, 100);
    camera.position.set(0, 0, 7);

    // Lights
    scene.add(new THREE.AmbientLight(0xffffff, 0.1));
    const vLight = new THREE.PointLight(0x7c5cff, 2);
    vLight.position.set(5, 5, 5);
    scene.add(vLight);
    const tLight = new THREE.PointLight(0x00d4aa, 1.5);
    tLight.position.set(-5, -3, -5);
    scene.add(tLight);
    const bLight = new THREE.PointLight(0x00c8ff, 0.8);
    bLight.position.set(0, -5, 3);
    scene.add(bLight);

    // Particle sphere
    const COUNT = 2500;
    const positions = new Float32Array(COUNT * 3);
    const colors = new Float32Array(COUNT * 3);
    const violet = new THREE.Color("#7C5CFF");
    const teal   = new THREE.Color("#00D4AA");
    const white  = new THREE.Color("#A8B0D0");
    for (let i = 0; i < COUNT; i++) {
      const r = 2.5 + Math.random() * 3.5;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3]     = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);
      const mix = Math.random();
      const c = mix < 0.5
        ? violet.clone().lerp(teal, mix * 2)
        : teal.clone().lerp(white, (mix - 0.5) * 2);
      colors[i * 3] = c.r; colors[i * 3 + 1] = c.g; colors[i * 3 + 2] = c.b;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    pGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    const particles = new THREE.Points(pGeo, new THREE.PointsMaterial({
      size: 0.05,
      sizeAttenuation: true,
      vertexColors: true,
      transparent: true,
      opacity: 0.7,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }));
    scene.add(particles);

    // Floating orbs
    const orbMeshes = ORB_DATA.map((orb) => {
      const mesh = new THREE.Mesh(
        new THREE.IcosahedronGeometry(orb.scale, 1),
        new THREE.MeshStandardMaterial({
          color: orb.color,
          wireframe: true,
          transparent: true,
          opacity: 0.35,
          emissive: new THREE.Color(orb.color),
          emissiveIntensity: 0.3,
        }),
      );
      mesh.position.set(...orb.pos);
      scene.add(mesh);
      return mesh;
    });

    // Mouse parallax
    const mouse = { x: 0, y: 0 };
    const camTarget = { x: 0, y: 0 };
    const onMouseMove = (e: MouseEvent) => {
      mouse.x = (e.clientX / window.innerWidth - 0.5) * 2;
      mouse.y = -(e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("mousemove", onMouseMove);

    const onResize = () => {
      camera.aspect = canvas.offsetWidth / canvas.offsetHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(canvas.offsetWidth, canvas.offsetHeight);
    };
    window.addEventListener("resize", onResize);

    let rafId = 0;
    let elapsed = 0;
    const tick = () => {
      rafId = requestAnimationFrame(tick);
      elapsed += 0.016;

      particles.rotation.y = elapsed * 0.04;
      particles.rotation.x = elapsed * 0.015;

      orbMeshes.forEach((mesh, i) => {
        const orb = ORB_DATA[i];
        mesh.position.y = orb.pos[1] + Math.sin(elapsed * orb.speed + i) * 0.15;
        mesh.rotation.x = elapsed * 0.3;
        mesh.rotation.z = elapsed * 0.2;
      });

      camTarget.x += (mouse.x * 0.4 - camTarget.x) * 0.04;
      camTarget.y += (mouse.y * 0.3 - camTarget.y) * 0.04;
      camera.position.x = camTarget.x;
      camera.position.y = camTarget.y;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
    };
    tick();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("resize", onResize);
      renderer.dispose();
      scene.clear();
    };
  }, []);

  return (
    <div className="absolute inset-0 z-0" aria-hidden="true">
      <canvas ref={canvasRef} style={{ display: "block", width: "100%", height: "100%" }} />
    </div>
  );
}
