import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { easing } from 'maath';
import * as THREE from 'three';
import { PROJECTS } from '../data/portfolio';
import type { CameraView, LightboxState } from '../types/portfolio';
import { createProjectSpreadTextures } from './bookPageRenderer';
import { createProjectSpreadCache } from './projectSpreadCache';
import { InkEdges } from './InkEdges';
import { RoomTag } from './RoomTag';

interface ProjectJournal3DProps {
  view: CameraView;
  projectIndex: number;
  pageTurnToken: number;
  pageTurnDirection: 'next' | 'prev';
  reducedMotion: boolean;
  onOpenProjects: () => void;
  onOpenLightbox: (state: LightboxState) => void;
}

const PAGE_W = 0.5;
const PAGE_D = 0.625;
const SEG_X = 28;

interface FlipAnimState {
  active: boolean;
  progress: number;
  direction: 'next' | 'prev';
  fromIndex: number;
  toIndex: number;
}

function applyTextureToMat(
  mat: THREE.MeshStandardMaterial | null,
  tex: THREE.CanvasTexture,
) {
  if (!mat) return;
  const hadMap = mat.map !== null && mat.emissiveMap !== null;
  if (mat.map !== tex || mat.emissiveMap !== tex) {
    mat.map = tex;
    mat.emissiveMap = tex;
    // Only trigger shader recompile on the very first null -> texture bind;
    // subsequent texture swaps update WebGL uniforms instantaneously without hitching.
    if (!hadMap) {
      mat.needsUpdate = true;
    }
  }
}

