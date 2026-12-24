import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { BlueprintVisual } from './BlueprintVisual';

/**
 * Interactive Three.js 3D microchip & PCB assembly for the hero section.
 * Falls back gracefully to the precision SVG blueprint if WebGL is unavailable.
 */
export const HeroChip3D: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let renderer: THREE.WebGLRenderer;

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const width = container.clientWidth || 520;
    const height = container.clientHeight || 460;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(0, 2.55, 6.2);
    camera.lookAt(0, -0.05, 0);

    // Studio Lighting
    const ambient = new THREE.AmbientLight(0x94a3b8, 0.7);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0x38bdf8, 2.0);
    keyLight.position.set(4, 6, 4);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x2563eb, 1.5);
    rimLight.position.set(-5, 3, -3);
    scene.add(rimLight);

    const fillLight = new THREE.PointLight(0x22d3ee, 1.8, 12);
    fillLight.position.set(0, 2.4, 2.8);
    scene.add(fillLight);

    // Assembly Group
    const assembly = new THREE.Group();
    assembly.rotation.x = 0.34;
    assembly.rotation.y = -0.45;
    scene.add(assembly);

    // 1. Matte-black PCB carrier substrate
    const pcbGeo = new THREE.BoxGeometry(3.6, 0.12, 3.6);
    const pcbMat = new THREE.MeshStandardMaterial({
      color: 0x0b111b,
      roughness: 0.45,
      metalness: 0.55,
    });
    const pcb = new THREE.Mesh(pcbGeo, pcbMat);
    assembly.add(pcb);

    // Fine PCB cyan edge frame
    const edgeGeo = new THREE.EdgesGeometry(pcbGeo);
    const edgeMat = new THREE.LineBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.45,
    });
    assembly.add(new THREE.LineSegments(edgeGeo, edgeMat));

    // Corner gold mounting vias
    const viaGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.14, 20);
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xd4af37,
      roughness: 0.28,
      metalness: 0.9,
    });
    const cornerPos = [
      [-1.52, 0.01, -1.52],
      [1.52, 0.01, -1.52],
      [-1.52, 0.01, 1.52],
      [1.52, 0.01, 1.52],
    ];
    for (const [x, y, z] of cornerPos) {
      const via = new THREE.Mesh(viaGeo, goldMat);
      via.position.set(x, y, z);
      assembly.add(via);
    }

    // 2. Central IC Package (Microchip)
    const chipGeo = new THREE.BoxGeometry(1.56, 0.2, 1.56);
    const chipMat = new THREE.MeshStandardMaterial({
      color: 0x070a10,
      roughness: 0.35,
      metalness: 0.72,
    });
    const chip = new THREE.Mesh(chipGeo, chipMat);
    chip.position.y = 0.16;
    assembly.add(chip);

    const chipEdges = new THREE.LineSegments(
      new THREE.EdgesGeometry(chipGeo),
      new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.72 })
    );
    chipEdges.position.y = 0.16;
    assembly.add(chipEdges);

    // Inner glowing silicon die window
    const dieGeo = new THREE.BoxGeometry(0.86, 0.04, 0.86);
    const dieMat = new THREE.MeshStandardMaterial({
      color: 0x0ea5e9,
      emissive: 0x06b6d4,
      emissiveIntensity: 0.65,
      roughness: 0.18,
      metalness: 0.8,
    });
    const die = new THREE.Mesh(dieGeo, dieMat);
    die.position.y = 0.27;
    assembly.add(die);

    // Subtle engraved wafer grid on die
    const dieGrid = new THREE.GridHelper(0.82, 6, 0x67e8f9, 0x0284c7);
    dieGrid.position.y = 0.295;
    assembly.add(dieGrid);

    // 3. Gull-wing metallic pins on all 4 sides
    const pinGeo = new THREE.BoxGeometry(0.06, 0.06, 0.24);
    const pinMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      roughness: 0.25,
      metalness: 0.92,
    });
    const pinsCount = 9;
    const span = 1.28;
    for (let i = 0; i < pinsCount; i += 1) {
      const offset = -span / 2 + (span / (pinsCount - 1)) * i;
      const pTop = new THREE.Mesh(pinGeo, pinMat);
      pTop.position.set(offset, 0.09, -0.89);
      assembly.add(pTop);

      const pBottom = new THREE.Mesh(pinGeo, pinMat);
      pBottom.position.set(offset, 0.09, 0.89);
      assembly.add(pBottom);

      const pLeft = new THREE.Mesh(pinGeo, pinMat);
      pLeft.rotation.y = Math.PI / 2;
      pLeft.position.set(-0.89, 0.09, offset);
      assembly.add(pLeft);

      const pRight = new THREE.Mesh(pinGeo, pinMat);
      pRight.rotation.y = Math.PI / 2;
      pRight.position.set(0.89, 0.09, offset);
      assembly.add(pRight);
    }

    // 4. Illuminated PCB signal traces + pulsing nodes
    const traceMatCyan = new THREE.LineBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.72,
    });
    const traceMatBlue = new THREE.LineBasicMaterial({
      color: 0x3b82f6,
      transparent: true,
      opacity: 0.65,
    });

    const tracePaths: { pts: THREE.Vector3[]; mat: THREE.LineBasicMaterial }[] = [
      { pts: [new THREE.Vector3(-0.98, 0.072, -0.32), new THREE.Vector3(-1.35, 0.072, -0.32), new THREE.Vector3(-1.62, 0.072, -0.6)], mat: traceMatCyan },
      { pts: [new THREE.Vector3(-0.98, 0.072, 0.0), new THREE.Vector3(-1.65, 0.072, 0.0)], mat: traceMatBlue },
      { pts: [new THREE.Vector3(-0.98, 0.072, 0.32), new THREE.Vector3(-1.35, 0.072, 0.32), new THREE.Vector3(-1.62, 0.072, 0.6)], mat: traceMatCyan },
      { pts: [new THREE.Vector3(0.98, 0.072, -0.32), new THREE.Vector3(1.35, 0.072, -0.32), new THREE.Vector3(1.62, 0.072, -0.6)], mat: traceMatBlue },
      { pts: [new THREE.Vector3(0.98, 0.072, 0.0), new THREE.Vector3(1.65, 0.072, 0.0)], mat: traceMatCyan },
      { pts: [new THREE.Vector3(0.98, 0.072, 0.32), new THREE.Vector3(1.35, 0.072, 0.32), new THREE.Vector3(1.62, 0.072, 0.6)], mat: traceMatBlue },
      { pts: [new THREE.Vector3(-0.32, 0.072, 0.98), new THREE.Vector3(-0.32, 0.072, 1.35), new THREE.Vector3(-0.62, 0.072, 1.62)], mat: traceMatCyan },
      { pts: [new THREE.Vector3(0.32, 0.072, 0.98), new THREE.Vector3(0.32, 0.072, 1.35), new THREE.Vector3(0.62, 0.072, 1.62)], mat: traceMatBlue },
      { pts: [new THREE.Vector3(-0.32, 0.072, -0.98), new THREE.Vector3(-0.32, 0.072, -1.35), new THREE.Vector3(-0.62, 0.072, -1.62)], mat: traceMatBlue },
      { pts: [new THREE.Vector3(0.32, 0.072, -0.98), new THREE.Vector3(0.32, 0.072, -1.35), new THREE.Vector3(0.62, 0.072, -1.62)], mat: traceMatCyan },
    ];

    for (const t of tracePaths) {
      const geo = new THREE.BufferGeometry().setFromPoints(t.pts);
      assembly.add(new THREE.Line(geo, t.mat));
    }

    // Small SMD capacitors / resistors around board
    const smdGeo = new THREE.BoxGeometry(0.18, 0.08, 0.09);
    const smdMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4, metalness: 0.6 });
    const smdPositions: [number, number, number][] = [
      [-1.18, 0.1, -1.05],
      [-0.95, 0.1, -1.05],
      [1.18, 0.1, 1.05],
      [0.95, 0.1, 1.05],
      [1.15, 0.1, -1.15],
      [-1.15, 0.1, 1.15],
    ];
    for (const [x, y, z] of smdPositions) {
      const smd = new THREE.Mesh(smdGeo, smdMat);
      smd.position.set(x, y, z);
      assembly.add(smd);
    }

    // Glowing orbital precision ring
    const ringGeo = new THREE.TorusGeometry(2.55, 0.012, 12, 96);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.25,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = -0.25;
    assembly.add(ring);

    // Subtle floating data particles
    const particleCount = 60;
    const pPositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i += 1) {
      pPositions[i * 3] = (Math.random() - 0.5) * 6.5;
      pPositions[i * 3 + 1] = (Math.random() - 0.5) * 3.2;
      pPositions[i * 3 + 2] = (Math.random() - 0.5) * 5.2;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    const pMat = new THREE.PointsMaterial({
      color: 0x22d3ee,
      size: 0.045,
      transparent: true,
      opacity: 0.45,
    });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    // Mouse parallax state
    let targetRotX = 0.34;
    let targetRotY = -0.45;
    const handlePointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      targetRotY = -0.45 + nx * 0.28;
      targetRotX = 0.34 + ny * 0.18;
    };

    if (!prefersReduced) {
      window.addEventListener('pointermove', handlePointerMove, { passive: true });
    }

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 480;
      const h = container.clientHeight || 420;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // Animation loop
    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      const t = clock.getElapsedTime();
      if (!prefersReduced) {
        assembly.position.y = Math.sin(t * 1.1) * 0.14;
        assembly.rotation.x += (targetRotX - assembly.rotation.x) * 0.05;
        assembly.rotation.y += (targetRotY + Math.sin(t * 0.35) * 0.12 - assembly.rotation.y) * 0.05;
        ring.rotation.z = t * 0.18;
        particles.rotation.y = t * 0.04;
        dieMat.emissiveIntensity = 0.55 + Math.sin(t * 2.2) * 0.2;
      }
      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (webglFailed) {
    return (
      <div className="relative w-full h-[340px] sm:h-[420px] rounded-2xl overflow-hidden border border-cyanx-500/20 shadow-2xl">
        <BlueprintVisual kind="pcb" label="HARDWARE // DIGITAL CORE" />
      </div>
    );
  }

  return (
    <div className="relative w-full h-[320px] sm:h-[410px] lg:h-[470px]">
      {/* Soft radial backlight behind 3D chip */}
      <div
        className="pointer-events-none absolute inset-6 rounded-full opacity-50 blur-3xl"
        style={{
          background: 'radial-gradient(circle, rgba(34,211,238,0.28) 0%, rgba(59,130,246,0.14) 55%, transparent 78%)',
        }}
      />
      <div ref={containerRef} className="relative w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Minimal engineering HUD caption */}
      <div className="pointer-events-none absolute bottom-4 left-4 right-4 flex items-center justify-between text-[10px] font-mono tracking-[0.16em] text-slate-500 uppercase">
        <span className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-cyanx-400 animate-pulse-slow" />
          HW + FW // 3D ASSEMBLY
        </span>
        <span className="hidden sm:inline">INTERACTIVE PARALLAX</span>
      </div>
    </div>
  );
};
