import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import headBustData from '../../assets/headBustMesh.json';

const ZONE_NAMES = headBustData.zoneNames;

// Build deduplicated quad-perimeter edges, triangle indices, and per-edge zone tags
function buildMeshBuffers() {
  const posArr = new Float32Array(headBustData.positions);
  const vertZones = headBustData.vertexZones;
  const vertCount = posArr.length / 3;

  const bustQuads = headBustData.bustQuads;
  const eyeQuads = headBustData.eyeQuads;

  // Compute smooth per-vertex normals for 3D normal-dispersion & fresnel rim lighting
  const triIndices = [];
  for (let i = 0; i < bustQuads.length; i += 4) {
    const a = bustQuads[i];
    const b = bustQuads[i + 1];
    const c = bustQuads[i + 2];
    const d = bustQuads[i + 3];
    triIndices.push(a, b, c, a, c, d);
  }

  const eyeTriIndices = [];
  for (let i = 0; i < eyeQuads.length; i += 4) {
    const a = eyeQuads[i];
    const b = eyeQuads[i + 1];
    const c = eyeQuads[i + 2];
    const d = eyeQuads[i + 3];
    eyeTriIndices.push(a, b, c, a, c, d);
  }

  // Unique quad perimeter edges (NO diagonal triangulation lines!)
  const extractEdges = (quadList, isEye = false) => {
    const seen = new Set();
    const edgePositions = [];
    const edgeZones = [];
    const edgeDepthBias = [];

    for (let i = 0; i < quadList.length; i += 4) {
      const q = [quadList[i], quadList[i + 1], quadList[i + 2], quadList[i + 3]];
      for (let e = 0; e < 4; e++) {
        const u = q[e];
        const v = q[(e + 1) % 4];
        const key = u < v ? `${u}_${v}` : `${v}_${u}`;
        if (seen.has(key)) continue;
        seen.add(key);

        edgePositions.push(
          posArr[u * 3], posArr[u * 3 + 1], posArr[u * 3 + 2],
          posArr[v * 3], posArr[v * 3 + 1], posArr[v * 3 + 2],
        );

        const zu = vertZones[u];
        const zv = vertZones[v];
        const zTag = isEye ? 0 : zu || zv || 0;
        edgeZones.push(zTag, zTag);

        // Front-face bias based on Z coordinate so face mesh reads crisply and fades gently toward back/shoulders
        const avgZ = (posArr[u * 3 + 2] + posArr[v * 3 + 2]) * 0.5;
        const avgY = (posArr[u * 3 + 1] + posArr[v * 3 + 1]) * 0.5;
        const bias = Math.max(0.28, Math.min(1, 0.58 + avgZ * 0.45 + (avgY > -0.35 ? 0.14 : 0)));
        edgeDepthBias.push(bias, bias);
      }
    }

    return {
      positions: new Float32Array(edgePositions),
      zones: new Float32Array(edgeZones),
      depthBias: new Float32Array(edgeDepthBias),
    };
  };

  const bustEdges = extractEdges(bustQuads, false);
  const eyeEdges = extractEdges(eyeQuads, true);

  // Per-zone representative 3D anchor (average of zone vertices) for projected HUD markers
  const sums = {};
  const counts = {};
  for (let i = 0; i < vertCount; i++) {
    const zid = vertZones[i];
    if (!zid) continue;
    // Use positive X side (viewer-facing 3/4 right cheek/eye/jaw) for asymmetric side anchors
    const x = posArr[i * 3];
    const y = posArr[i * 3 + 1];
    const z = posArr[i * 3 + 2];
    if ((zid === 3 || zid === 4 || zid === 6 || zid === 7 || zid === 11) && x < 0.05) continue;
    if (!sums[zid]) {
      sums[zid] = [0, 0, 0];
      counts[zid] = 0;
    }
    sums[zid][0] += x;
    sums[zid][1] += y;
    sums[zid][2] += z;
    counts[zid] += 1;
  }

  const zoneAnchors = {};
  for (let zid = 1; zid < ZONE_NAMES.length; zid++) {
    if (counts[zid]) {
      zoneAnchors[ZONE_NAMES[zid]] = new THREE.Vector3(
        sums[zid][0] / counts[zid],
        sums[zid][1] / counts[zid],
        sums[zid][2] / counts[zid],
      );
    }
  }

  return {
    posArr,
    vertZones: new Float32Array(vertZones),
    triIndices,
    eyeTriIndices,
    bustEdges,
    eyeEdges,
    zoneAnchors,
  };
}

