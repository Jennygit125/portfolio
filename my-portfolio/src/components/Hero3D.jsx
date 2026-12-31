import { useEffect, useMemo, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { Environment, Lightformer, PerspectiveCamera } from "@react-three/drei";
import * as THREE from "three";
import { cssRgbToColor, damp } from "@/lib/util";

/* ------------------------------------------------------------------ */
/*  Theme detection                                                    */
/* ------------------------------------------------------------------ */

const readDark = () =>
  typeof document !== "undefined" && document.documentElement.classList.contains("dark");

/* ------------------------------------------------------------------ */
/*  Pure three.js objects (animated outside React's render phase)      */
/* ------------------------------------------------------------------ */

const createScene = (colors) => {
  const root = new THREE.Group();

  // Core shell — glossy glass.
  const shell = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.3, 20),
    new THREE.MeshPhysicalMaterial({
      color: colors.shell,
      roughness: 0.08,
      metalness: 0.35,
      clearcoat: 1,
      clearcoatRoughness: 0.07,
      emissive: colors.shell,
      emissiveIntensity: 0.1,
    }),
  );
  shell.castShadow = true;
  root.add(shell);

  // Inner glowing core.
  const core = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.66, 8),
    new THREE.MeshBasicMaterial({ color: colors.core, transparent: true, opacity: 0.92 }),
  );
  root.add(core);

  // Wireframe cage around the core.
  const cage = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.74, 1),
    new THREE.MeshBasicMaterial({
      color: colors.wire,
      wireframe: true,
      transparent: true,
      opacity: 0.28,
    }),
  );
  root.add(cage);

  // Floating shards — pointed crystals (octahedra scaled long).
  const shardGeometry = new THREE.OctahedronGeometry(0.17, 0);
  shardGeometry.scale(0.75, 2.1, 0.75);
  const shardMaterial = new THREE.MeshPhysicalMaterial({
    color: colors.accent,
    roughness: 0.12,
    metalness: 0.5,
    clearcoat: 1,
    clearcoatRoughness: 0.1,
    emissive: colors.accent,
    emissiveIntensity: 0.35,
    flatShading: true,
  });
  const shards = [];
  for (let i = 0; i < 11; i += 1) {
    const shard = new THREE.Mesh(shardGeometry, shardMaterial);
    const angle = (i / 11) * Math.PI * 2;
    const radius = 2.15 + (i % 3) * 0.32;
    shard.position.set(
      Math.cos(angle) * radius,
      Math.sin(angle * 1.7) * 1.05,
      Math.sin(angle) * radius * 0.55,
    );
    shard.scale.setScalar(0.6 + (i % 4) * 0.16);
    shard.rotation.set(i, i * 0.7, i * 0.35);
    shards.push(shard);
    root.add(shard);
  }

  // Orbiting beads.
  const beadGeometry = new THREE.SphereGeometry(0.085, 20, 20);
  const beadMaterial = new THREE.MeshPhysicalMaterial({
    color: colors.bead,
    roughness: 0.12,
    metalness: 0.3,
    clearcoat: 1,
    emissive: colors.bead,
    emissiveIntensity: 0.55,
  });
  const beads = [];
  for (let i = 0; i < 14; i += 1) {
    const bead = new THREE.Mesh(beadGeometry, beadMaterial);
    const angle = (i / 14) * Math.PI * 2;
    const y = 1.65 * Math.sin(angle * 2.3);
    const radius = Math.sqrt(Math.max(0, 2.15 * 2.15 - y * y));
    bead.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius * 0.65 - 0.2);
    bead.userData = { angle, radius, y };
    beads.push(bead);
    root.add(bead);
  }

  const orbit = new THREE.Group();
  root.add(orbit);

  const pointer = { x: 0, y: 0 };
  const smooth = { x: 0, y: 0 };

  root.userData.update = (time, delta) => {
    shell.rotation.y += delta * 0.18;
    shell.rotation.x = Math.sin(time * 0.35) * 0.08;

    core.rotation.y -= delta * 0.4;
    core.rotation.x += delta * 0.25;

    cage.rotation.y += delta * 0.06;
    cage.rotation.z = Math.sin(time * 0.5) * 0.15;

    shards.forEach((shard, index) => {
      shard.rotation.y += delta * (0.25 + index * 0.03);
      shard.rotation.x += delta * 0.12;
      shard.position.y = Math.sin(time * 1.2 + index * 0.8) * 0.25 + Math.sin(index * 2.1) * 1.05;
    });

    beads.forEach((bead) => {
      bead.userData.angle -= delta * 0.35;
      const angle = bead.userData.angle;
      const radius = bead.userData.radius;
      bead.position.x = Math.cos(angle) * radius;
      bead.position.z = Math.sin(angle) * radius * 0.65 - 0.2;
      bead.position.y = bead.userData.y + Math.sin(time * 1.4 + angle) * 0.12;
    });

    smooth.x = damp(smooth.x, pointer.x, 4, delta);
    smooth.y = damp(smooth.y, pointer.y, 4, delta);
    root.rotation.y = smooth.x * 0.4;
    root.rotation.x = smooth.y * 0.22;

    root.position.y = Math.sin(time * 1.05) * 0.12;
  };

  root.userData.setColors = (next) => {
    shell.material.color.set(next.shell);
    shell.material.emissive.set(next.shell);
    core.material.color.set(next.core);
    cage.material.color.set(next.wire);
    shardMaterial.color.set(next.accent);
    shardMaterial.emissive.set(next.accent);
    beadMaterial.color.set(next.bead);
    beadMaterial.emissive.set(next.bead);
  };

  root.userData.pointer = pointer;

  return root;
};