export function ProjectJournal3D({
  view,
  projectIndex,
  pageTurnToken,
  pageTurnDirection,
  reducedMotion,
  onOpenProjects,
  onOpenLightbox,
}: ProjectJournal3DProps) {
  const { gl } = useThree();
  const [hovered, setHovered] = useState(false);
  const [hoverZone, setHoverZone] = useState<'none' | 'photo' | 'demo' | 'code'>('none');

  const rootRef = useRef<THREE.Group>(null);
  const coverPivotRef = useRef<THREE.Group>(null);
  const flipGroupRef = useRef<THREE.Group>(null);

  // Direct Three.js material refs so page swaps & visibility toggles are 100% atomic (zero flicker!)
  const leftPageMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const rightPageMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const flipFrontMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const flipBackMatRef = useRef<THREE.MeshStandardMaterial>(null);

  const settledIndexRef = useRef(projectIndex);
  const lastTokenRef = useRef(pageTurnToken);
  const animRef = useRef<FlipAnimState>({
    active: false,
    progress: 1,
    direction: 'next',
    fromIndex: projectIndex,
    toIndex: projectIndex,
  });

  const isProjects = view === 'projects';
  const isHome = view === 'home';

  const spreads = useMemo(() => {
    const aniso = Math.min(16, gl.capabilities.getMaxAnisotropy());
    return createProjectSpreadCache((index) =>
      createProjectSpreadTextures(PROJECTS[index], index, aniso),
    );
  }, [gl]);

  const retainActiveSpreads = useCallback(() => {
    const anim = animRef.current;
    const center = anim.active ? anim.toIndex : settledIndexRef.current;
    const keep = [center];
    if (anim.active) keep.push(anim.fromIndex);
    if (isProjects) {
      keep.push(
        (center - 1 + PROJECTS.length) % PROJECTS.length,
        (center + 1) % PROJECTS.length,
      );
    }
    spreads.retain(keep);
  }, [spreads, isProjects]);

  // Subdivided geometries for the curved 3D turning sheet (front & UV-mirrored back)
  const { flipFrontGeo, flipBackGeo, baseUVs } = useMemo(() => {
    const front = new THREE.PlaneGeometry(PAGE_W, PAGE_D, SEG_X, 1);
    const back = new THREE.PlaneGeometry(PAGE_W, PAGE_D, SEG_X, 1);

    // Flip U on back face so text reads left-to-right when the sheet lands on the left side
    const backUvAttr = back.attributes.uv;
    for (let i = 0; i < backUvAttr.count; i++) {
      backUvAttr.setX(i, 1 - backUvAttr.getX(i));
    }
    backUvAttr.needsUpdate = true;

    const uvSnapshot: { u: number; z: number }[] = [];
    const posAttr = front.attributes.position;
    const uvAttr = front.attributes.uv;
    for (let i = 0; i < posAttr.count; i++) {
      const u = uvAttr.getX(i);
      const v = uvAttr.getY(i);
      const z = (0.5 - v) * PAGE_D;
      uvSnapshot.push({ u, z });
    }

    return { flipFrontGeo: front, flipBackGeo: back, baseUVs: uvSnapshot };
  }, []);

  useEffect(() => {
    return () => {
      flipFrontGeo.dispose();
      flipBackGeo.dispose();
    };
  }, [flipFrontGeo, flipBackGeo]);

  // Synchronously deform both front & back turning sheet vertices for a given progress & direction
  const updateFlipGeometry = useCallback(
    (progress: number, direction: 'next' | 'prev') => {
      const t = THREE.MathUtils.clamp(progress, 0, 1);
      const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

      const theta = direction === 'next' ? eased * Math.PI : (1 - eased) * Math.PI;
      const curlSign = direction === 'next' ? 1 : -1;
      const sinTheta = Math.sin(theta);

      const frontPos = flipFrontGeo.attributes.position;
      const backPos = flipBackGeo.attributes.position;

      // Keep turning sheet cleanly above both static pages and matched 1:1 to their outer edge
      const baseY = 0.052;
      const spineOffset = 0.008;

      for (let i = 0; i < baseUVs.length; i++) {
        const { u, z } = baseUVs[i];
        const r = spineOffset + u * (PAGE_W - 0.008);
        const angle = THREE.MathUtils.clamp(
          theta - curlSign * sinTheta * 0.36 * u * u,
          0.002,
          Math.PI - 0.002,
        );
        const x = Math.cos(angle) * r;
        const y =
          baseY +
          Math.sin(angle) * r +
          Math.sin(u * Math.PI) * sinTheta * 0.032;

        // Tiny normal offset prevents front & back turning planes from Z-fighting each other
        const nx = -Math.sin(angle);
        const ny = Math.cos(angle);
        frontPos.setXYZ(i, x + nx * 0.0018, y + ny * 0.0018, z);
        backPos.setXYZ(i, x - nx * 0.0018, y - ny * 0.0018, z);
      }

      frontPos.needsUpdate = true;
      backPos.needsUpdate = true;
      flipFrontGeo.computeVertexNormals();
      flipBackGeo.computeVertexNormals();
    },
    [baseUVs, flipBackGeo, flipFrontGeo],
  );

  // Initialize static spread textures on mount
  useEffect(() => {
    const initial = spreads.get(settledIndexRef.current);
    applyTextureToMat(leftPageMatRef.current, initial.left);
    applyTextureToMat(rightPageMatRef.current, initial.right);
    applyTextureToMat(flipFrontMatRef.current, initial.right);
    applyTextureToMat(flipBackMatRef.current, initial.left);
    return () => spreads.dispose();
  }, [spreads]);

  // Prefetch only the neighboring pages after the journal has opened.
  useEffect(() => {
    if (!isProjects) return;
    const prefetch = () => {
      spreads.get((projectIndex - 1 + PROJECTS.length) % PROJECTS.length);
      spreads.get((projectIndex + 1) % PROJECTS.length);
      retainActiveSpreads();
    };
    if (typeof window.requestIdleCallback === 'function') {
      const id = window.requestIdleCallback(prefetch, { timeout: 1000 });
      return () => window.cancelIdleCallback(id);
    }
    const id = window.setTimeout(prefetch, 200);
    return () => window.clearTimeout(id);
  }, [isProjects, projectIndex, spreads, retainActiveSpreads]);

  // Atomically start a physical 3D page flip whenever projectIndex / token changes
  useEffect(() => {
    const newTurn = pageTurnToken !== lastTokenRef.current;
    lastTokenRef.current = pageTurnToken;
    if (!newTurn || !isProjects || reducedMotion) {
      if (!animRef.current.active || !isProjects || reducedMotion) {
        const target = spreads.get(projectIndex);
        applyTextureToMat(leftPageMatRef.current, target.left);
        applyTextureToMat(rightPageMatRef.current, target.right);
        applyTextureToMat(flipFrontMatRef.current, target.right);
        applyTextureToMat(flipBackMatRef.current, target.left);
        settledIndexRef.current = projectIndex;
        animRef.current.active = false;
        if (flipGroupRef.current) flipGroupRef.current.visible = false;
        retainActiveSpreads();
      }
      return;
    }

    const fromIdx = animRef.current.active
      ? animRef.current.toIndex
      : settledIndexRef.current;
    const toIdx = projectIndex;

    if (fromIdx === toIdx) return;

    const fromSpread = spreads.get(fromIdx);
    const toSpread = spreads.get(toIdx);

    // 1. Set turning sheet textures & place geometry at progress=0 BEFORE revealing new underlying page
    if (pageTurnDirection === 'next') {
      applyTextureToMat(flipFrontMatRef.current, fromSpread.right);
      applyTextureToMat(flipBackMatRef.current, toSpread.left);
      updateFlipGeometry(0, 'next');
      if (flipGroupRef.current) flipGroupRef.current.visible = true;
      // Underlying spread: Left keeps old, Right reveals new underneath the lifting sheet
      applyTextureToMat(leftPageMatRef.current, fromSpread.left);
      applyTextureToMat(rightPageMatRef.current, toSpread.right);
    } else {
      applyTextureToMat(flipFrontMatRef.current, toSpread.right);
      applyTextureToMat(flipBackMatRef.current, fromSpread.left);
      updateFlipGeometry(0, 'prev');
      if (flipGroupRef.current) flipGroupRef.current.visible = true;
      // Underlying spread: Right keeps old, Left reveals new underneath the lifting sheet
      applyTextureToMat(leftPageMatRef.current, toSpread.left);
      applyTextureToMat(rightPageMatRef.current, fromSpread.right);
    }

    animRef.current = {
      active: true,
      progress: 0,
      direction: pageTurnDirection,
      fromIndex: fromIdx,
      toIndex: toIdx,
    };
    retainActiveSpreads();
  }, [projectIndex, pageTurnToken, pageTurnDirection, isProjects, reducedMotion, spreads, updateFlipGeometry, retainActiveSpreads]);

  // Reset hover cursor when leaving projects view
  useEffect(() => {
    if (!isProjects) {
      setHoverZone('none');
    }
  }, [isProjects]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);

    // Smoothly glide the physical book into reading position on the wooden desk
    if (rootRef.current) {
      const targetX = isProjects ? -1.78 : -1.96;
      const targetY = isProjects ? 0.922 : hovered && isHome ? 0.946 : 0.916;
      const targetZ = isProjects ? -1.78 : -1.84;
      const targetRotY = isProjects ? 0 : 0.22;
      const targetScale = isProjects ? 1.0 : hovered && isHome ? 0.92 : 0.86;

      if (reducedMotion) {
        rootRef.current.position.set(targetX, targetY, targetZ);
        rootRef.current.rotation.y = targetRotY;
        rootRef.current.scale.setScalar(targetScale);
      } else {
        easing.damp3(rootRef.current.position, [targetX, targetY, targetZ], 0.22, dt);
        easing.damp(rootRef.current.rotation, 'y', targetRotY, 0.22, dt);
        easing.damp3(
          rootRef.current.scale,
          [targetScale, targetScale, targetScale],
          0.22,
          dt,
        );
      }
    }

    // Open leather cover smoothly to a flat 180-degree spread on the desk
    if (coverPivotRef.current) {
      const targetCoverAngle = isProjects ? Math.PI : 0.05;
      if (reducedMotion) coverPivotRef.current.rotation.z = targetCoverAngle;
      else easing.damp(coverPivotRef.current.rotation, 'z', targetCoverAngle, 0.22, dt);
    }

    // Animate curved 3D paper sheet across the spine with atomic landing handoff
    const anim = animRef.current;
    if (anim.active && isProjects && flipGroupRef.current) {
      anim.progress = Math.min(1, anim.progress + dt * 1.72);
      updateFlipGeometry(anim.progress, anim.direction);
      flipGroupRef.current.visible = true;

      if (anim.progress >= 1) {
        anim.active = false;
        const landed = anim.toIndex;
        const landedSpread = spreads.get(landed);
        settledIndexRef.current = landed;

        // Atomically commit BOTH static pages BEFORE hiding the turning sheet in the same WebGL frame!
        applyTextureToMat(leftPageMatRef.current, landedSpread.left);
        applyTextureToMat(rightPageMatRef.current, landedSpread.right);
        applyTextureToMat(flipFrontMatRef.current, landedSpread.right);
        applyTextureToMat(flipBackMatRef.current, landedSpread.left);
        flipGroupRef.current.visible = false;
        retainActiveSpreads();
      }
    }
  });

  const activeProject = PROJECTS[projectIndex] ?? PROJECTS[0];

  const handleOpenPhotoZoom = () => {
    onOpenLightbox({
      photos: activeProject.images.map((img) => ({
        src: img.src,
        alt: img.alt,
        caption: img.caption ?? activeProject.caption,
      })),
      index: 0,
      title: activeProject.title,
    });
  };

  const handlePrimaryAction = () => {
    if (activeProject.demoUrl) {
      window.open(activeProject.demoUrl, '_blank', 'noopener,noreferrer');
    } else {
      handleOpenPhotoZoom();
    }
  };

  const handleCodeAction = () => {
    if (activeProject.codeUrl) {
      window.open(activeProject.codeUrl, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <group
      ref={rootRef}
      position={[-1.96, 0.916, -1.84]}
      rotation={[0, 0.22, 0]}
      scale={[0.86, 0.86, 0.86]}
      onPointerOver={(e) => {
        if (!isHome) return;
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        if (isHome) {
          setHovered(false);
          document.body.style.cursor = 'auto';
        }
      }}
      onClick={(e) => {
        if (!isHome) return;
        e.stopPropagation();
        onOpenProjects();
      }}
    >
      {/* Back leather cover (right side when open) */}
      <mesh position={[PAGE_W / 2 + 0.014, 0.009, 0]} castShadow receiveShadow>
        <boxGeometry args={[PAGE_W + 0.044, 0.018, PAGE_D + 0.044]} />
        <meshStandardMaterial
          color={hovered && isHome ? '#9f5732' : '#7b4125'}
          emissive={hovered && isHome ? '#ff9b42' : '#000000'}
          emissiveIntensity={hovered && isHome ? 0.35 : 0}
          roughness={0.78}
        />
        <InkEdges />
      </mesh>

      {/* Center leather spine */}
      <mesh position={[0, 0.022, 0]} castShadow>
        <boxGeometry args={[0.048, 0.046, PAGE_D + 0.046]} />
        <meshStandardMaterial color="#67341c" roughness={0.78} />
        <InkEdges />
      </mesh>

      {/* Right page paper stack */}
      <mesh position={[PAGE_W / 2 + 0.008, 0.029, 0]} castShadow receiveShadow>
        <boxGeometry args={[PAGE_W, 0.026, PAGE_D]} />
        <meshStandardMaterial color="#efe2c6" roughness={0.92} />
        <InkEdges color="#7b5d3f" />
      </mesh>

      {/* Right open page crisp project details texture (updated atomically via ref) */}
      <mesh
        position={[PAGE_W / 2 + 0.008, 0.044, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <planeGeometry args={[PAGE_W - 0.008, PAGE_D - 0.008]} />
        <meshStandardMaterial
          ref={rightPageMatRef}
          emissive="#fffaf0"
          emissiveIntensity={isProjects ? 0.34 : 0.08}
          roughness={0.95}
          metalness={0}
        />
      </mesh>

      {/* Direct on-page 3D clickable buttons on Right Page */}
      {isProjects && (
        <group>
          <mesh
            position={[
              0.008 + PAGE_W * 0.285,
              0.048,
              -PAGE_D / 2 + PAGE_D * 0.825,
            ]}
            rotation={[-Math.PI / 2, 0, 0]}
            onPointerOver={(e) => {
              e.stopPropagation();
              setHoverZone('demo');
              document.body.style.cursor = 'pointer';
            }}
            onPointerOut={() => {
              setHoverZone('none');
              document.body.style.cursor = 'auto';
            }}
            onClick={(e) => {
              e.stopPropagation();
              handlePrimaryAction();
            }}
          >
            <planeGeometry args={[PAGE_W * 0.4, PAGE_D * 0.095]} />
            <meshBasicMaterial
              color="#ffe299"
              transparent
              opacity={hoverZone === 'demo' ? 0.22 : 0}
              depthWrite={false}
            />
          </mesh>

          {activeProject.codeUrl && (
            <mesh
              position={[
                0.008 + PAGE_W * 0.706,
                0.048,
                -PAGE_D / 2 + PAGE_D * 0.825,
              ]}
              rotation={[-Math.PI / 2, 0, 0]}
              onPointerOver={(e) => {
                e.stopPropagation();
                setHoverZone('code');
                document.body.style.cursor = 'pointer';
              }}
              onPointerOut={() => {
                setHoverZone('none');
                document.body.style.cursor = 'auto';
              }}
              onClick={(e) => {
                e.stopPropagation();
                handleCodeAction();
              }}
            >
              <planeGeometry args={[PAGE_W * 0.41, PAGE_D * 0.095]} />
              <meshBasicMaterial
                color="#ffe299"
                transparent
                opacity={hoverZone === 'code' ? 0.24 : 0}
                depthWrite={false}
              />
            </mesh>
          )}
        </group>
      )}

      {/* Red satin ribbon bookmark trailing from bottom spine */}
      <mesh position={[0.02, 0.018, PAGE_D / 2 + 0.068]} rotation={[0.08, 0.16, 0]}>
        <boxGeometry args={[0.036, 0.004, 0.16]} />
        <meshStandardMaterial color="#c43b31" roughness={0.75} />
        <InkEdges color="#591812" />
      </mesh>

      {/* Hinged front leather cover + Left page stack */}
      <group ref={coverPivotRef} position={[0, 0.036, 0]}>
        {/* Front leather cover */}
        <mesh position={[PAGE_W / 2 + 0.014, 0.018, 0]} castShadow receiveShadow>
          <boxGeometry args={[PAGE_W + 0.044, 0.018, PAGE_D + 0.044]} />
          <meshStandardMaterial
            color={hovered && isHome ? '#a85d36' : '#854628'}
            emissive={hovered && isHome ? '#ff9b42' : '#000000'}
            emissiveIntensity={hovered && isHome ? 0.35 : 0}
            roughness={0.74}
          />
          <InkEdges />
        </mesh>

        {/* Gold embossed emblem on exterior of front cover */}
        <mesh position={[PAGE_W / 2 + 0.014, 0.029, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.068, 0.094, 24]} />
          <meshStandardMaterial color="#e5b95c" metalness={0.5} roughness={0.35} />
        </mesh>
        <mesh position={[PAGE_W / 2 + 0.014, 0.0285, -0.15]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.26, 0.038]} />
          <meshStandardMaterial color="#e5b95c" metalness={0.5} roughness={0.35} />
        </mesh>

        {/* Left page block attached inside front cover */}
        <mesh position={[PAGE_W / 2 + 0.008, 0.001, 0]}>
          <boxGeometry args={[PAGE_W, 0.018, PAGE_D]} />
          <meshStandardMaterial color="#efe2c6" roughness={0.92} />
          <InkEdges color="#7b5d3f" />
        </mesh>

        {/* Left open page crisp project preview texture (updated atomically via ref) */}
        <mesh
          position={[PAGE_W / 2 + 0.008, -0.0105, 0]}
          rotation={[-Math.PI / 2, Math.PI, 0]}
        >
          <planeGeometry args={[PAGE_W - 0.008, PAGE_D - 0.008]} />
          <meshStandardMaterial
            ref={leftPageMatRef}
            emissive="#fffaf0"
            emissiveIntensity={isProjects ? 0.34 : 0.08}
            roughness={0.95}
            metalness={0}
          />
        </mesh>

        {/* Direct on-page 3D clickable taped photo area on Left Page */}
        {isProjects && (
          <mesh
            position={[PAGE_W / 2 + 0.008, -0.014, -PAGE_D * 0.1]}
            rotation={[-Math.PI / 2, Math.PI, 0]}
            onPointerOver={(e) => {
              e.stopPropagation();
              setHoverZone('photo');
              document.body.style.cursor = 'zoom-in';
            }}
            onPointerOut={() => {
              setHoverZone('none');
              document.body.style.cursor = 'auto';
            }}
            onClick={(e) => {
              e.stopPropagation();
              handleOpenPhotoZoom();
            }}
          >
            <planeGeometry args={[PAGE_W * 0.82, PAGE_D * 0.48]} />
            <meshBasicMaterial
              color="#ffe5a3"
              transparent
              opacity={hoverZone === 'photo' ? 0.14 : 0}
              depthWrite={false}
            />
          </mesh>
        )}
      </group>

      {/* Real physical 3D curved turning sheet (no self-shadow acne, matched brightness, no frustum culling) */}
      <group ref={flipGroupRef} visible={false}>
        <mesh geometry={flipFrontGeo} frustumCulled={false}>
          <meshStandardMaterial
            ref={flipFrontMatRef}
            emissive="#fffaf0"
            emissiveIntensity={0.34}
            roughness={0.95}
            metalness={0}
            side={THREE.FrontSide}
          />
        </mesh>
        <mesh geometry={flipBackGeo} frustumCulled={false}>
          <meshStandardMaterial
            ref={flipBackMatRef}
            emissive="#fffaf0"
            emissiveIntensity={0.34}
            roughness={0.95}
            metalness={0}
            side={THREE.BackSide}
          />
        </mesh>
      </group>

      {/* Floating diegetic callout tag in HOME view */}
      <RoomTag
        position={[-0.08, 0.36, 0.18]}
        label="PROJECTS"
        active={hovered}
        visible={isHome}
        onClick={onOpenProjects}
      />
    </group>
  );
}
