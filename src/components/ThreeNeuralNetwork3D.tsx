import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { CNN_LAYERS } from '../data/gtzanData';
import { CNNLayerInfo } from '../types/genre';
import { GenreCNNClassifier } from '../utils/classifierModel';

interface ThreeNeuralNetwork3DProps {
  spectrogramMatrix?: number[][];
  activeGenreName?: string;
  onSelectLayer?: (layer: CNNLayerInfo) => void;
}

export const ThreeNeuralNetwork3D: React.FC<ThreeNeuralNetwork3DProps> = ({
  spectrogramMatrix,
  activeGenreName = 'Blues',
  onSelectLayer,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [selectedLayerIndex, setSelectedLayerIndex] = useState<number>(1);
  const [featureMapSample, setFeatureMapSample] = useState<number[][]>([]);
  const animFrameIdRef = useRef<number | null>(null);

  // Three.js instances
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const layerMeshesRef = useRef<THREE.Mesh[]>([]);
  const isDraggingRef = useRef(false);
  const prevMouseRef = useRef({ x: 0, y: 0 });
  const cameraAngleRef = useRef({ theta: 0.35, phi: 1.1, radius: 46 });

  const activeLayer = CNN_LAYERS[selectedLayerIndex] || CNN_LAYERS[0];

  useEffect(() => {
    // Generate feature map for selected layer
    const sample = GenreCNNClassifier.generateLayerFeatureMap(selectedLayerIndex, 16, spectrogramMatrix);
    setFeatureMapSample(sample);
    if (onSelectLayer) {
      onSelectLayer(CNN_LAYERS[selectedLayerIndex]);
    }
  }, [selectedLayerIndex, spectrogramMatrix]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 600;
    const height = container.clientHeight || 380;

    const scene = new THREE.Scene();
    sceneRef.current = scene;
    scene.background = new THREE.Color(0x060813);
    scene.fog = new THREE.FogExp2(0x060813, 0.015);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    cameraRef.current = camera;
    updateCameraPosition();

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    rendererRef.current = renderer;
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Lights
    const ambient = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(ambient);

    const cyanPoint = new THREE.PointLight(0x06b6d4, 2.5, 60);
    cyanPoint.position.set(-15, 12, 10);
    scene.add(cyanPoint);

    const purplePoint = new THREE.PointLight(0xa855f7, 2.5, 60);
    purplePoint.position.set(15, 12, 10);
    scene.add(purplePoint);

    // Grid Floor
    const grid = new THREE.GridHelper(60, 30, 0x1e293b, 0x0f172a);
    grid.position.y = -6;
    scene.add(grid);

    // --- Build 3D CNN Layer Volumes ---
    layerMeshesRef.current = [];
    const layerConfigs = [
      { name: 'Input', w: 0.6, h: 10, d: 10, color: 0x38bdf8 },
      { name: 'Conv1 (32)', w: 1.2, h: 9.5, d: 9.5, color: 0x06b6d4 },
      { name: 'Pool1', w: 0.9, h: 7, d: 7, color: 0x0284c7 },
      { name: 'Conv2 (64)', w: 1.8, h: 6.5, d: 6.5, color: 0x8b5cf6 },
      { name: 'Pool2', w: 1.2, h: 4.8, d: 4.8, color: 0x7c3aed },
      { name: 'Conv3 (128)', w: 2.8, h: 4.2, d: 4.2, color: 0xd946ef },
      { name: 'Pool3', w: 1.8, h: 3.2, d: 3.2, color: 0xc026d3 },
      { name: 'Dense (256)', w: 2.0, h: 1.8, d: 8.5, color: 0xf59e0b },
      { name: 'Softmax (10)', w: 1.2, h: 1.4, d: 4.5, color: 0x10b981 },
    ];

    const startX = -18;
    const spacing = 4.4;

    const layerGroup = new THREE.Group();
    scene.add(layerGroup);

    layerConfigs.forEach((cfg, idx) => {
      const geo = new THREE.BoxGeometry(cfg.w, cfg.h, cfg.d);
      const isCurrent = idx === selectedLayerIndex;
      const mat = new THREE.MeshStandardMaterial({
        color: cfg.color,
        roughness: 0.2,
        metalness: 0.5,
        transparent: true,
        opacity: isCurrent ? 0.95 : 0.72,
        wireframe: false,
      });

      const mesh = new THREE.Mesh(geo, mat);
      const posX = startX + idx * spacing;
      mesh.position.set(posX, 0, 0);
      mesh.userData = { layerIndex: idx };
      layerMeshesRef.current.push(mesh);
      layerGroup.add(mesh);

      // Wireframe overlay box
      const wireGeo = new THREE.BoxGeometry(cfg.w * 1.02, cfg.h * 1.02, cfg.d * 1.02);
      const wireMat = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        wireframe: true,
        transparent: true,
        opacity: 0.25,
      });
      const wireMesh = new THREE.Mesh(wireGeo, wireMat);
      mesh.add(wireMesh);

      // Connective rays between adjacent layers
      if (idx > 0) {
        const prevCfg = layerConfigs[idx - 1];
        const prevX = startX + (idx - 1) * spacing;
        const lineGeo = new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(prevX + prevCfg.w / 2, prevCfg.h / 2, prevCfg.d / 2),
          new THREE.Vector3(posX - cfg.w / 2, cfg.h / 2, cfg.d / 2),
          new THREE.Vector3(prevX + prevCfg.w / 2, -prevCfg.h / 2, -prevCfg.d / 2),
          new THREE.Vector3(posX - cfg.w / 2, -cfg.h / 2, -cfg.d / 2),
        ]);
        const lineMat = new THREE.LineBasicMaterial({
          color: cfg.color,
          transparent: true,
          opacity: 0.35,
        });
        const connLine = new THREE.LineSegments(lineGeo, lineMat);
        layerGroup.add(connLine);
      }
    });

    // Animation Loop
    let time = 0;
    const animate = () => {
      animFrameIdRef.current = requestAnimationFrame(animate);
      time += 0.02;

      // Pulsing effect on layers
      layerMeshesRef.current.forEach((mesh, idx) => {
        const isSel = idx === selectedLayerIndex;
        if (isSel) {
          mesh.scale.set(
            1 + Math.sin(time * 3) * 0.04,
            1 + Math.sin(time * 3) * 0.04,
            1 + Math.sin(time * 3) * 0.04
          );
        } else {
          mesh.scale.set(1, 1, 1);
        }
      });

      renderer.render(scene, camera);
    };
    animate();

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

  // Update mesh selection highlights
  useEffect(() => {
    layerMeshesRef.current.forEach((mesh, idx) => {
      const mat = mesh.material as THREE.MeshStandardMaterial;
      if (idx === selectedLayerIndex) {
        mat.emissive = new THREE.Color(0x38bdf8);
        mat.emissiveIntensity = 0.45;
        mat.opacity = 0.98;
      } else {
        mat.emissive = new THREE.Color(0x000000);
        mat.emissiveIntensity = 0;
        mat.opacity = 0.65;
      }
    });
  }, [selectedLayerIndex]);

  const updateCameraPosition = () => {
    if (!cameraRef.current) return;
    const { theta, phi, radius } = cameraAngleRef.current;
    const x = radius * Math.sin(phi) * Math.sin(theta);
    const y = radius * Math.cos(phi);
    const z = radius * Math.sin(phi) * Math.cos(theta);
    cameraRef.current.position.set(x, Math.max(5, y), z);
    cameraRef.current.lookAt(0, 0, 0);
  };

  // Mouse orbit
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
    cameraAngleRef.current.radius = Math.max(20, Math.min(80, cameraAngleRef.current.radius + e.deltaY * 0.04));
    updateCameraPosition();
  };

  return (
    <div className="relative w-full h-full min-h-[400px] bg-slate-950 rounded-2xl overflow-hidden border border-slate-800 shadow-2xl flex flex-col">
      {/* 3D Viewport */}
      <div
        ref={mountRef}
        className="w-full flex-1 cursor-grab active:cursor-grabbing select-none"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onWheel={handleWheel}
      />

      {/* Floating HUD Badges */}
      <div className="absolute top-3 left-3 flex flex-wrap items-center gap-2 pointer-events-none">
        <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-purple-950/80 text-purple-300 border border-purple-800 backdrop-blur-md flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-purple-400 animate-ping"></span>
          3D CNN Architecture Visualizer
        </span>
        <span className="px-2.5 py-1 text-[11px] font-mono text-slate-300 bg-slate-900/80 rounded-full border border-slate-700/60 backdrop-blur-md">
          Parameters: 8.48 Million • GTZAN 10-Class
        </span>
      </div>

      {/* Reset Camera button */}
      <button
        onClick={() => {
          cameraAngleRef.current = { theta: 0.35, phi: 1.1, radius: 46 };
          updateCameraPosition();
        }}
        className="absolute top-3 right-3 px-2.5 py-1 text-xs text-slate-300 bg-slate-900/85 hover:bg-slate-800 rounded-lg border border-slate-700 backdrop-blur-md transition-all"
      >
        Reset Camera
      </button>

      {/* Interactive Layer Selection Tabs */}
      <div className="bg-slate-900/90 border-t border-slate-800 p-3 backdrop-blur-md">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-2 scrollbar-thin">
          {CNN_LAYERS.map((layer, idx) => (
            <button
              key={layer.id}
              onClick={() => setSelectedLayerIndex(idx)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all flex items-center gap-1.5 ${
                selectedLayerIndex === idx
                  ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md shadow-cyan-500/20 ring-1 ring-cyan-400'
                  : 'bg-slate-800/80 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              <span className="text-[10px] opacity-75 font-mono">{idx + 1}.</span>
              {layer.name.split(' ')[0]}
            </button>
          ))}
        </div>

        {/* Selected Layer Deep Inspector */}
        <div className="mt-2.5 grid grid-cols-1 md:grid-cols-4 gap-3 bg-slate-950/70 p-3 rounded-xl border border-slate-800/80 text-xs">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-cyan-950 text-cyan-300 border border-cyan-800">
                {activeLayer.type}
              </span>
              <h4 className="font-semibold text-slate-200">{activeLayer.name}</h4>
            </div>
            <p className="mt-1 text-slate-400 text-[11px] leading-relaxed">{activeLayer.description}</p>
            <div className="mt-2 flex flex-wrap gap-2 text-[11px] font-mono">
              <span className="text-slate-400">
                Output Shape: <strong className="text-cyan-300">{activeLayer.outputShape}</strong>
              </span>
              <span className="text-slate-400">
                Params: <strong className="text-purple-300">{activeLayer.parameters.toLocaleString()}</strong>
              </span>
              {activeLayer.activation && (
                <span className="text-slate-400">
                  Activation: <strong className="text-emerald-400">{activeLayer.activation}</strong>
                </span>
              )}
            </div>
          </div>

          {/* Feature Map Matrix Preview */}
          <div className="md:col-span-2 flex items-center gap-3 bg-slate-900/60 p-2 rounded-lg border border-slate-800">
            <div className="shrink-0">
              <div className="text-[10px] uppercase font-mono text-slate-400 mb-1">Feature Map Activation</div>
              <div
                className="grid gap-[1px] bg-slate-900 p-1 rounded border border-slate-700/60"
                style={{
                  gridTemplateColumns: `repeat(${featureMapSample.length || 16}, minmax(0, 1fr))`,
                  width: '90px',
                  height: '90px',
                }}
              >
                {featureMapSample.flat().map((val, cellIdx) => (
                  <div
                    key={cellIdx}
                    className="w-full h-full rounded-[0.5px]"
                    style={{
                      backgroundColor: `rgb(${Math.round(val * 240)}, ${Math.round(val * 160 + (1 - val) * 20)}, ${Math.round((1 - val) * 220 + val * 50)})`,
                    }}
                    title={`Value: ${val}`}
                  />
                ))}
              </div>
            </div>

            <div className="text-[11px] text-slate-400 leading-snug">
              <div className="text-slate-200 font-medium">Conv Kernel Response</div>
              <p className="mt-0.5 text-slate-400 text-[10px]">
                Features extracted from input audio: transients, sustained harmonics, and rhythm envelopes.
              </p>
              <div className="mt-1 text-[10px] text-cyan-400 font-mono">
                Predicting: <span className="font-bold text-white">{activeGenreName}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
