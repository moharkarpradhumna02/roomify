import React, { useEffect, useImperativeHandle, useRef, forwardRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { FurnitureItem, RoomConfig } from '../../types/roomify';
import { buildFurnitureMesh, createFloorTexture, createWallTexture } from './furnitureBuilder';

export interface Room3DCanvasHandle {
  captureThumbnail: () => string | null;
  zoomBy: (delta: number) => void;
  panBy: (dx: number, dz: number) => void;
  resetCamera: () => void;
}

interface Room3DCanvasProps {
  room: RoomConfig;
  viewMode?: '3D' | '2D';
  interactive?: boolean;
  autoRotate?: boolean;
  showWalls?: boolean;
  showGrid?: boolean;
  selectedFurnitureId?: string | null;
  onSelectFurniture?: (id: string | null) => void;
  onMoveFurniture?: (id: string, posX: number, posZ: number) => void;
  onZoomChange?: (percent: number) => void;
  className?: string;
}

export const Room3DCanvas = forwardRef<Room3DCanvasHandle, Room3DCanvasProps>(
  (
    {
      room,
      viewMode = '3D',
      interactive = true,
      autoRotate = false,
      showWalls = true,
      showGrid = true,
      selectedFurnitureId = null,
      onSelectFurniture,
      onMoveFurniture,
      onZoomChange,
      className = '',
    },
    ref
  ) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
    const sceneRef = useRef<THREE.Scene | null>(null);
    const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
    const controlsRef = useRef<OrbitControls | null>(null);
    const roomGroupRef = useRef<THREE.Group | null>(null);
    const furnitureGroupRef = useRef<THREE.Group | null>(null);
    const selectionRingRef = useRef<THREE.Mesh | null>(null);

    const onSelectRef = useRef(onSelectFurniture);
    const onMoveRef = useRef(onMoveFurniture);
    const onZoomRef = useRef(onZoomChange);
    onSelectRef.current = onSelectFurniture;
    onMoveRef.current = onMoveFurniture;
    onZoomRef.current = onZoomChange;

    const roomW = Math.max(2.6, room.width / 55);
    const roomL = Math.max(2.6, room.length / 55);
    const roomH = Math.max(1.8, room.height / 75);

    useImperativeHandle(ref, () => ({
      captureThumbnail: () => {
        if (!rendererRef.current || !sceneRef.current || !cameraRef.current) return null;
        rendererRef.current.render(sceneRef.current, cameraRef.current);
        return rendererRef.current.domElement.toDataURL('image/png');
      },
      zoomBy: (delta: number) => {
        const cam = cameraRef.current;
        const ctrl = controlsRef.current;
        if (!cam || !ctrl) return;
        const dir = new THREE.Vector3().subVectors(cam.position, ctrl.target);
        const len = THREE.MathUtils.clamp(dir.length() + delta, 4.2, 16);
        dir.setLength(len);
        cam.position.copy(ctrl.target).add(dir);
        ctrl.update();
      },
      panBy: (dx: number, dz: number) => {
        const cam = cameraRef.current;
        const ctrl = controlsRef.current;
        if (!cam || !ctrl) return;
        ctrl.target.x += dx;
        ctrl.target.z += dz;
        cam.position.x += dx;
        cam.position.z += dz;
        ctrl.update();
      },
      resetCamera: () => {
        const cam = cameraRef.current;
        const ctrl = controlsRef.current;
        if (!cam || !ctrl) return;
        ctrl.target.set(0, 0.7, 0);
        if (viewMode === '2D') {
          cam.position.set(0, 9.5, 0.01);
        } else {
          cam.position.set(6.4, 5.4, 6.4);
        }
        ctrl.update();
      },
    }));

    // Initialize Scene, Renderer, Camera, Lights, Controls once
    useEffect(() => {
      const container = containerRef.current;
      if (!container) return;

      const scene = new THREE.Scene();
      scene.background = null;
      sceneRef.current = scene;

      const width = container.clientWidth || 800;
      const height = container.clientHeight || 600;

      const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
      camera.position.set(6.4, 5.4, 6.4);
      cameraRef.current = camera;

      const renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        preserveDrawingBuffer: true,
      });
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.08;
      const pmremGenerator = new THREE.PMREMGenerator(renderer);
      const envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
      scene.environment = envTexture;
      container.innerHTML = '';
      container.appendChild(renderer.domElement);
      rendererRef.current = renderer;

      const controls = new OrbitControls(camera, renderer.domElement);
      controls.target.set(0, 0.7, 0);
      controls.enableDamping = true;
      controls.dampingFactor = 0.07;
      controls.maxPolarAngle = Math.PI / 2.08;
      controls.minDistance = 4.2;
      controls.maxDistance = 16;
      controls.enabled = interactive;
      controls.autoRotate = autoRotate;
      controls.autoRotateSpeed = 0.85;
      controls.update();
      controlsRef.current = controls;

      // Ambient + Directional Sun + Fill Light
      const hemi = new THREE.HemisphereLight('#FFFFFF', '#DCE8E2', 0.85);
      hemi.name = 'hemiLight';
      scene.add(hemi);

      const dirLight = new THREE.DirectionalLight('#FFFBF2', 1.35);
      dirLight.name = 'sunLight';
      dirLight.position.set(5.5, 9, 4.5);
      dirLight.castShadow = true;
      dirLight.shadow.mapSize.width = 1024;
      dirLight.shadow.mapSize.height = 1024;
      dirLight.shadow.camera.near = 1;
      dirLight.shadow.camera.far = 25;
      dirLight.shadow.camera.left = -5;
      dirLight.shadow.camera.right = 5;
      dirLight.shadow.camera.top = 5;
      dirLight.shadow.camera.bottom = -5;
      dirLight.shadow.bias = -0.0005;
      scene.add(dirLight);

      const fillLight = new THREE.DirectionalLight('#E2F6ED', 0.45);
      fillLight.position.set(-5, 4, -4);
      scene.add(fillLight);

      const roomGroup = new THREE.Group();
      scene.add(roomGroup);
      roomGroupRef.current = roomGroup;

      const furnGroup = new THREE.Group();
      scene.add(furnGroup);
      furnitureGroupRef.current = furnGroup;

      // Selection highlight ring
      const selRing = new THREE.Mesh(
        new THREE.RingGeometry(0.55, 0.63, 36),
        new THREE.MeshBasicMaterial({ color: '#48A983', side: THREE.DoubleSide, transparent: true, opacity: 0.9 })
      );
      selRing.rotation.x = -Math.PI / 2;
      selRing.position.y = 0.025;
      selRing.visible = false;
      scene.add(selRing);
      selectionRingRef.current = selRing;

      // Dragging & Raycasting for furniture
      const raycaster = new THREE.Raycaster();
      const pointer = new THREE.Vector2();
      const floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
      const intersectPoint = new THREE.Vector3();
      let draggingId: string | null = null;
      let dragOffset = new THREE.Vector3();

      const updatePointer = (e: PointerEvent) => {
        const rect = renderer.domElement.getBoundingClientRect();
        pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      };

      const onPointerDown = (e: PointerEvent) => {
        if (!interactive) return;
        updatePointer(e);
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(furnGroup.children, true);
        if (hits.length > 0) {
          let obj: THREE.Object3D | null = hits[0].object;
          while (obj && !obj.userData?.furnitureId) {
            obj = obj.parent;
          }
          if (obj && obj.userData?.furnitureId) {
            draggingId = obj.userData.furnitureId as string;
            controls.enabled = false;
            onSelectRef.current?.(draggingId);
            if (raycaster.ray.intersectPlane(floorPlane, intersectPoint)) {
              dragOffset.copy(obj.position).sub(intersectPoint);
            }
            return;
          }
        }
        onSelectRef.current?.(null);
      };

      const onPointerMove = (e: PointerEvent) => {
        if (!draggingId) return;
        updatePointer(e);
        raycaster.setFromCamera(pointer, camera);
        if (raycaster.ray.intersectPlane(floorPlane, intersectPoint)) {
          const targetObj = furnGroup.children.find((c) => c.userData?.furnitureId === draggingId);
          if (targetObj) {
            const nx = THREE.MathUtils.clamp(intersectPoint.x + dragOffset.x, -2.2, 2.2);
            const nz = THREE.MathUtils.clamp(intersectPoint.z + dragOffset.z, -2.2, 2.2);
            targetObj.position.x = nx;
            targetObj.position.z = nz;
            if (selectionRingRef.current) {
              selectionRingRef.current.position.set(nx, 0.025, nz);
            }
          }
        }
      };

      const onPointerUp = () => {
        if (draggingId) {
          const targetObj = furnGroup.children.find((c) => c.userData?.furnitureId === draggingId);
          if (targetObj) {
            onMoveRef.current?.(draggingId, Number(targetObj.position.x.toFixed(2)), Number(targetObj.position.z.toFixed(2)));
          }
          draggingId = null;
          controls.enabled = interactive;
        }
      };

      renderer.domElement.addEventListener('pointerdown', onPointerDown);
      window.addEventListener('pointermove', onPointerMove);
      window.addEventListener('pointerup', onPointerUp);

      const handleResize = () => {
        if (!container) return;
        const w = container.clientWidth || 800;
        const h = container.clientHeight || 600;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      };
      const resizeObserver = new ResizeObserver(handleResize);
      resizeObserver.observe(container);

      let frameId = 0;
      let lastZoomReported = -1;
      const animate = () => {
        frameId = requestAnimationFrame(animate);
        controls.update();
        const dist = camera.position.distanceTo(controls.target);
        const pct = Math.round(THREE.MathUtils.clamp((1 - (dist - 4.2) / (16 - 4.2)) * 85 + 15, 15, 100));
        if (pct !== lastZoomReported) {
          lastZoomReported = pct;
          onZoomRef.current?.(pct);
        }
        renderer.render(scene, camera);
      };
      animate();

      return () => {
        cancelAnimationFrame(frameId);
        resizeObserver.disconnect();
        renderer.domElement.removeEventListener('pointerdown', onPointerDown);
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerup', onPointerUp);
        controls.dispose();
        renderer.dispose();
      };
    }, [interactive, autoRotate]);

    // Update 2D / 3D Camera Position
    useEffect(() => {
      const cam = cameraRef.current;
      const ctrl = controlsRef.current;
      if (!cam || !ctrl) return;
      if (viewMode === '2D') {
        cam.position.set(0, 9.6, 0.01);
        ctrl.target.set(0, 0, 0);
        ctrl.enableRotate = false;
      } else {
        cam.position.set(6.4, 5.4, 6.4);
        ctrl.target.set(0, 0.7, 0);
        ctrl.enableRotate = interactive;
      }
      ctrl.update();
    }, [viewMode, interactive]);

    // Update Lighting Preset & Intensity
    useEffect(() => {
      const scene = sceneRef.current;
      if (!scene) return;
      const sun = scene.getObjectByName('sunLight') as THREE.DirectionalLight | undefined;
      const hemi = scene.getObjectByName('hemiLight') as THREE.HemisphereLight | undefined;
      if (!sun || !hemi) return;

      const intensity = room.lightingIntensity ?? 1.0;
      if (room.lightingPreset === 'Golden Hour') {
        sun.color.set('#FFD8A8');
        sun.intensity = 1.5 * intensity;
        hemi.intensity = 0.7 * intensity;
      } else if (room.lightingPreset === 'Evening Warm') {
        sun.color.set('#FFB87A');
        sun.intensity = 0.85 * intensity;
        hemi.intensity = 0.45 * intensity;
      } else if (room.lightingPreset === 'Studio') {
        sun.color.set('#FFFFFF');
        sun.intensity = 1.4 * intensity;
        hemi.intensity = 1.05 * intensity;
      } else {
        sun.color.set('#FFFBF2');
        sun.intensity = 1.35 * intensity;
        hemi.intensity = 0.85 * intensity;
      }
    }, [room.lightingPreset, room.lightingIntensity]);

    // Rebuild Room Architecture (Floor, Cutaway Walls, Mint Ring)
    useEffect(() => {
      const roomGroup = roomGroupRef.current;
      if (!roomGroup) return;
      roomGroup.clear();

      // Floor slab
      const floorTex = createFloorTexture(room.floorMaterial);
      const floorMat = new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.6 });
      const floorMesh = new THREE.Mesh(new THREE.BoxGeometry(roomW, 0.14, roomL), floorMat);
      floorMesh.position.y = -0.07;
      floorMesh.receiveShadow = true;
      roomGroup.add(floorMesh);

      // Subtle slab edge trim
      const trimMesh = new THREE.Mesh(
        new THREE.BoxGeometry(roomW + 0.04, 0.12, roomL + 0.04),
        new THREE.MeshStandardMaterial({ color: '#E3E5E8', roughness: 0.8 })
      );
      trimMesh.position.y = -0.08;
      roomGroup.add(trimMesh);

      if (showWalls) {
        const wallTex = createWallTexture(room.wallMaterial);
        const wallMat = new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.82 });
        const wallThick = 0.14;

        // Back wall (-Z)
        const backWall = new THREE.Mesh(new THREE.BoxGeometry(roomW + wallThick, roomH, wallThick), wallMat);
        backWall.position.set(-wallThick / 2, roomH / 2, -roomL / 2 - wallThick / 2);
        backWall.castShadow = true;
        backWall.receiveShadow = true;
        roomGroup.add(backWall);

        // Left wall (-X)
        const leftWall = new THREE.Mesh(new THREE.BoxGeometry(wallThick, roomH, roomL), wallMat);
        leftWall.position.set(-roomW / 2 - wallThick / 2, roomH / 2, 0);
        leftWall.castShadow = true;
        leftWall.receiveShadow = true;
        roomGroup.add(leftWall);
      }

      // Signature Roomify Mint-Green Circular Floor Ring
      if (showGrid) {
        const ringRadius = Math.max(roomW, roomL) * 0.74;
        const mintRing = new THREE.Mesh(
          new THREE.RingGeometry(ringRadius, ringRadius + 0.035, 72),
          new THREE.MeshBasicMaterial({ color: '#98D8BE', side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
        );
        mintRing.rotation.x = -Math.PI / 2;
        mintRing.position.y = -0.01;
        roomGroup.add(mintRing);
      }
    }, [roomW, roomL, roomH, room.wallMaterial, room.floorMaterial, showWalls, showGrid]);

    // Rebuild Furniture Items
    useEffect(() => {
      const furnGroup = furnitureGroupRef.current;
      if (!furnGroup) return;
      furnGroup.clear();

      room.furniture.forEach((item: FurnitureItem) => {
        const mesh = buildFurnitureMesh(item, roomH);
        furnGroup.add(mesh);
      });
    }, [room.furniture, roomH]);

    // Update Selection Ring Position
    useEffect(() => {
      const ring = selectionRingRef.current;
      if (!ring) return;
      if (!selectedFurnitureId) {
        ring.visible = false;
        return;
      }
      const item = room.furniture.find((f) => f.id === selectedFurnitureId);
      if (!item) {
        ring.visible = false;
        return;
      }
      ring.position.set(item.posX, 0.025, item.posZ);
      ring.visible = true;
    }, [selectedFurnitureId, room.furniture]);

    return (
      <div
        ref={containerRef}
        className={`w-full h-full relative select-none ${interactive ? 'cursor-grab active:cursor-grabbing' : ''} ${className}`}
      />
    );
  }
);

Room3DCanvas.displayName = 'Room3DCanvas';
