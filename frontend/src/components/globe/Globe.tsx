import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import * as THREE from 'three';
import type { GlobeLayersState, GlobeLocation } from '../../types';

export interface GlobeHandle {
  flyTo: (lat: number, lon: number, zoom?: number, resumeAutoRotate?: boolean) => void;
  zoomIn: () => void;
  zoomOut: () => void;
  recenter: () => void;
}

export interface GlobeTelemetryReading {
  bearingDeg: number;
  fovDeg: number;
}

interface GlobeProps {
  locations: GlobeLocation[];
  layers: GlobeLayersState;
  onSelectCountry: (countryId: string) => void;
  onTelemetryChange?: (reading: GlobeTelemetryReading) => void;
}

function latLngToVector3(lat: number, lon: number, radius: number): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
}

export const Globe = forwardRef<GlobeHandle, GlobeProps>(function Globe(
  { locations, layers, onSelectCountry, onTelemetryChange },
  ref
) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Refs for imperative camera/rotation control without recreating the WebGL context
  const targetRotationXRef = useRef<number>(0.25);
  const targetRotationYRef = useRef<number>(-0.4);
  const targetZoomRef = useRef<number>(240);
  const autoRotateRef = useRef<boolean>(true);
  const layersRef = useRef<GlobeLayersState>(layers);
  const onSelectCountryRef = useRef(onSelectCountry);
  const onTelemetryChangeRef = useRef(onTelemetryChange);

  // Scene group refs for dynamic layer visibility toggling
  const orbitGroupRef = useRef<THREE.Group | null>(null);
  const eezGroupRef = useRef<THREE.Group | null>(null);
  const radarRingsGroupRef = useRef<THREE.Group | null>(null);
  const markersGroupRef = useRef<THREE.Group | null>(null);

  useEffect(() => {
    layersRef.current = layers;
    if (orbitGroupRef.current) orbitGroupRef.current.visible = layers.satelliteOrbits;
    if (eezGroupRef.current) eezGroupRef.current.visible = layers.eezMaritimeLimits;
    if (radarRingsGroupRef.current) {
      radarRingsGroupRef.current.visible = layers.radarCoverageOverlays;
    }
    if (markersGroupRef.current) {
      markersGroupRef.current.visible = layers.strategicChokepoints;
    }
  }, [layers]);

  useEffect(() => {
    onSelectCountryRef.current = onSelectCountry;
  }, [onSelectCountry]);

  useEffect(() => {
    onTelemetryChangeRef.current = onTelemetryChange;
  }, [onTelemetryChange]);

  useImperativeHandle(ref, () => ({
    flyTo(lat: number, lon: number, zoom?: number, resumeAutoRotate = false) {
      autoRotateRef.current = resumeAutoRotate;
      targetRotationYRef.current = -(lon + 180) * (Math.PI / 180) - Math.PI / 2;
      targetRotationXRef.current = Math.max(-1.1, Math.min(1.1, lat * (Math.PI / 180)));
      if (typeof zoom === 'number') {
        targetZoomRef.current = Math.max(140, Math.min(360, zoom));
      }
    },
    zoomIn() {
      targetZoomRef.current = Math.max(140, targetZoomRef.current - 28);
    },
    zoomOut() {
      targetZoomRef.current = Math.min(360, targetZoomRef.current + 28);
    },
    recenter() {
      targetRotationXRef.current = 0.25;
      targetRotationYRef.current = -0.4;
      targetZoomRef.current = 240;
      autoRotateRef.current = true;
    },
  }));

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 580;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.z = targetZoomRef.current;

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    container.appendChild(renderer.domElement);

    // Lighting — preserved from Stitch Three.js scene
    const ambientLight = new THREE.AmbientLight(0x222a24, 1.2);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xe8eae4, 1.8);
    directionalLight.position.set(150, 100, 180);
    scene.add(directionalLight);

    const rimLight = new THREE.DirectionalLight(0x879b70, 2.0);
    rimLight.position.set(-150, -50, -100);
    scene.add(rimLight);

    const globeGroup = new THREE.Group();
    scene.add(globeGroup);

    // Earth Base Sphere
    const globeGeo = new THREE.SphereGeometry(70, 64, 64);
    const globeMat = new THREE.MeshPhongMaterial({
      color: 0x121714,
      emissive: 0x070a08,
      specular: 0x3a483f,
      shininess: 25,
    });
    const earthMesh = new THREE.Mesh(globeGeo, globeMat);
    globeGroup.add(earthMesh);

    // Tactical Grid Wireframe Shell
    const gridGeo = new THREE.SphereGeometry(70.5, 36, 18);
    const gridMat = new THREE.MeshBasicMaterial({
      color: 0x2b352e,
      wireframe: true,
      transparent: true,
      opacity: 0.35,
    });
    const gridMesh = new THREE.Mesh(gridGeo, gridMat);
    globeGroup.add(gridMesh);

    // Atmospheric Glow Outer Sphere
    const atmoGeo = new THREE.SphereGeometry(74, 48, 48);
    const atmoMat = new THREE.MeshBasicMaterial({
      color: 0x879b70,
      transparent: true,
      opacity: 0.08,
      side: THREE.BackSide,
    });
    const atmoMesh = new THREE.Mesh(atmoGeo, atmoMat);
    globeGroup.add(atmoMesh);

    // Procedural Dot Matrix (preserved from Stitch — stylistic demonstration points, not geographic boundaries)
    const pointsCount = 4800;
    const pointsGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(pointsCount * 3);
    const colors = new Float32Array(pointsCount * 3);

    for (let i = 0; i < pointsCount; i++) {
      const u = Math.random();
      const v = Math.random();
      const theta = u * 2.0 * Math.PI;
      const phi = Math.acos(2.0 * v - 1.0);
      const r = 70.8;

      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);

      const rnd = Math.random();
      if (rnd > 0.85) {
        colors[i * 3] = 0.78;
        colors[i * 3 + 1] = 0.73;
        colors[i * 3 + 2] = 0.62;
      } else if (rnd > 0.65) {
        colors[i * 3] = 0.53;
        colors[i * 3 + 1] = 0.61;
        colors[i * 3 + 2] = 0.44;
      } else {
        colors[i * 3] = 0.22;
        colors[i * 3 + 1] = 0.28;
        colors[i * 3 + 2] = 0.24;
      }
    }

    pointsGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    pointsGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const pointsMat = new THREE.PointsMaterial({
      size: 1.4,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
    });
    const continentPoints = new THREE.Points(pointsGeo, pointsMat);
    globeGroup.add(continentPoints);

    // Layer groups
    const markersGroup = new THREE.Group();
    const radarRingsGroup = new THREE.Group();
    const eezGroup = new THREE.Group();
    const orbitGroup = new THREE.Group();

    markersGroup.visible = layersRef.current.strategicChokepoints;
    radarRingsGroup.visible = layersRef.current.radarCoverageOverlays;
    eezGroup.visible = layersRef.current.eezMaritimeLimits;
    orbitGroup.visible = layersRef.current.satelliteOrbits;

    globeGroup.add(markersGroup);
    globeGroup.add(radarRingsGroup);
    globeGroup.add(eezGroup);
    scene.add(orbitGroup);

    markersGroupRef.current = markersGroup;
    radarRingsGroupRef.current = radarRingsGroup;
    eezGroupRef.current = eezGroup;
    orbitGroupRef.current = orbitGroup;

    // EEZ Maritime Limits overlay rings (shown when EEZ layer is enabled)
    const eezLatAngles = [-30, 0, 30];
    eezLatAngles.forEach((deg) => {
      const rad = (deg * Math.PI) / 180;
      const ringRadius = Math.cos(rad) * 71.2;
      const yOffset = Math.sin(rad) * 71.2;
      const eezRingGeo = new THREE.RingGeometry(ringRadius - 0.18, ringRadius + 0.18, 96);
      const eezRingMat = new THREE.MeshBasicMaterial({
        color: 0xc6b99d,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.32,
      });
      const eezRing = new THREE.Mesh(eezRingGeo, eezRingMat);
      eezRing.rotation.x = Math.PI / 2;
      eezRing.position.y = yOffset;
      eezGroup.add(eezRing);
    });

    // Country/Theatre Markers & Pulsing Rings
    const clickableMeshes: THREE.Mesh[] = [];
    const ringMeshes: { mesh: THREE.Mesh; material: THREE.MeshBasicMaterial }[] = [];

    locations.forEach((loc) => {
      const pos = latLngToVector3(loc.lat, loc.lon, 71.5);
      const colorHex = new THREE.Color(loc.color);

      const markerGeo = new THREE.SphereGeometry(loc.size, 16, 16);
      const markerMat = new THREE.MeshBasicMaterial({ color: colorHex });
      const marker = new THREE.Mesh(markerGeo, markerMat);
      marker.position.copy(pos);
      marker.userData = { countryId: loc.countryId, name: loc.name };
      markersGroup.add(marker);
      clickableMeshes.push(marker);

      const ringGeo = new THREE.RingGeometry(loc.size * 1.5, loc.size * 2.2, 24);
      const ringMat = new THREE.MeshBasicMaterial({
        color: colorHex,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.7,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.position.copy(pos);
      ring.lookAt(new THREE.Vector3(0, 0, 0));
      radarRingsGroup.add(ring);
      ringMeshes.push({ mesh: ring, material: ringMat });

      if (loc.alert) {
        const beamGeo = new THREE.CylinderGeometry(0.3, 0.3, 14, 8);
        const beamMat = new THREE.MeshBasicMaterial({
          color: 0xc65d59,
          transparent: true,
          opacity: 0.8,
        });
        const beam = new THREE.Mesh(beamGeo, beamMat);
        const beamPos = latLngToVector3(loc.lat, loc.lon, 78);
        beam.position.copy(beamPos);
        beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), pos.clone().normalize());
        markersGroup.add(beam);
      }
    });

    // Orbital Telemetry Ring + Satellite
    const orbitGeo = new THREE.RingGeometry(95, 95.8, 80);
    const orbitMat = new THREE.MeshBasicMaterial({
      color: 0x879b70,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.25,
    });
    const orbitMesh = new THREE.Mesh(orbitGeo, orbitMat);
    orbitMesh.rotation.x = Math.PI * 0.35;
    orbitMesh.rotation.y = Math.PI * 0.15;
    orbitGroup.add(orbitMesh);

    const satGeo = new THREE.BoxGeometry(2, 2, 3);
    const satMat = new THREE.MeshBasicMaterial({ color: 0xc6b99d });
    const satellite = new THREE.Mesh(satGeo, satMat);
    orbitGroup.add(satellite);

    // Interaction state
    let isDragging = false;
    let dragDistance = 0;
    let previousPos = { x: 0, y: 0 };
    let resumeTimer: number | null = null;

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const dom = renderer.domElement;

    const scheduleAutoRotateResume = () => {
      if (resumeTimer !== null) {
        window.clearTimeout(resumeTimer);
      }
      resumeTimer = window.setTimeout(() => {
        autoRotateRef.current = true;
      }, 3000);
    };

    const handleMouseDown = (e: MouseEvent) => {
      isDragging = true;
      dragDistance = 0;
      autoRotateRef.current = false;
      previousPos = { x: e.clientX, y: e.clientY };
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      const deltaX = e.clientX - previousPos.x;
      const deltaY = e.clientY - previousPos.y;
      dragDistance += Math.abs(deltaX) + Math.abs(deltaY);

      targetRotationYRef.current += deltaX * 0.005;
      targetRotationXRef.current = Math.max(
        -1.1,
        Math.min(1.1, targetRotationXRef.current + deltaY * 0.005)
      );
      previousPos = { x: e.clientX, y: e.clientY };
    };

    const handleMouseUp = (e: MouseEvent) => {
      if (!isDragging) return;
      isDragging = false;

      // Treat short clicks as marker selection via raycasting
      if (dragDistance < 6 && layersRef.current.strategicChokepoints) {
        const rect = dom.getBoundingClientRect();
        pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(clickableMeshes, false);
        if (hits.length > 0) {
          const hitCountryId = hits[0].object.userData.countryId as string | undefined;
          if (hitCountryId) {
            onSelectCountryRef.current(hitCountryId);
            return;
          }
        }
      }

      scheduleAutoRotateResume();
    };

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      targetZoomRef.current = Math.max(
        140,
        Math.min(360, targetZoomRef.current + e.deltaY * 0.08)
      );
    };

    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        isDragging = true;
        autoRotateRef.current = false;
        previousPos = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (!isDragging || e.touches.length !== 1) return;
      const deltaX = e.touches[0].clientX - previousPos.x;
      const deltaY = e.touches[0].clientY - previousPos.y;
      targetRotationYRef.current += deltaX * 0.006;
      targetRotationXRef.current = Math.max(
        -1.1,
        Math.min(1.1, targetRotationXRef.current + deltaY * 0.006)
      );
      previousPos = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    };

    const handleTouchEnd = () => {
      isDragging = false;
      scheduleAutoRotateResume();
    };

    dom.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    dom.addEventListener('wheel', handleWheel, { passive: false });
    dom.addEventListener('touchstart', handleTouchStart, { passive: true });
    dom.addEventListener('touchmove', handleTouchMove, { passive: true });
    dom.addEventListener('touchend', handleTouchEnd);

    // Responsive resizing
    const handleResize = () => {
      const newW = container.clientWidth || 640;
      const newH = container.clientHeight || 580;
      camera.aspect = newW / newH;
      camera.updateProjectionMatrix();
      renderer.setSize(newW, newH);
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    // Animation loop
    const clock = new THREE.Clock();
    let frameId = 0;
    let lastTelemetryTick = 0;

    const animate = () => {
      frameId = window.requestAnimationFrame(animate);
      const time = clock.getElapsedTime();

      if (autoRotateRef.current) {
        targetRotationYRef.current += 0.0018;
      }

      globeGroup.rotation.y += (targetRotationYRef.current - globeGroup.rotation.y) * 0.05;
      globeGroup.rotation.x += (targetRotationXRef.current - globeGroup.rotation.x) * 0.05;
      camera.position.z += (targetZoomRef.current - camera.position.z) * 0.08;

      ringMeshes.forEach(({ mesh, material }) => {
        const s = 1.0 + Math.sin(time * 3.5) * 0.35;
        mesh.scale.set(s, s, s);
        material.opacity = 0.4 + Math.cos(time * 3.5) * 0.3;
      });

      const satAngle = time * 0.4;
      const orbitR = 95.4;
      satellite.position.set(
        Math.cos(satAngle) * orbitR * Math.cos(Math.PI * 0.15),
        Math.sin(satAngle) * orbitR * Math.cos(Math.PI * 0.35),
        Math.sin(satAngle) * orbitR * Math.sin(Math.PI * 0.35)
      );

      if (onTelemetryChangeRef.current && time - lastTelemetryTick > 0.35) {
        lastTelemetryTick = time;
        const rawDeg = ((-globeGroup.rotation.y * 180) / Math.PI) % 360;
        const bearingDeg = Math.round((rawDeg + 360) % 360);
        const fovDeg = Number((45 * (camera.position.z / 240) * 1.298).toFixed(1));
        onTelemetryChangeRef.current({ bearingDeg, fovDeg });
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      window.cancelAnimationFrame(frameId);
      if (resumeTimer !== null) window.clearTimeout(resumeTimer);
      resizeObserver.disconnect();
      dom.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      dom.removeEventListener('wheel', handleWheel);
      dom.removeEventListener('touchstart', handleTouchStart);
      dom.removeEventListener('touchmove', handleTouchMove);
      dom.removeEventListener('touchend', handleTouchEnd);

      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Points) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });

      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [locations]);

  return (
    <div
      ref={containerRef}
      className="w-full h-full cursor-grab active:cursor-grabbing"
      aria-label="Interactive 3D Tactical Earth Globe"
    />
  );
});
