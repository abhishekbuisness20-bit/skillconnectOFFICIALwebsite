import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { BRAND_CONFIG } from '../data/websiteContent';
import type { ScenePresetConfig } from '../data/animationPresets';

interface SkillConnect3DBackgroundProps {
  preset: ScenePresetConfig;
}

// Pre-allocated math helpers outside the render loop (zero GC churn)
const _dummy = new THREE.Object3D();
const _targetPos = new THREE.Vector3();

function detectSoftwareWebGL(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export const SkillConnect3DBackground: React.FC<SkillConnect3DBackgroundProps> = ({
  preset,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const presetRef = useRef<ScenePresetConfig>(preset);

  useEffect(() => {
    presetRef.current = preset;
  }, [preset]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isNarrowScreen = window.innerWidth < 768;
    const isSoftwareGl = detectSoftwareWebGL();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, isNarrowScreen ? 1.5 : 2)
    );
    renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0xf6fcf8, 0.028);

    const camera = new THREE.PerspectiveCamera(
      42,
      (container.clientWidth || window.innerWidth) /
        Math.max(1, container.clientHeight || window.innerHeight),
      0.1,
      80
    );
    camera.position.set(0, 0, presetRef.current.cameraZ);

    // Studio Environment Reflection Map for realistic emerald & silver metallic highlights
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // Balanced 3-Point Warm/Cool Studio Lighting
    const hemiLight = new THREE.HemisphereLight(0xf2fff8, 0xcbd5e1, 0.95);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfffdf7, 1.7);
    keyLight.position.set(6, 9, 8);
    scene.add(keyLight);

    const emeraldRimLight = new THREE.DirectionalLight(0x00a859, 1.25);
    emeraldRimLight.position.set(-7, -3, 5);
    scene.add(emeraldRimLight);

    const silverFillLight = new THREE.DirectionalLight(0xe2e8f0, 0.85);
    silverFillLight.position.set(0, -6, -5);
    scene.add(silverFillLight);

    // Track disposable resources for zero memory leaks
    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];
    const textures: THREE.Texture[] = [];

    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      geometries.push(g);
      return g;
    };
    const trackMat = <T extends THREE.Material>(m: T): T => {
      materials.push(m);
      return m;
    };

    // Shared PBR Metallic Emerald, Brushed Silver & Pearl White Materials
    const emeraldMetalMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x00a859,
        metalness: 0.72,
        roughness: 0.22,
        clearcoat: 0.85,
        clearcoatRoughness: 0.16,
      })
    );

    const brushedSilverMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xdbe3ec,
        metalness: 0.92,
        roughness: 0.18,
        clearcoat: 0.6,
        clearcoatRoughness: 0.2,
      })
    );

    const pearlWhiteMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xf8fafc,
        metalness: 0.28,
        roughness: 0.32,
        clearcoat: 0.5,
      })
    );

    const wireEmeraldMat = trackMat(
      new THREE.LineBasicMaterial({
        color: 0x00a859,
        transparent: true,
        opacity: 0.34,
      })
    );

    const wireSilverMat = trackMat(
      new THREE.LineBasicMaterial({
        color: 0x94a3b8,
        transparent: true,
        opacity: 0.32,
      })
    );

    // =========================================================================
    // 1. COMPOSITE 6-PART 3D OFFICIAL SKILLCONNECT LOGO MEDALLION ASSEMBLY
    // =========================================================================
    const logoGroup = new THREE.Group();
    const logoMedallionCore = new THREE.Group();
    logoGroup.add(logoMedallionCore);

    // Part 1: Outer Brushed Silver Rim
    const outerRimGeo = trackGeo(new THREE.TorusGeometry(1.52, 0.11, 20, 64));
    const outerRim = new THREE.Mesh(outerRimGeo, brushedSilverMat);
    logoMedallionCore.add(outerRim);

    // Part 2: Inner Emerald Anodized Accent Ring
    const innerRimGeo = trackGeo(new THREE.TorusGeometry(1.36, 0.055, 16, 64));
    const innerRim = new THREE.Mesh(innerRimGeo, emeraldMetalMat);
    innerRim.position.z = 0.04;
    logoMedallionCore.add(innerRim);

    // Part 3: Brushed Metallic Medallion Plate Body
    const plateGeo = trackGeo(new THREE.CylinderGeometry(1.42, 1.42, 0.16, 48));
    plateGeo.rotateX(Math.PI / 2);
    const plateMesh = new THREE.Mesh(plateGeo, brushedSilverMat);
    logoMedallionCore.add(plateMesh);

    // Part 4 & 5: Front & Back Official SkillConnect Logo Asset Faces
    const logoTexture = new THREE.TextureLoader().load(BRAND_CONFIG.logoPath, (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      tex.needsUpdate = true;
    });
    textures.push(logoTexture);

    const logoFaceMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: logoTexture,
        metalness: 0.18,
        roughness: 0.28,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      })
    );

    const logoDiskGeo = trackGeo(new THREE.CircleGeometry(1.31, 48));
    const frontLogoDisk = new THREE.Mesh(logoDiskGeo, logoFaceMat);
    frontLogoDisk.position.z = 0.092;
    logoMedallionCore.add(frontLogoDisk);

    const backLogoDisk = new THREE.Mesh(logoDiskGeo, logoFaceMat);
    backLogoDisk.rotation.y = Math.PI;
    backLogoDisk.position.z = -0.092;
    logoMedallionCore.add(backLogoDisk);

    // Part 6: Twin Inclined Metallic Gyroscope Orbit Rings around the Logo
    const logoOrbit1Geo = trackGeo(new THREE.TorusGeometry(2.02, 0.022, 12, 72));
    const logoOrbit1 = new THREE.Mesh(logoOrbit1Geo, emeraldMetalMat);
    logoOrbit1.rotation.set(Math.PI * 0.34, Math.PI * 0.18, 0);
    logoGroup.add(logoOrbit1);

    const logoOrbit2Geo = trackGeo(new THREE.TorusGeometry(2.38, 0.018, 12, 72));
    const logoOrbit2 = new THREE.Mesh(logoOrbit2Geo, brushedSilverMat);
    logoOrbit2.rotation.set(-Math.PI * 0.28, Math.PI * 0.42, 0);
    logoGroup.add(logoOrbit2);

    // Orbital silver satellite nodes
    const satGeo = trackGeo(new THREE.OctahedronGeometry(0.11, 0));
    const sat1 = new THREE.Mesh(satGeo, emeraldMetalMat);
    sat1.position.set(2.02, 0, 0);
    logoOrbit1.add(sat1);

    const sat2 = new THREE.Mesh(satGeo, brushedSilverMat);
    sat2.position.set(-2.38, 0, 0);
    logoOrbit2.add(sat2);

    const initLogoPos = presetRef.current.logoPosition;
    logoGroup.position.set(initLogoPos[0], initLogoPos[1], initLogoPos[2]);
    logoGroup.scale.setScalar(Math.max(0.001, presetRef.current.logoScale));
    scene.add(logoGroup);

    // =========================================================================
    // 2. INTERCONNECTED GEOMETRIC CATEGORY POLYHEDRA CLUSTER
    // =========================================================================
    const geometricGroup = new THREE.Group();
    const shapeDefs: Array<{
      pos: [number, number, number];
      scale: number;
      kind: 'ico' | 'oct' | 'prism' | 'torus';
      mat: THREE.Material;
      speed: number;
      phase: number;
    }> = [
      { pos: [-5.6, 2.3, -2.4], scale: 0.72, kind: 'ico', mat: brushedSilverMat, speed: 0.32, phase: 0.2 },
      { pos: [-4.2, -2.4, -1.8], scale: 0.56, kind: 'oct', mat: emeraldMetalMat, speed: 0.42, phase: 1.4 },
      { pos: [5.4, -2.2, -2.2], scale: 0.68, kind: 'prism', mat: pearlWhiteMat, speed: 0.28, phase: 2.3 },
      { pos: [-2.1, 3.2, -3.5], scale: 0.52, kind: 'torus', mat: emeraldMetalMat, speed: 0.36, phase: 3.1 },
      { pos: [2.4, -3.1, -3.2], scale: 0.6, kind: 'ico', mat: brushedSilverMat, speed: 0.3, phase: 4.0 },
      { pos: [6.2, 2.5, -3.6], scale: 0.54, kind: 'oct', mat: emeraldMetalMat, speed: 0.38, phase: 5.1 },
      { pos: [-6.4, -0.2, -3.8], scale: 0.64, kind: 'prism', mat: pearlWhiteMat, speed: 0.25, phase: 0.9 },
      { pos: [0.2, 3.6, -4.4], scale: 0.46, kind: 'oct', mat: brushedSilverMat, speed: 0.44, phase: 2.8 },
    ];

    const icoGeo = trackGeo(new THREE.IcosahedronGeometry(1, 0));
    const octGeo = trackGeo(new THREE.OctahedronGeometry(1, 0));
    const prismGeo = trackGeo(new THREE.CylinderGeometry(0.75, 0.75, 0.34, 6));
    const miniTorusGeo = trackGeo(new THREE.TorusGeometry(0.75, 0.22, 12, 32));
    const icoEdges = trackGeo(new THREE.EdgesGeometry(icoGeo));
    const octEdges = trackGeo(new THREE.EdgesGeometry(octGeo));

    const floatingShapes: Array<{
      group: THREE.Group;
      basePos: [number, number, number];
      speed: number;
      phase: number;
    }> = [];

    shapeDefs.forEach((def) => {
      const holder = new THREE.Group();
      const geo =
        def.kind === 'ico'
          ? icoGeo
          : def.kind === 'oct'
          ? octGeo
          : def.kind === 'prism'
          ? prismGeo
          : miniTorusGeo;

      const mesh = new THREE.Mesh(geo, def.mat);
      holder.add(mesh);

      if (def.kind === 'ico' || def.kind === 'oct') {
        const wireframe = new THREE.LineSegments(
          def.kind === 'ico' ? icoEdges : octEdges,
          def.mat === emeraldMetalMat ? wireSilverMat : wireEmeraldMat
        );
        wireframe.scale.setScalar(1.06);
        holder.add(wireframe);
      }

      holder.position.set(def.pos[0], def.pos[1], def.pos[2]);
      holder.scale.setScalar(def.scale);
      geometricGroup.add(holder);
      floatingShapes.push({
        group: holder,
        basePos: def.pos,
        speed: def.speed,
        phase: def.phase,
      });
    });

    // Subtle geometric connector lines linking adjacent polyhedra
    const geoLinePositions: number[] = [];
    const pairs: Array<[number, number]> = [
      [0, 3],
      [0, 6],
      [1, 6],
      [1, 4],
      [2, 4],
      [2, 5],
      [3, 7],
      [5, 7],
    ];
    pairs.forEach(([a, b]) => {
      geoLinePositions.push(...shapeDefs[a].pos, ...shapeDefs[b].pos);
    });
    const geoLinesBuf = trackGeo(new THREE.BufferGeometry());
    geoLinesBuf.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(geoLinePositions, 3)
    );
    const geoLines = new THREE.LineSegments(geoLinesBuf, wireSilverMat);
    geometricGroup.add(geoLines);
    geometricGroup.scale.setScalar(Math.max(0.001, presetRef.current.geometricScale));
    scene.add(geometricGroup);

    // =========================================================================
    // 3. CREATORS ↔ CLIENTS CONNECTED NODE NETWORK (InstancedMesh + LineSegments)
    // =========================================================================
    const networkGroup = new THREE.Group();
    const nodeCount = isNarrowScreen ? 20 : 32;
    const nodeGeo = trackGeo(new THREE.SphereGeometry(0.11, 14, 14));
    const nodeInstanced = new THREE.InstancedMesh(nodeGeo, pearlWhiteMat, nodeCount);
    nodeInstanced.frustumCulled = false;

    const nodeAnchors: Array<{
      x: number;
      y: number;
      z: number;
      ampX: number;
      ampY: number;
      phase: number;
      scale: number;
    }> = [];

    const emeraldColor = new THREE.Color(0x00a859);
    const silverColor = new THREE.Color(0xcbd5e1);
    const mintColor = new THREE.Color(0x34d399);

    for (let i = 0; i < nodeCount; i++) {
      // Deterministic golden-angle distribution across viewport depth
      const angle = i * 2.39996;
      const radius = 2.6 + (i % 6) * 0.95;
      const x = Math.cos(angle) * radius * 1.45;
      const y = Math.sin(angle) * radius * 0.78;
      const z = -1.8 - (i % 5) * 0.75;
      const scale = i % 3 === 0 ? 1.25 : 0.85;

      nodeAnchors.push({
        x,
        y,
        z,
        ampX: 0.22 + (i % 4) * 0.08,
        ampY: 0.25 + (i % 3) * 0.09,
        phase: i * 0.65,
        scale,
      });

      _dummy.position.set(x, y, z);
      _dummy.scale.setScalar(scale);
      _dummy.updateMatrix();
      nodeInstanced.setMatrixAt(i, _dummy.matrix);
      nodeInstanced.setColorAt(
        i,
        i % 3 === 0 ? emeraldColor : i % 3 === 1 ? silverColor : mintColor
      );
    }
    nodeInstanced.instanceMatrix.needsUpdate = true;
    if (nodeInstanced.instanceColor) nodeInstanced.instanceColor.needsUpdate = true;
    networkGroup.add(nodeInstanced);

    // Pre-build static neighbor edges between nearby creator/client nodes
    const netEdges: Array<[number, number]> = [];
    for (let i = 0; i < nodeCount; i++) {
      for (let j = i + 1; j < nodeCount; j++) {
        const dx = nodeAnchors[i].x - nodeAnchors[j].x;
        const dy = nodeAnchors[i].y - nodeAnchors[j].y;
        const dz = nodeAnchors[i].z - nodeAnchors[j].z;
        const distSq = dx * dx + dy * dy + dz * dz;
        if (distSq < 10.5 && netEdges.length < 64) {
          netEdges.push([i, j]);
        }
      }
    }

    const netLineArray = new Float32Array(netEdges.length * 6);
    const netLineGeo = trackGeo(new THREE.BufferGeometry());
    netLineGeo.setAttribute('position', new THREE.BufferAttribute(netLineArray, 3));
    const netLines = new THREE.LineSegments(netLineGeo, wireEmeraldMat);
    netLines.frustumCulled = false;
    networkGroup.add(netLines);

    networkGroup.scale.setScalar(Math.max(0.001, presetRef.current.networkScale));
    scene.add(networkGroup);

    // =========================================================================
    // 4. LUMINOUS METALLIC ORBITAL HALO RINGS (Login, About, Service Detail)
    // =========================================================================
    const haloGroup = new THREE.Group();
    const haloRing1 = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(3.7, 0.025, 12, 96)),
      brushedSilverMat
    );
    haloRing1.rotation.set(Math.PI * 0.42, 0.25, 0);
    haloGroup.add(haloRing1);

    const haloRing2 = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(4.6, 0.02, 12, 96)),
      emeraldMetalMat
    );
    haloRing2.rotation.set(-Math.PI * 0.36, -0.35, 0);
    haloGroup.add(haloRing2);

    const haloRing3 = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(5.5, 0.014, 10, 96)),
      brushedSilverMat
    );
    haloRing3.rotation.set(0.22, Math.PI * 0.28, 0.1);
    haloGroup.add(haloRing3);

    haloGroup.position.set(0, 0, -3.2);
    haloGroup.scale.setScalar(Math.max(0.001, presetRef.current.haloScale));
    scene.add(haloGroup);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Gentle pointer parallax on non-touch desktops
    const pointer = { x: 0, y: 0 };
    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      pointer.x = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      pointer.y = -(e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = Math.max(1, container.clientHeight || window.innerHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // Smooth animation state with zero GC
    let frameId = 0;
    let disposed = false;
    let currentLogoScale = presetRef.current.logoScale;
    let currentGeoScale = presetRef.current.geometricScale;
    let currentNetScale = presetRef.current.networkScale;
    let currentHaloScale = presetRef.current.haloScale;

    const clock = new THREE.Clock();
    let elapsed = 0;

    function updateScene(dt: number) {
      const p = presetRef.current;
      const speed = prefersReducedMotion ? 0 : p.motionSpeed;
      elapsed += dt * speed;

      // Damped camera framing & gentle mouse parallax
      const targetCamX = p.cameraOffset[0] + (prefersReducedMotion ? 0 : pointer.x * 0.45);
      const targetCamY = p.cameraOffset[1] + (prefersReducedMotion ? 0 : pointer.y * 0.32);
      camera.position.x = THREE.MathUtils.damp(camera.position.x, targetCamX, 3.2, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, targetCamY, 3.2, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, p.cameraZ, 3.5, dt);
      camera.lookAt(0, 0, -1.2);

      // Smoothly transition 3D Official SkillConnect Logo Medallion
      currentLogoScale = THREE.MathUtils.damp(currentLogoScale, p.logoScale, 4.0, dt);
      logoGroup.visible = currentLogoScale > 0.02;
      if (logoGroup.visible) {
        const responsiveX = isNarrowScreen ? p.logoPosition[0] * 0.38 : p.logoPosition[0];
        _targetPos.set(
          responsiveX,
          p.logoPosition[1] + Math.sin(elapsed * 1.1) * 0.22,
          p.logoPosition[2]
        );
        logoGroup.position.lerp(_targetPos, 1 - Math.exp(-3.8 * dt));
        logoGroup.scale.setScalar(Math.max(0.001, currentLogoScale * (isNarrowScreen ? 0.72 : 1)));
        logoMedallionCore.rotation.y = Math.sin(elapsed * p.logoSpinSpeed * 1.6) * 0.48;
        logoMedallionCore.rotation.x = Math.cos(elapsed * 0.55) * 0.12;
        logoOrbit1.rotation.z = elapsed * 0.45;
        logoOrbit2.rotation.z = -elapsed * 0.32;
      }

      // Smoothly transition Geometric Polyhedra Cluster
      currentGeoScale = THREE.MathUtils.damp(currentGeoScale, p.geometricScale, 4.0, dt);
      geometricGroup.visible = currentGeoScale > 0.02;
      if (geometricGroup.visible) {
        geometricGroup.scale.setScalar(Math.max(0.001, currentGeoScale));
        geometricGroup.rotation.y = Math.sin(elapsed * 0.18) * 0.14;
        for (let i = 0; i < floatingShapes.length; i++) {
          const item = floatingShapes[i];
          item.group.position.y =
            item.basePos[1] + Math.sin(elapsed * item.speed * 2 + item.phase) * 0.34;
          item.group.rotation.x = elapsed * item.speed + item.phase;
          item.group.rotation.y = elapsed * item.speed * 1.25;
        }
      }

      // Smoothly transition Creators ↔ Clients Connected Node Network
      currentNetScale = THREE.MathUtils.damp(currentNetScale, p.networkScale, 4.0, dt);
      networkGroup.visible = currentNetScale > 0.02;
      if (networkGroup.visible) {
        networkGroup.scale.setScalar(Math.max(0.001, currentNetScale));
        networkGroup.rotation.y = elapsed * 0.09;

        const posAttr = netLineGeo.attributes.position as THREE.BufferAttribute;
        const arr = posAttr.array as Float32Array;

        for (let i = 0; i < nodeCount; i++) {
          const a = nodeAnchors[i];
          const nx = a.x + Math.sin(elapsed * 0.8 + a.phase) * a.ampX;
          const ny = a.y + Math.cos(elapsed * 0.7 + a.phase) * a.ampY;
          _dummy.position.set(nx, ny, a.z);
          _dummy.scale.setScalar(a.scale);
          _dummy.updateMatrix();
          nodeInstanced.setMatrixAt(i, _dummy.matrix);
        }
        nodeInstanced.instanceMatrix.needsUpdate = true;

        for (let e = 0; e < netEdges.length; e++) {
          const [i, j] = netEdges[e];
          const ai = nodeAnchors[i];
          const aj = nodeAnchors[j];
          const offset = e * 6;
          arr[offset] = ai.x + Math.sin(elapsed * 0.8 + ai.phase) * ai.ampX;
          arr[offset + 1] = ai.y + Math.cos(elapsed * 0.7 + ai.phase) * ai.ampY;
          arr[offset + 2] = ai.z;
          arr[offset + 3] = aj.x + Math.sin(elapsed * 0.8 + aj.phase) * aj.ampX;
          arr[offset + 4] = aj.y + Math.cos(elapsed * 0.7 + aj.phase) * aj.ampY;
          arr[offset + 5] = aj.z;
        }
        posAttr.needsUpdate = true;
      }

      // Smoothly transition Luminous Metallic Orbital Halos
      currentHaloScale = THREE.MathUtils.damp(currentHaloScale, p.haloScale, 4.0, dt);
      haloGroup.visible = currentHaloScale > 0.02;
      if (haloGroup.visible) {
        haloGroup.scale.setScalar(Math.max(0.001, currentHaloScale));
        haloRing1.rotation.z = elapsed * 0.16;
        haloRing2.rotation.z = -elapsed * 0.12;
        haloRing3.rotation.x = 0.22 + Math.sin(elapsed * 0.35) * 0.08;
      }
    }

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 90);
      }
    }

    function tick() {
      if (disposed) return;
      if (document.hidden) {
        frameId = window.setTimeout(tick, 300);
        return;
      }

      const dt = Math.min(0.05, clock.getDelta());
      updateScene(dt);
      renderer.render(scene, camera);

      if (prefersReducedMotion) {
        // Static studio frame only under reduced-motion accessibility preference
        return;
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = window.requestAnimationFrame(tick);
      }
    }

    // Initial render
    updateScene(0.016);
    renderer.render(scene, camera);
    if (!prefersReducedMotion) {
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = window.requestAnimationFrame(tick);
      }
    }

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);

      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden transition-opacity duration-500"
      style={{ opacity: preset.canvasOpacity }}
    >
      <div ref={mountRef} className="w-full h-full" />
    </div>
  );
};