/* ------------------------------------------------------------------ */
/*  WebGL bridge                                                       */
/* ------------------------------------------------------------------ */

const SceneGroup = ({ colors }) => {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const scene = useMemo(() => createScene(colors), []);
  const pointer = scene.userData.pointer;

  useEffect(() => {
    scene.userData.setColors(colors);
  }, [scene, colors]);

  useEffect(() => {
    const listener = (event) => {
      if (!(event.target instanceof Element)) return;
      const rect = event.target.closest(".hero-3d")?.getBoundingClientRect();
      if (!rect) return;
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = ((event.clientY - rect.top) / rect.height) * 2 - 1;
    };

    window.addEventListener("pointermove", listener, { passive: true });
    return () => window.removeEventListener("pointermove", listener);
  }, [pointer]);

  useEffect(() => {
    let raf = 0;
    let last = 0;
    const tick = (now) => {
      const delta = last ? Math.min((now - last) / 1000, 0.05) : 0.016;
      last = now;
      scene.userData.update(now / 1000, delta);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      const geometries = new Set();
      const materials = new Set();
      scene.traverse((child) => {
        if (child.isMesh) {
          geometries.add(child.geometry);
          materials.add(child.material);
        }
      });
      geometries.forEach((geometry) => geometry.dispose());
      materials.forEach((material) => material.dispose());
    };
  }, [scene]);

  return (
    <>
      <PerspectiveCamera makeDefault position={[0, 0.55, 8.2]} fov={30} near={0.1} far={50} />
      <primitive object={scene} />

      <ambientLight intensity={0.4} />
      <directionalLight position={[4, 6, 5]} intensity={1.9} castShadow />
      <directionalLight position={[-5, -2, -4]} intensity={0.75} color={colors.fill} />
      <pointLight position={[0, 0.5, 3.6]} intensity={8} distance={11} color={colors.accent} />

      <Environment resolution={64} frames={1}>
        <Lightformer form="rect" intensity={2.8} position={[4, 4, 5]} scale={[4, 4, 1]} color={colors.key} />
        <Lightformer form="rect" intensity={1.6} position={[-4, -2, 4]} scale={[5, 5, 1]} color={colors.fill} />
        <Lightformer form="ring" intensity={2.4} position={[0, 5, -5]} scale={[3, 3, 1]} color={colors.cool} />
        <Lightformer form="rect" intensity={1.2} position={[0, -4, -4]} scale={[5, 3, 1]} color={colors.rim} />
      </Environment>
    </>
  );
};

/* ------------------------------------------------------------------ */
/*  Public component                                                   */
/* ------------------------------------------------------------------ */

const buildColors = (isDark) => {
  const basePrimary = cssRgbToColor("--primary");
  const foreground = cssRgbToColor("--foreground");
  const card = cssRgbToColor("--card");

  const hsl = { h: 0, s: 0, l: 0 };
  basePrimary.getHSL(hsl);

  const accent = basePrimary.clone().offsetHSL(0, 0.06, isDark ? 0.18 : 0.06);
  const cool = basePrimary.clone().offsetHSL(-0.16, -0.02, isDark ? 0.1 : 0.02);
  const shell = basePrimary.clone().lerp(isDark ? foreground : card, isDark ? 0.22 : 0.14);
  const wire = basePrimary.clone().offsetHSL(0.04, 0.14, isDark ? 0.3 : 0.14);
  const bead = basePrimary.clone().offsetHSL(-0.1, 0.1, isDark ? 0.22 : 0.12);

  return {
    shell,
    core: accent,
    wire,
    accent,
    bead,
    key: isDark ? "#f7f3ff" : "#ffffff",
    fill: cool,
    cool: cool.clone().offsetHSL(0.04, 0.1, 0.15),
    rim: accent.clone().offsetHSL(0.08, 0.12, 0.18),
  };
};

export const Hero3D = () => {
  const [isDark, setIsDark] = useState(readDark);

  useEffect(() => {
    const root = document.documentElement;
    const observer = new MutationObserver(() => setIsDark(readDark()));
    observer.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);

  const colors = useMemo(() => buildColors(isDark), [isDark]);

  return (
    <div className="hero-3d relative mx-auto aspect-square w-full max-w-108" aria-hidden="true">
      <div className="hero-3d-glow pointer-events-none absolute inset-0" />
      <Canvas
        shadows
        dpr={[1, 1.7]}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.08;
        }}
      >
        <SceneGroup colors={colors} />
      </Canvas>
    </div>
  );
};

export default Hero3D;