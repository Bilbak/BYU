"use client";

import { useRef, useEffect, forwardRef, useImperativeHandle } from "react";
import * as THREE from "three";
import { PLANETS } from "@/lib/planets";

export interface UniverseSceneHandle {
  setScroll: (v: number) => void;
}

interface UniverseSceneProps {
  onPlanetClick?: (idx: number) => void;
}

const UniverseScene = forwardRef<UniverseSceneHandle, UniverseSceneProps>(
function UniverseScene({ onPlanetClick }, ref) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const scrollRef = useRef(0);
  const onPlanetClickRef = useRef(onPlanetClick);
  onPlanetClickRef.current = onPlanetClick;

  useImperativeHandle(ref, () => ({
    setScroll: (v: number) => { scrollRef.current = v; },
  }));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // ── Renderer ────────────────────────────────────────────────────────
    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.85;

    // ── Scene ────────────────────────────────────────────────────────────
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x010108);
    scene.fog = new THREE.FogExp2(0x010108, 0.004);

    // ── Camera ───────────────────────────────────────────────────────────
    const camera = new THREE.PerspectiveCamera(
      55,
      window.innerWidth / window.innerHeight,
      0.1,
      500,
    );
    camera.position.set(0, 3, 16);

    // ── Lights ───────────────────────────────────────────────────────────
    scene.add(new THREE.AmbientLight(0xffffff, 0.08));

    const coreLight = new THREE.PointLight(0x7c5cff, 80, 0, 2);
    coreLight.position.set(0, 0, 0);
    scene.add(coreLight);

    const sunLight = new THREE.PointLight(0xffffff, 15, 0, 2);
    sunLight.position.set(0, 20, 10);
    scene.add(sunLight);

    const tealLight = new THREE.PointLight(0x00d4aa, 25, 0, 2);
    tealLight.position.set(-20, -10, -80);
    scene.add(tealLight);

    const warmLight = new THREE.PointLight(0xff6b35, 20, 0, 2);
    warmLight.position.set(20, 10, -140);
    scene.add(warmLight);

    // ── Stars ─────────────────────────────────────────────────────────────
    const STAR_COUNT = 8000;
    const starPositions = new Float32Array(STAR_COUNT * 3);
    const starColors = new Float32Array(STAR_COUNT * 3);
    for (let i = 0; i < STAR_COUNT; i++) {
      const r = 100 + Math.random() * 200;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      starPositions[i * 3]     = r * Math.sin(phi) * Math.cos(theta);
      starPositions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) - 80;
      starPositions[i * 3 + 2] = r * Math.cos(phi) - 80;
      const h = Math.random();
      if (h < 0.7) {
        starColors[i * 3] = 0.9 + Math.random() * 0.1;
        starColors[i * 3 + 1] = 0.9 + Math.random() * 0.1;
        starColors[i * 3 + 2] = 1.0;
      } else if (h < 0.85) {
        starColors[i * 3] = 0.7 + Math.random() * 0.2;
        starColors[i * 3 + 1] = 0.8 + Math.random() * 0.2;
        starColors[i * 3 + 2] = 1.0;
      } else {
        starColors[i * 3] = 1.0;
        starColors[i * 3 + 1] = 0.95;
        starColors[i * 3 + 2] = 0.8 + Math.random() * 0.2;
      }
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
    starGeo.setAttribute("color", new THREE.BufferAttribute(starColors, 3));
    const starMat = new THREE.PointsMaterial({
      size: 0.45,
      sizeAttenuation: true,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
    });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // ── Nebula clouds ─────────────────────────────────────────────────────
    const NEBULA_COLORS = [0x3d1a78, 0x1a3a5f, 0x1a4a3a, 0x4a1a1a, 0x1a1a4a];
    const nebulaSeed = [
      [-22, 4, -30], [18, -6, -55], [-30, 8, -75], [25, -12, -95],
      [-15, 10, -115], [30, 5, -135], [-25, -8, -150], [20, 12, -168],
      [-18, -5, -45], [10, 8, -100], [-28, 3, -125], [22, -9, -160],
    ] as [number, number, number][];
    const nebulaSizes = [9, 14, 11, 16, 10, 13, 12, 8, 15, 11, 13, 10];

    nebulaSeed.forEach((pos, i) => {
      const geo = new THREE.SphereGeometry(nebulaSizes[i], 8, 8);
      const mat = new THREE.MeshBasicMaterial({
        color: NEBULA_COLORS[i % NEBULA_COLORS.length],
        transparent: true,
        opacity: 0.03 + (i % 3) * 0.015,
        side: THREE.BackSide,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(...pos);
      scene.add(mesh);
    });

    // ── Planets ───────────────────────────────────────────────────────────
    const planetGroups: Array<{
      group: THREE.Group;
      coreMesh: THREE.Mesh;
      atmoMesh: THREE.Mesh;
      rotSpeed: number;
    }> = [];

    PLANETS.forEach((p) => {
      const group = new THREE.Group();
      group.position.set(p.position[0], p.position[1], p.position[2]);

      // Core
      const coreMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(p.color),
        emissive: new THREE.Color(p.emissive),
        emissiveIntensity: p.emissiveIntensity,
        roughness: p.roughness,
        metalness: p.metalness,
      });
      const coreMesh = new THREE.Mesh(
        new THREE.SphereGeometry(p.radius, 64, 64),
        coreMat,
      );
      group.add(coreMesh);

      // Atmosphere inner
      const atmoMesh = new THREE.Mesh(
        new THREE.SphereGeometry(p.radius * 1.12, 32, 32),
        new THREE.MeshBasicMaterial({
          color: new THREE.Color(p.atmosphereColor),
          transparent: true,
          opacity: p.atmosphereOpacity,
          side: THREE.BackSide,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      );
      group.add(atmoMesh);

      // Atmosphere outer glow
      group.add(
        Object.assign(
          new THREE.Mesh(
            new THREE.SphereGeometry(p.radius * 1.4, 32, 32),
            new THREE.MeshBasicMaterial({
              color: new THREE.Color(p.atmosphereColor),
              transparent: true,
              opacity: p.atmosphereOpacity * 0.28,
              side: THREE.BackSide,
              blending: THREE.AdditiveBlending,
              depthWrite: false,
            }),
          ),
        ),
      );

      // Rings
      if (p.rings && "ringColor" in p) {
        const ringColor = (p as { ringColor: string }).ringColor;
        const ringOpacity = (p as { ringOpacity: number }).ringOpacity;
        const inner = p.radius * 1.5;
        const outer = p.radius * 2.6;

        const ringGroup = new THREE.Group();
        ringGroup.rotation.x = Math.PI / 6;
        ringGroup.rotation.y = Math.PI / 12;

        const mainRing = new THREE.Mesh(
          new THREE.RingGeometry(inner, outer, 64),
          new THREE.MeshBasicMaterial({
            color: new THREE.Color(ringColor),
            transparent: true,
            opacity: ringOpacity,
            side: THREE.DoubleSide,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          }),
        );
        ringGroup.add(mainRing);

        const thinRing = new THREE.Mesh(
          new THREE.RingGeometry(inner * 0.85, inner * 0.9, 64),
          new THREE.MeshBasicMaterial({
            color: new THREE.Color(ringColor),
            transparent: true,
            opacity: 0.5,
            side: THREE.DoubleSide,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          }),
        );
        ringGroup.add(thinRing);
        group.add(ringGroup);
      }

      scene.add(group);
      planetGroups.push({ group, coreMesh, atmoMesh, rotSpeed: p.rotationSpeed });
    });

    // ── Camera path ────────────────────────────────────────────────────────
    const total = PLANETS.length - 1;
    const cameraStops = PLANETS.map((p, i) => ({
      pos: i === 0
        ? new THREE.Vector3(0, 3, 16)
        : new THREE.Vector3(
            p.position[0] * 0.45,
            p.position[1] * 0.5 + 2,
            p.position[2] + p.radius * 3.5,
          ),
      look: new THREE.Vector3(p.position[0], p.position[1], p.position[2]),
    }));

    const camPos  = new THREE.Vector3(0, 3, 16);
    const camLook = new THREE.Vector3(0, 0, 0);
    const tgtPos  = new THREE.Vector3(0, 3, 16);
    const tgtLook = new THREE.Vector3(0, 0, 0);

    // ── Drag / click interaction ───────────────────────────────────────────
    let dragging = false;
    let dragIdx = -1;
    let lastX = 0, lastY = 0;
    let downX = 0, downY = 0;
    let hasDragged = false;

    const onPointerDown = (e: PointerEvent) => {
      dragging = true;
      hasDragged = false;
      downX = lastX = e.clientX;
      downY = lastY = e.clientY;
      dragIdx = Math.round(scrollRef.current * total);
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!dragging || dragIdx < 0) return;
      const mdx = e.clientX - downX;
      const mdy = e.clientY - downY;
      if (Math.sqrt(mdx * mdx + mdy * mdy) > 6) hasDragged = true;
      if (!hasDragged) return;
      const dx = (e.clientX - lastX) * 0.008;
      const dy = (e.clientY - lastY) * 0.008;
      const pg = planetGroups[dragIdx];
      if (pg) {
        pg.coreMesh.rotation.y += dx;
        pg.coreMesh.rotation.x += dy;
      }
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onPointerUp = () => {
      if (!hasDragged && dragIdx >= 0) {
        onPlanetClickRef.current?.(dragIdx);
      }
      dragging = false;
    };

    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerup", onPointerUp);
    canvas.addEventListener("pointerleave", onPointerUp);

    // ── Resize ─────────────────────────────────────────────────────────────
    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener("resize", onResize);

    // ── Animation loop ─────────────────────────────────────────────────────
    let rafId = 0;
    let time = 0;

    const tick = () => {
      rafId = requestAnimationFrame(tick);
      time += 0.016;

      // Camera interpolation
      const raw = scrollRef.current;
      const idx  = Math.min(Math.floor(raw * total), total - 1);
      const frac = raw * total - idx;
      const next = Math.min(idx + 1, total);

      tgtPos.lerpVectors(cameraStops[idx].pos, cameraStops[next].pos, frac);
      tgtLook.lerpVectors(cameraStops[idx].look, cameraStops[next].look, frac);

      camPos.lerp(tgtPos, 0.06);
      camLook.lerp(tgtLook, 0.06);
      camera.position.copy(camPos);
      camera.lookAt(camLook);

      // Planet rotation
      planetGroups.forEach(({ coreMesh, atmoMesh, rotSpeed }, i) => {
        if (!dragging || dragIdx !== i) {
          coreMesh.rotation.y += rotSpeed;
        }
        atmoMesh.rotation.y -= rotSpeed * 0.3;
      });

      // Stars slow drift
      stars.rotation.y = time * 0.002;

      renderer.render(scene, camera);
    };
    tick();

    return () => {
      cancelAnimationFrame(rafId);
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointerleave", onPointerUp);
      window.removeEventListener("resize", onResize);
      renderer.dispose();
      scene.clear();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{ display: "block", width: "100%", height: "100%" }}
    />
  );
});

export default UniverseScene;
