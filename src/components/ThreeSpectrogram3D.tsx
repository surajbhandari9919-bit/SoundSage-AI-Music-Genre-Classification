import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

interface ThreeSpectrogram3DProps {
  spectrogramMatrix?: number[][];
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  colorScheme?: 'magma' | 'viridis' | 'neon' | 'cyber';
}

export const ThreeSpectrogram3D: React.FC<ThreeSpectrogram3DProps> = ({
  spectrogramMatrix,
  isPlaying,
  currentTime,
  duration,
  colorScheme = 'cyber',
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [wireframe, setWireframe] = useState<boolean>(false);
  const [heightScale, setHeightScale] = useState<number>(1.4);
  const [autoRotate, setAutoRotate] = useState<boolean>(true);

  // References for Three.js objects
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const meshRef = useRef<THREE.Mesh | null>(null);
  const playheadLineRef = useRef<THREE.Line | null>(null);
  const animFrameIdRef = useRef<number | null>(null);
  const isDraggingRef = useRef(false);
  const prevMouseRef = useRef({ x: 0, y: 0 });
  const cameraAngleRef = useRef({ theta: 0.6, phi: 0.85, radius: 42 });

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 600;
    const height = container.clientHeight || 380;

    // 1. Scene setup
    const scene = new THREE.Scene();
    sceneRef.current = scene;
    scene.background = new THREE.Color(0x070913);
    scene.fog = new THREE.FogExp2(0x070913, 0.018);

    // 2. Camera setup
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    cameraRef.current = camera;
    updateCameraPosition();

    // 3. Renderer setup
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    rendererRef.current = renderer;
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // 4. Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0x38bdf8, 1.2);
    dirLight1.position.set(20, 40, 20);
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0xa855f7, 0.8);
    dirLight2.position.set(-20, 20, -20);
    scene.add(dirLight2);

    // 5. Grid Helper floor
    const grid = new THREE.GridHelper(50, 25, 0x1e293b, 0x0f172a);
    grid.position.y = -0.5;
    scene.add(grid);

    // 6. Playhead Indicator Line
    const lineGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 0, -12),
      new THREE.Vector3(0, 8, -12),
      new THREE.Vector3(0, 8, 12),
      new THREE.Vector3(0, 0, 12),
    ]);
    const lineMat = new THREE.LineBasicMaterial({ color: 0x38bdf8, linewidth: 2 });
    const playhead = new THREE.Line(lineGeo, lineMat);
    playheadLineRef.current = playhead;
    scene.add(playhead);

    // 7. Ambient dust particles
    const particleCount = 200;
    const partGeo = new THREE.BufferGeometry();
    const partPositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount * 3; i += 3) {
      partPositions[i] = (Math.random() - 0.5) * 60;
      partPositions[i + 1] = Math.random() * 20;
      partPositions[i + 2] = (Math.random() - 0.5) * 40;
    }
    partGeo.setAttribute('position', new THREE.BufferAttribute(partPositions, 3));
    const partMat = new THREE.PointsMaterial({
      color: 0x38bdf8,
      size: 0.35,
      transparent: true,
      opacity: 0.4,
    });
    const particles = new THREE.Points(partGeo, partMat);
    scene.add(particles);

    // 8. Animation loop
    const animate = () => {
      animFrameIdRef.current = requestAnimationFrame(animate);

      if (autoRotate && !isDraggingRef.current) {
        cameraAngleRef.current.theta += 0.003;
        updateCameraPosition();
      }

      // Slowly float particles
      particles.rotation.y += 0.0008;

      renderer.render(scene, camera);
    };
    animate();

    // 9. Resize listener
    const handleResize = () => {
      if (!container || !rendererRef.current || !cameraRef.current) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      cameraRef.current.aspect = w / h;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(w, h);
    };

    const resizeObserver = new ResizeObserver(() => handleResize());
    resizeObserver.observe(container);

    return () => {
      if (animFrameIdRef.current) cancelAnimationFrame(animFrameIdRef.current);
      resizeObserver.disconnect();
      if (rendererRef.current && rendererRef.current.domElement) {
        container.removeChild(rendererRef.current.domElement);
        rendererRef.current.dispose();
      }
    };
  }, []);

  // Update camera coordinates based on spherical angles
  const updateCameraPosition = () => {
    if (!cameraRef.current) return;
    const { theta, phi, radius } = cameraAngleRef.current;
    const x = radius * Math.sin(phi) * Math.sin(theta);
    const y = radius * Math.cos(phi);
    const z = radius * Math.sin(phi) * Math.cos(theta);
    cameraRef.current.position.set(x, Math.max(8, y), z);
    cameraRef.current.lookAt(0, 2, 0);
  };

  // Build / update 3D Spectrogram Terrain Mesh
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;

    // Clean old mesh
    if (meshRef.current) {
      scene.remove(meshRef.current);
      meshRef.current.geometry.dispose();
      if (Array.isArray(meshRef.current.material)) {
        meshRef.current.material.forEach((m) => m.dispose());
      } else {
        meshRef.current.material.dispose();
      }
      meshRef.current = null;
    }

    const rows = 48; // Mel frequency resolution (Z-axis)
    const cols = 64; // Time frames (X-axis)
    const width = 32;
    const depth = 24;

    const geometry = new THREE.PlaneGeometry(width, depth, cols - 1, rows - 1);
    geometry.rotateX(-Math.PI / 2); // Lay flat on XZ plane

    const pos = geometry.attributes.position;
    const count = pos.count;
    const colors = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      const colIdx = i % cols;
      const rowIdx = Math.floor(i / cols);

      let val = 0;
      if (spectrogramMatrix && spectrogramMatrix.length > 0) {
        const specRow = Math.floor((rowIdx / rows) * spectrogramMatrix.length);
        const specCol = Math.floor((colIdx / cols) * (spectrogramMatrix[0]?.length || 1));
        val = spectrogramMatrix[specRow]?.[specCol] || 0;
      } else {
        // Aesthetic fallback procedural harmonics
        const freqNorm = rowIdx / rows;
        const timeNorm = colIdx / cols;
        val =
          Math.sin(timeNorm * 12 + freqNorm * 6) * 0.35 +
          Math.cos(freqNorm * 8) * 0.25 +
          Math.exp(-Math.pow((freqNorm - 0.25) * 5, 2)) * 0.4 +
          0.2;
        val = Math.max(0, Math.min(1, val));
      }

      // Displace Y height
      pos.setY(i, val * 6.5 * heightScale);

      // Colormap coloring based on energy
      const rgb = getHeatColor(val, colorScheme);
      colors[i * 3] = rgb.r;
      colors[i * 3 + 1] = rgb.g;
      colors[i * 3 + 2] = rgb.b;
    }

    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geometry.computeVertexNormals();

    const material = new THREE.MeshStandardMaterial({
      vertexColors: true,
      wireframe: wireframe,
      roughness: 0.3,
      metalness: 0.25,
      side: THREE.DoubleSide,
    });

    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(0, 0, 0);
    meshRef.current = mesh;
    scene.add(mesh);
  }, [spectrogramMatrix, wireframe, heightScale, colorScheme]);

  // Update playhead needle position
  useEffect(() => {
    if (!playheadLineRef.current || duration <= 0) return;
    const progress = Math.min(1, Math.max(0, currentTime / duration));
    // Plane width is 32, centered at 0: range from -16 to +16
    const xPos = -16 + progress * 32;
    playheadLineRef.current.position.x = xPos;
  }, [currentTime, duration]);

  // Color helper function
  const getHeatColor = (t: number, scheme: string): { r: number; g: number; b: number } => {
    const val = Math.max(0, Math.min(1, t));
    if (scheme === 'magma') {
      // Dark purple -> Red -> Orange -> Yellow
      return {
        r: Math.min(1, val * 1.5),
        g: Math.max(0, Math.min(1, (val - 0.3) * 1.6)),
        b: Math.max(0, Math.min(1, (0.7 - val) * 1.2 + val * 0.4)),
      };
    } else if (scheme === 'viridis') {
      // Purple -> Teal -> Green -> Yellow
      return {
        r: Math.max(0, Math.min(1, val > 0.6 ? (val - 0.6) * 2.5 : 0.28 * (1 - val))),
        g: Math.max(0, Math.min(1, val * 1.1)),
        b: Math.max(0, Math.min(1, (1 - val) * 0.9 + 0.1)),
      };
    } else if (scheme === 'neon') {
      // Cyan -> Fuchsia -> Bright White
      return {
        r: val > 0.4 ? (val - 0.4) * 1.6 : 0.1,
        g: val < 0.6 ? val * 1.4 : 0.3,
        b: 0.9,
      };
    } else {
      // Cyber (Blue-Violet to Emerald Green to Amber)
      if (val < 0.35) {
        return { r: 0.1 + val * 0.3, g: 0.2 + val * 1.2, b: 0.8 };
      } else if (val < 0.7) {
        return { r: 0.2 + (val - 0.35) * 1.5, g: 0.7 + (val - 0.35) * 0.7, b: 0.9 - (val - 0.35) * 1.8 };
      } else {
        return { r: 0.95, g: 0.6 + (val - 0.7) * 1.3, b: 0.2 };
      }
    }
  };

  // Mouse drag Orbit Controls
  const handleMouseDown = (e: React.MouseEvent) => {
    isDraggingRef.current = true;
    prevMouseRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDraggingRef.current) return;
    const deltaX = e.clientX - prevMouseRef.current.x;
    const deltaY = e.clientY - prevMouseRef.current.y;
    prevMouseRef.current = { x: e.clientX, y: e.clientY };

    cameraAngleRef.current.theta -= deltaX * 0.008;
    cameraAngleRef.current.phi = Math.max(0.2, Math.min(Math.PI / 2 - 0.05, cameraAngleRef.current.phi - deltaY * 0.008));
    updateCameraPosition();
  };

  const handleMouseUp = () => {
    isDraggingRef.current = false;
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    cameraAngleRef.current.radius = Math.max(18, Math.min(75, cameraAngleRef.current.radius + e.deltaY * 0.04));
    updateCameraPosition();
  };

  return (
    <div className="relative w-full h-full min-h-[360px] bg-slate-950 rounded-2xl overflow-hidden border border-slate-800 shadow-2xl flex flex-col">
      {/* 3D Canvas Mount */}
      <div
        ref={mountRef}
        className="w-full flex-1 cursor-grab active:cursor-grabbing select-none"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onWheel={handleWheel}
      />

      {/* Floating HUD Badges & Controls Overlay */}
      <div className="absolute top-3 left-3 flex flex-wrap items-center gap-2 pointer-events-none">
        <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-cyan-950/80 text-cyan-300 border border-cyan-800 backdrop-blur-md flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></span>
          3D Spectrogram Waterfall
        </span>
        <span className="px-2.5 py-1 text-[11px] font-mono text-slate-300 bg-slate-900/80 rounded-full border border-slate-700/60 backdrop-blur-md">
          STFT: 128 Mel Bands × Time
        </span>
      </div>

      {/* Interactive Toolbar */}
      <div className="absolute top-3 right-3 flex items-center gap-1.5 bg-slate-900/85 backdrop-blur-md p-1.5 rounded-xl border border-slate-800 text-xs text-slate-300 shadow-lg">
        <button
          onClick={() => setAutoRotate(!autoRotate)}
          className={`px-2.5 py-1 rounded-lg transition-all ${
            autoRotate ? 'bg-cyan-600/30 text-cyan-300 border border-cyan-500/50' : 'hover:bg-slate-800 text-slate-400'
          }`}
          title="Toggle camera orbital rotation"
        >
          {autoRotate ? 'Orbit: ON' : 'Orbit: OFF'}
        </button>

        <button
          onClick={() => setWireframe(!wireframe)}
          className={`px-2.5 py-1 rounded-lg transition-all ${
            wireframe ? 'bg-purple-600/30 text-purple-300 border border-purple-500/50' : 'hover:bg-slate-800 text-slate-400'
          }`}
          title="Toggle wireframe topology"
        >
          {wireframe ? 'Wireframe' : 'Solid'}
        </button>

        <div className="flex items-center gap-1 pl-1 border-l border-slate-700">
          <span className="text-[10px] text-slate-400 uppercase font-mono">Amp:</span>
          <button
            onClick={() => setHeightScale(Math.max(0.6, heightScale - 0.4))}
            className="w-6 h-6 rounded flex items-center justify-center bg-slate-800 hover:bg-slate-700 text-slate-200"
          >
            -
          </button>
          <span className="w-8 text-center text-[11px] font-mono">{heightScale.toFixed(1)}x</span>
          <button
            onClick={() => setHeightScale(Math.min(3.0, heightScale + 0.4))}
            className="w-6 h-6 rounded flex items-center justify-center bg-slate-800 hover:bg-slate-700 text-slate-200"
          >
            +
          </button>
        </div>
      </div>

      {/* 3D Axis Legend Footer */}
      <div className="bg-slate-900/90 border-t border-slate-800 px-4 py-2 flex flex-wrap items-center justify-between text-xs text-slate-400 backdrop-blur-md">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-0.5 bg-cyan-400 inline-block"></span>
            <strong className="text-slate-200">X-Axis:</strong> Time (0.0s – {duration.toFixed(1)}s)
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-0.5 bg-purple-400 inline-block"></span>
            <strong className="text-slate-200">Z-Axis:</strong> Mel Frequency (20 Hz – 11,025 Hz)
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-0.5 bg-amber-400 inline-block"></span>
            <strong className="text-slate-200">Y-Axis:</strong> Spectral Power (dB)
          </span>
        </div>
        <div className="text-[11px] text-slate-500 font-mono">
          Drag to orbit • Scroll to zoom
        </div>
      </div>
    </div>
  );
};