export default function Head3DCanvas({ activeZone, hoveredZone, onSelect, onHover, morphSeed, zoneProjectionRef }) {
  const mountRef = useRef(null);
  const stateRef = useRef({
    activeId: activeZone ? ZONE_NAMES.indexOf(activeZone) : 0,
    hoverId: hoveredZone ? ZONE_NAMES.indexOf(hoveredZone) : 0,
    morphStart: 0,
    morphFull: false,
    onSelect,
    onHover,
    zoneProjectionRef,
  });

  useEffect(() => {
    stateRef.current.activeId = activeZone ? ZONE_NAMES.indexOf(activeZone) : 0;
    stateRef.current.hoverId = hoveredZone ? ZONE_NAMES.indexOf(hoveredZone) : 0;
    stateRef.current.onSelect = onSelect;
    stateRef.current.onHover = onHover;
    stateRef.current.zoneProjectionRef = zoneProjectionRef;
  }, [activeZone, hoveredZone, onSelect, onHover, zoneProjectionRef]);

  useEffect(() => {
    if (morphSeed > 0) {
      stateRef.current.morphStart = performance.now();
      stateRef.current.morphFull = !activeZone;
    }
  }, [morphSeed, activeZone]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const data = buildMeshBuffers();

    const width = container.clientWidth || 440;
    const height = container.clientHeight || 540;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(31, width / height, 0.1, 50);
    camera.position.set(0.05, 0.06, 5.15);

    const bustGroup = new THREE.Group();
    // Signature 3/4 pose: facing LEFT (-Y rotation) and tilted slightly UPWARD (-X rotation)
    const BASE_ROT_Y = -0.68;
    const BASE_ROT_X = -0.14;
    bustGroup.rotation.set(BASE_ROT_X, BASE_ROT_Y, 0);
    scene.add(bustGroup);

    // 1. Solid occlusion surface (hidden-line removal + subtle dark navy fresnel shading + active zone tint)
    const surfGeo = new THREE.BufferGeometry();
    surfGeo.setAttribute('position', new THREE.BufferAttribute(data.posArr, 3));
    surfGeo.setAttribute('aZone', new THREE.BufferAttribute(data.vertZones, 1));
    surfGeo.setIndex(data.triIndices);
    surfGeo.computeVertexNormals();

    const surfUniforms = {
      uActiveZone: { value: 0 },
      uHoverZone: { value: 0 },
    };

    const surfMat = new THREE.ShaderMaterial({
      uniforms: surfUniforms,
      polygonOffset: true,
      polygonOffsetFactor: 1.5,
      polygonOffsetUnits: 1.5,
      vertexShader: `
        attribute float aZone;
        varying vec3 vNormalView;
        varying vec3 vViewPos;
        varying float vZone;
        varying float vLocalY;
        void main() {
          vZone = aZone;
          vLocalY = position.y;
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vViewPos = -mvPos.xyz;
          vNormalView = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform float uActiveZone;
        uniform float uHoverZone;
        varying vec3 vNormalView;
        varying vec3 vViewPos;
        varying float vZone;
        varying float vLocalY;
        void main() {
          vec3 V = normalize(vViewPos);
          vec3 N = normalize(vNormalView);
          float fresnel = pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 2.8);

          // Deep clinic navy matching #050d1f with subtle sculpted rim glow
          vec3 baseCol = vec3(0.020, 0.051, 0.122);
          vec3 rimCol = vec3(0.14, 0.12, 0.16);
          vec3 col = mix(baseCol, rimCol, fresnel * 0.55);

          float isAct = (uActiveZone > 0.5 && abs(vZone - uActiveZone) < 0.25) ? 1.0 : 0.0;
          float isHov = (uHoverZone > 0.5 && abs(vZone - uHoverZone) < 0.25) ? 1.0 : 0.0;

          vec3 gold = vec3(0.831, 0.686, 0.216);
          col = mix(col, gold * 0.45, isHov * 0.28);
          col = mix(col, gold * 0.68, isAct * 0.42);

          // Graceful fade at bottom shoulder/chest rim
          float bottomFade = smoothstep(-1.26, -0.78, vLocalY);
          col = mix(baseCol, col, bottomFade);

          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });

    const bustMesh = new THREE.Mesh(surfGeo, surfMat);
    bustGroup.add(bustMesh);

    // Eyeball occlusion spheres
    const eyeSurfGeo = new THREE.BufferGeometry();
    eyeSurfGeo.setAttribute('position', new THREE.BufferAttribute(data.posArr, 3));
    eyeSurfGeo.setIndex(data.eyeTriIndices);
    eyeSurfGeo.computeVertexNormals();
    const eyeSurfMat = new THREE.MeshBasicMaterial({
      color: 0x050d1f,
      polygonOffset: true,
      polygonOffsetFactor: 1.5,
      polygonOffsetUnits: 1.5,
    });
    bustGroup.add(new THREE.Mesh(eyeSurfGeo, eyeSurfMat));

    // 2. Crisp topological quad wireframe lines (bust + eyes)
    const createEdgeLayer = (edgeData, baseOpacityScale = 1.0) => {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(edgeData.positions, 3));
      geo.setAttribute('aZone', new THREE.BufferAttribute(edgeData.zones, 1));
      geo.setAttribute('aBias', new THREE.BufferAttribute(edgeData.depthBias, 1));

      const mat = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: {
          uActiveZone: { value: 0 },
          uHoverZone: { value: 0 },
          uOpacityScale: { value: baseOpacityScale },
        },
        vertexShader: `
          attribute float aZone;
          attribute float aBias;
          varying float vZone;
          varying float vBias;
          varying float vLocalY;
          void main() {
            vZone = aZone;
            vBias = aBias;
            vLocalY = position.y;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform float uActiveZone;
          uniform float uHoverZone;
          uniform float uOpacityScale;
          varying float vZone;
          varying float vBias;
          varying float vLocalY;
          void main() {
            float isAct = (uActiveZone > 0.5 && abs(vZone - uActiveZone) < 0.25) ? 1.0 : 0.0;
            float isHov = (uHoverZone > 0.5 && abs(vZone - uHoverZone) < 0.25) ? 1.0 : 0.0;

            vec3 ivoryGold = vec3(0.92, 0.87, 0.74);
            vec3 brightGold = vec3(1.0, 0.91, 0.66);

            float hasFocus = (uActiveZone > 0.5 || uHoverZone > 0.5) ? 1.0 : 0.0;
            float baseAlpha = vBias * 0.44 * uOpacityScale;
            if (hasFocus > 0.5 && isAct < 0.5 && isHov < 0.5) {
              baseAlpha *= 0.62;
            }

            float bottomFade = smoothstep(-1.26, -0.78, vLocalY);
            vec3 col = mix(ivoryGold, brightGold, max(isAct, isHov * 0.85));
            float alpha = max(baseAlpha, max(isAct * 0.96, isHov * 0.78)) * bottomFade;
            gl_FragColor = vec4(col, alpha);
          }
        `,
      });
      return { mesh: new THREE.LineSegments(geo, mat), mat };
    };

    const bustEdgesLayer = createEdgeLayer(data.bustEdges, 1.0);
    const eyeEdgesLayer = createEdgeLayer(data.eyeEdges, 1.35);
    bustGroup.add(bustEdgesLayer.mesh);
    bustGroup.add(eyeEdgesLayer.mesh);

    // 3. Luminous vertex dot-matrix with organic 3D breathing & scatter-reform pulse
    const ptsGeo = new THREE.BufferGeometry();
    ptsGeo.setAttribute('position', new THREE.BufferAttribute(data.posArr, 3));
    ptsGeo.setAttribute('normal', surfGeo.getAttribute('normal'));
    ptsGeo.setAttribute('aZone', new THREE.BufferAttribute(data.vertZones, 1));

    const ptsMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
        uActiveZone: { value: 0 },
        uHoverZone: { value: 0 },
        uMorphPulse: { value: 0 },
        uMorphFull: { value: 0 },
      },
      vertexShader: `
        attribute float aZone;
        uniform float uTime;
        uniform float uPixelRatio;
        uniform float uActiveZone;
        uniform float uHoverZone;
        uniform float uMorphPulse;
        uniform float uMorphFull;
        varying float vZone;
        varying float vAlpha;
        void main() {
          vZone = aZone;
          float isAct = (uActiveZone > 0.5 && abs(aZone - uActiveZone) < 0.25) ? 1.0 : 0.0;
          float isHov = (uHoverZone > 0.5 && abs(aZone - uHoverZone) < 0.25) ? 1.0 : 0.0;

          vec3 pos = position;
          // Subtle 3D surface wave inspired by reference dot-matrix video
          float wave = sin(uTime * 1.6 + position.y * 4.5 + position.x * 3.0) * 0.004;
          pos += normal * wave;

          // Scatter-and-reform transition along surface normal
          float applyMorph = (uMorphFull > 0.5 || isAct > 0.5) ? 1.0 : 0.0;
          float jitter = fract(sin(dot(position.xy, vec2(12.9898, 78.233))) * 43758.5453);
          pos += normal * (uMorphPulse * applyMorph * (0.04 + jitter * 0.14));

          vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
          gl_Position = projectionMatrix * mvPos;

          float baseSize = 2.0 + isAct * 2.2 + isHov * 1.5 + wave * 40.0;
          gl_PointSize = baseSize * uPixelRatio * (3.8 / max(1.0, -mvPos.z));

          float bottomFade = smoothstep(-1.26, -0.78, position.y);
          float frontFactor = smoothstep(-0.8, 1.0, position.z);
          vAlpha = (0.20 + frontFactor * 0.34) * bottomFade;
          if (isAct > 0.5) vAlpha = 0.95;
          else if (isHov > 0.5) vAlpha = 0.78;
        }
      `,
      fragmentShader: `
        uniform float uActiveZone;
        uniform float uHoverZone;
        varying float vZone;
        varying float vAlpha;
        void main() {
          vec2 c = gl_PointCoord - vec2(0.5);
          float r = length(c);
          if (r > 0.5) discard;
          float soft = smoothstep(0.5, 0.1, r);

          float isAct = (uActiveZone > 0.5 && abs(vZone - uActiveZone) < 0.25) ? 1.0 : 0.0;
          float isHov = (uHoverZone > 0.5 && abs(vZone - uHoverZone) < 0.25) ? 1.0 : 0.0;

          vec3 ivory = vec3(0.98, 0.96, 0.90);
          vec3 gold = vec3(1.0, 0.88, 0.52);
          vec3 col = mix(ivory, gold, max(isAct, isHov * 0.8));

          gl_FragColor = vec4(col, soft * vAlpha);
        }
      `,
    });

    const pointsCloud = new THREE.Points(ptsGeo, ptsMat);
    bustGroup.add(pointsCloud);

    // Raycaster & pointer interaction (hover highlight + click select + gentle drag inspect)
    const raycaster = new THREE.Raycaster();
    const pointerNDC = new THREE.Vector2();
    let pointerInside = false;
    let isDragging = false;
    let dragStartX = 0;
    let dragStartY = 0;
    let dragMoved = false;
    let targetOffsetY = 0;
    let targetOffsetX = 0;
    let dragOffsetY = 0;
    let dragOffsetX = 0;

    const pickZone = (clientX, clientY) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointerNDC, camera);
      const hits = raycaster.intersectObject(bustMesh, false);
      if (!hits.length) return 0;

      const hit = hits[0];
      const face = hit.face;
      if (!face) return 0;

      // Pick closest vertex of hit triangle
      const candidates = [face.a, face.b, face.c];
      let bestZid = 0;
      let bestDist = Infinity;
      const tmp = new THREE.Vector3();
      for (const vi of candidates) {
        tmp.set(data.posArr[vi * 3], data.posArr[vi * 3 + 1], data.posArr[vi * 3 + 2]);
        bustGroup.localToWorld(tmp);
        const d = tmp.distanceToSquared(hit.point);
        const zid = data.vertZones[vi];
        if (zid > 0 && d < bestDist) {
          bestDist = d;
          bestZid = zid;
        }
      }
      return bestZid;
    };

    const handlePointerDown = (e) => {
      isDragging = true;
      dragMoved = false;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
    };

    const handlePointerMove = (e) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerInside = true;
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;

      if (isDragging) {
        const dx = e.clientX - dragStartX;
        const dy = e.clientY - dragStartY;
        if (Math.hypot(dx, dy) > 4) dragMoved = true;
        dragOffsetY = Math.max(-0.55, Math.min(0.95, dragOffsetY + dx * 0.0055));
        dragOffsetX = Math.max(-0.28, Math.min(0.28, dragOffsetX + dy * 0.004));
        dragStartX = e.clientX;
        dragStartY = e.clientY;
        renderer.domElement.style.cursor = 'grabbing';
        return;
      }

      targetOffsetY = nx * 0.16;
      targetOffsetX = ny * 0.1;

      const zid = pickZone(e.clientX, e.clientY);
      const zoneName = zid > 0 ? ZONE_NAMES[zid] : null;
      renderer.domElement.style.cursor = zoneName ? 'pointer' : 'grab';
      stateRef.current.onHover?.(zoneName);
    };

    const handlePointerUp = (e) => {
      if (!isDragging) return;
      isDragging = false;
      if (!dragMoved) {
        const zid = pickZone(e.clientX, e.clientY);
        if (zid > 0) {
          stateRef.current.onSelect?.(ZONE_NAMES[zid]);
        }
      }
      renderer.domElement.style.cursor = 'grab';
    };

    const handlePointerLeave = () => {
      isDragging = false;
      pointerInside = false;
      targetOffsetX = 0;
      targetOffsetY = 0;
      stateRef.current.onHover?.(null);
    };

    const domEl = renderer.domElement;
    domEl.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    domEl.addEventListener('pointerleave', handlePointerLeave);

    // ResizeObserver for crisp responsive viewport
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(200, entry.contentRect.width);
        const h = Math.max(200, entry.contentRect.height);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });
    resizeObserver.observe(container);

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    let rafId = 0;
    let isVisible = true;

    const visObserver = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible && !rafId) {
          rafId = requestAnimationFrame(animate);
        } else if (!isVisible && rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { threshold: 0.02 }
    );
    visObserver.observe(container);

    const projVec = new THREE.Vector3();

    const animate = (now) => {
      if (!isVisible) {
        rafId = 0;
        return;
      }
      const t = now * 0.001;
      const { activeId, hoverId, morphStart, morphFull, zoneProjectionRef: projRef } = stateRef.current;

      // Decay drag offset smoothly back toward signature 3/4 left-upward pose when not dragging
      if (!isDragging) {
        dragOffsetX *= 0.96;
        dragOffsetY *= 0.96;
      }

      const targetRotY = BASE_ROT_Y + targetOffsetY + dragOffsetY + (reducedMotion ? 0 : Math.sin(t * 0.55) * 0.025);
      const targetRotX = BASE_ROT_X + targetOffsetX + dragOffsetX + (reducedMotion ? 0 : Math.cos(t * 0.45) * 0.015);
      bustGroup.rotation.y += (targetRotY - bustGroup.rotation.y) * 0.1;
      bustGroup.rotation.x += (targetRotX - bustGroup.rotation.x) * 0.1;
      if (!reducedMotion) {
        bustGroup.position.y = Math.sin(t * 0.9) * 0.025;
      }

      const elapsedMorph = morphStart > 0 ? Math.max(0, (now - morphStart) / 1000) : 99;
      const morphPulse =
        elapsedMorph < 1.0
          ? Math.sin(Math.min(1, elapsedMorph / 0.92) * Math.PI) * Math.exp(-elapsedMorph * 2.1)
          : 0;

      surfUniforms.uActiveZone.value = activeId;
      surfUniforms.uHoverZone.value = hoverId;
      bustEdgesLayer.mat.uniforms.uActiveZone.value = activeId;
      bustEdgesLayer.mat.uniforms.uHoverZone.value = hoverId;
      eyeEdgesLayer.mat.uniforms.uActiveZone.value = activeId;
      eyeEdgesLayer.mat.uniforms.uHoverZone.value = hoverId;

      ptsMat.uniforms.uTime.value = reducedMotion ? 0 : t;
      ptsMat.uniforms.uActiveZone.value = activeId;
      ptsMat.uniforms.uHoverZone.value = hoverId;
      ptsMat.uniforms.uMorphPulse.value = morphPulse;
      ptsMat.uniforms.uMorphFull.value = morphFull ? 1 : 0;

      renderer.render(scene, camera);

      if (projRef) {
        const activeName = activeId > 0 ? ZONE_NAMES[activeId] : null;
        const anchor = activeName ? data.zoneAnchors[activeName] : null;
        if (anchor) {
          bustGroup.updateMatrixWorld();
          projVec.copy(anchor).applyMatrix4(bustGroup.matrixWorld).project(camera);
          projRef.current = {
            nx: (projVec.x + 1) * 0.5,
            ny: (1 - projVec.y) * 0.5,
            el: container,
          };
        } else {
          projRef.current = { nx: 0.48, ny: 0.45, el: container };
        }
      }

      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      visObserver.disconnect();
      resizeObserver.disconnect();
      domEl.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      domEl.removeEventListener('pointerleave', handlePointerLeave);
      surfGeo.dispose();
      surfMat.dispose();
      eyeSurfGeo.dispose();
      eyeSurfMat.dispose();
      bustEdgesLayer.mesh.geometry.dispose();
      bustEdgesLayer.mat.dispose();
      eyeEdgesLayer.mesh.geometry.dispose();
      eyeEdgesLayer.mat.dispose();
      ptsGeo.dispose();
      ptsMat.dispose();
      renderer.dispose();
      if (domEl.parentNode === container) {
        container.removeChild(domEl);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      className="relative w-full h-full touch-none"
      aria-label="Modelo anatómico 3D interactivo del rostro"
    />
  );
}
