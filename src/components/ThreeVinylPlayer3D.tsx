import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { GenreInfo } from '../types/genre';

interface ThreeVinylPlayer3DProps {
  currentGenre: GenreInfo;
  isPlaying: boolean;
  bpm: number;
}

export const ThreeVinylPlayer3D: React.FC<ThreeVinylPlayer3DProps> = ({
  currentGenre,
  isPlaying,
  bpm,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const animFrameIdRef = useRef<number | null>(null);
  const vinylGroupRef = useRef<THREE.Group | null>(null);
  const tonearmGroupRef = useRef<THREE.Group | null>(null);
  const waveRingsRef = useRef<THREE.Mesh[]>([]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 300;
    const height = container.clientHeight || 280;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x060814);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 14, 18);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Lighting
    const ambient = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(ambient);

    const dirLight = new THREE.DirectionalLight(0x38bdf8, 1.5);
    dirLight.position.set(5, 15, 10);
    scene.add(dirLight);

    const rimLight = new THREE.DirectionalLight(0xd946ef, 1.2);
    rimLight.position.set(-8, 10, -5);
    scene.add(rimLight);

    // Turntable Plinth / Base
    const plinthGeo = new THREE.BoxGeometry(16, 1.2, 16);
    const plinthMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.35,
      metalness: 0.8,
    });
    const plinth = new THREE.Mesh(plinthGeo, plinthMat);
    plinth.position.y = -0.8;
    scene.add(plinth);

    // Turntable Platter
    const platterGeo = new THREE.CylinderGeometry(6.6, 6.6, 0.5, 64);
    const platterMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      roughness: 0.2,
      metalness: 0.9,
    });
    const platter = new THREE.Mesh(platterGeo, platterMat);
    platter.position.y = -0.15;
    scene.add(platter);

    // --- Vinyl Record Group ---
    const vinylGroup = new THREE.Group();
    vinylGroup.position.y = 0.15;
    scene.add(vinylGroup);
    vinylGroupRef.current = vinylGroup;

    // Vinyl Disc
    const discGeo = new THREE.CylinderGeometry(6.3, 6.3, 0.1, 64);
    const discMat = new THREE.MeshStandardMaterial({
      color: 0x111115,
      roughness: 0.2,
      metalness: 0.6,
    });
    const discMesh = new THREE.Mesh(discGeo, discMat);
    vinylGroup.add(discMesh);

    // Concentric grooves
    for (let r = 2.5; r < 6.0; r += 0.45) {
      const ringGeo = new THREE.RingGeometry(r, r + 0.08, 64);
      ringGeo.rotateX(-Math.PI / 2);
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0x22222a,
        side: THREE.DoubleSide,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.position.y = 0.055;
      vinylGroup.add(ring);
    }

    // Center Label Disc
    const labelGeo = new THREE.CylinderGeometry(2.1, 2.1, 0.12, 48);
    const labelMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(currentGenre.accentHex || '#3b82f6'),
      roughness: 0.4,
      metalness: 0.2,
    });
    const labelMesh = new THREE.Mesh(labelGeo, labelMat);
    labelMesh.name = 'centerLabel';
    vinylGroup.add(labelMesh);

    // Center Spindle
    const spindleGeo = new THREE.CylinderGeometry(0.25, 0.25, 0.6, 32);
    const spindleMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      metalness: 0.95,
      roughness: 0.1,
    });
    const spindle = new THREE.Mesh(spindleGeo, spindleMat);
    spindle.position.y = 0.3;
    vinylGroup.add(spindle);

    // --- Tonearm Group ---
    const tonearmGroup = new THREE.Group();
    tonearmGroup.position.set(6.8, 0.8, -5.5);
    scene.add(tonearmGroup);
    tonearmGroupRef.current = tonearmGroup;

    // Base pivot
    const pivotGeo = new THREE.CylinderGeometry(0.8, 0.9, 1.2, 32);
    const pivotMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.9, roughness: 0.2 });
    const pivot = new THREE.Mesh(pivotGeo, pivotMat);
    tonearmGroup.add(pivot);

    // Arm rod
    const armGeo = new THREE.CylinderGeometry(0.09, 0.09, 9.5, 16);
    armGeo.rotateZ(Math.PI / 2);
    const armMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.9, roughness: 0.15 });
    const arm = new THREE.Mesh(armGeo, armMat);
    arm.position.set(-4.5, 0.4, 3.2);
    arm.rotation.y = -0.45;
    tonearmGroup.add(arm);

    // Cartridge / Headshell
    const headGeo = new THREE.BoxGeometry(0.7, 0.35, 1.2);
    const headMat = new THREE.MeshStandardMaterial({ color: 0xef4444, metalness: 0.5, roughness: 0.3 });
    const head = new THREE.Mesh(headGeo, headMat);
    head.position.set(-8.8, -0.1, 6.2);
    head.rotation.y = -0.45;
    tonearmGroup.add(head);

    // --- Soundwave Pulsing Rings around Platter ---
    waveRingsRef.current = [];
    for (let i = 0; i < 3; i++) {
      const wGeo = new THREE.RingGeometry(6.6 + i * 0.9, 6.75 + i * 0.9, 64);
      wGeo.rotateX(-Math.PI / 2);
      const wMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(currentGenre.accentHex || '#3b82f6'),
        transparent: true,
        opacity: 0.3 - i * 0.08,
        side: THREE.DoubleSide,
      });
      const ringMesh = new THREE.Mesh(wGeo, wMat);
      ringMesh.position.y = -0.1;
      scene.add(ringMesh);
      waveRingsRef.current.push(ringMesh);
    }

    // Animation Loop
    let clock = new THREE.Clock();
    const animate = () => {
      animFrameIdRef.current = requestAnimationFrame(animate);
      const delta = clock.getDelta();
      const elapsed = clock.getElapsedTime();

      // Spin record when playing
      if (vinylGroupRef.current && isPlaying) {
        // 33.3 RPM speed = 0.55 rev/s = 3.5 radians/s
        vinylGroupRef.current.rotation.y += delta * 3.5;
      }

      // Tonearm resting vs playing angle
      if (tonearmGroupRef.current) {
        const targetRotY = isPlaying ? 0.38 : -0.25;
        tonearmGroupRef.current.rotation.y += (targetRotY - tonearmGroupRef.current.rotation.y) * 0.08;
      }

      // Pulse wave rings
      waveRingsRef.current.forEach((ring, idx) => {
        if (isPlaying) {
          const pulse = (Math.sin(elapsed * 6 + idx * 1.5) + 1) * 0.5;
          ring.scale.set(1 + pulse * 0.08, 1 + pulse * 0.08, 1 + pulse * 0.08);
          (ring.material as THREE.MeshBasicMaterial).opacity = 0.4 * (1 - pulse * 0.5);
        } else {
          ring.scale.set(1, 1, 1);
          (ring.material as THREE.MeshBasicMaterial).opacity = 0.15;
        }
      });

      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!container || !renderer || !camera) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const resizeObserver = new ResizeObserver(() => handleResize());
    resizeObserver.observe(container);

    return () => {
      if (animFrameIdRef.current) cancelAnimationFrame(animFrameIdRef.current);
      resizeObserver.disconnect();
      if (renderer.domElement) {
        container.removeChild(renderer.domElement);
        renderer.dispose();
      }
    };
  }, []);

  // Update label color when genre changes
  useEffect(() => {
    if (!vinylGroupRef.current) return;
    const labelMesh = vinylGroupRef.current.getObjectByName('centerLabel') as THREE.Mesh;
    if (labelMesh && labelMesh.material) {
      (labelMesh.material as THREE.MeshStandardMaterial).color.set(currentGenre.accentHex || '#3b82f6');
    }
    waveRingsRef.current.forEach((r) => {
      (r.material as THREE.MeshBasicMaterial).color.set(currentGenre.accentHex || '#3b82f6');
    });
  }, [currentGenre]);

  return (
    <div className="relative w-full h-[260px] bg-slate-950/90 rounded-2xl overflow-hidden border border-slate-800 shadow-xl flex items-center justify-center">
      <div ref={mountRef} className="w-full h-full" />
      <div className="absolute top-2.5 left-3 flex items-center gap-2">
        <span
          className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold text-white border flex items-center gap-1.5 shadow-md"
          style={{
            backgroundColor: `${currentGenre.accentHex}33`,
            borderColor: currentGenre.accentHex,
          }}
        >
          <span className={`w-2 h-2 rounded-full ${isPlaying ? 'animate-ping' : ''}`} style={{ backgroundColor: currentGenre.accentHex }} />
          3D Turntable: {currentGenre.name}
        </span>
        <span className="text-[10px] font-mono text-slate-400 bg-slate-900/80 px-2 py-0.5 rounded-full border border-slate-700/60">
          {bpm} BPM • 33⅓ RPM
        </span>
      </div>
    </div>
  );
};
