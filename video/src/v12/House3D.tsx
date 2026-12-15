import React, { useMemo } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Easing, interpolate, interpolateColors, spring, useCurrentFrame } from "remotion";
import { L } from "./timeline";
import "../reel/ui"; // loads Montserrat for the 3D labels

const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const IO = Easing.inOut(Easing.cubic);
const kf = (s: number, k: number[], v: number[]) => interpolate(s, k, v, { ...cl, easing: IO });
const k01 = (s: number, a: number, b: number) => interpolate(s, [a, b], [0, 1], { ...cl, easing: Easing.out(Easing.cubic) });
const sp = (s: number, d: number, damping = 11) => spring({ frame: s - d, fps: 30, config: { damping, stiffness: 140, mass: 0.7 } });

// ---- beats (scene-local frames) ----
export const B = {
  wires: L(5.92),
  lights: L(6.86),
  kitchen: L(7.54),
  wardrobe: L(7.9),
  warn: L(8.34),
  crash: L(9.86),
  rewind: L(12.28),
  measure: L(12.46),
  design: L(14.3),
  fly: L(17.54),
  end: L(22.0),
};
const RW = B.rewind + 14; // rewind finished

// ---- camera path ----
const CK = [0, 40, 70, 125, B.rewind - 4, RW, B.design, B.design + 70, B.fly, B.fly + 70, B.end];
const cam = (s: number) => {
  const th = (kf(s, CK, [30, 38, 44, 34, 30, 22, 28, 40, 46, -5, -18]) * Math.PI) / 180;
  const R = kf(s, CK, [21, 18.5, 16.5, 14.5, 13.5, 22, 20, 16.5, 15, 10, 7.6]);
  const H = kf(s, CK, [25, 21.5, 18, 14, 13, 25, 22.5, 17, 15, 6.5, 3.2]);
  const lx = kf(s, CK, [0, 0, 1, 2.4, 2.6, 0, 0, 0, -0.5, -1.6, -2.2]);
  const ly = kf(s, CK, [-3.5, -3.2, -2.2, -1, -0.6, -3.5, -3.3, -2.2, -1.6, 0.2, 0.9]);
  const lz = kf(s, CK, [0, 0, -0.5, -2, -2.4, 0, 0, 0, 0, -0.6, -1.2]);
  return { pos: new THREE.Vector3(Math.sin(th) * R, H, Math.cos(th) * R), look: new THREE.Vector3(lx, ly, lz) };
};

const CamRig: React.FC = () => {
  const s = useCurrentFrame();
  const { camera } = useThree();
  const c = cam(s);
  camera.position.copy(c.pos);
  camera.lookAt(c.look);
  return null;
};

// ---- palette ----
const RAW_WALL = "#C8C4BC";
const FIN_WALL = "#F2EBDF";
const CAP = "#25303D";
const AMBER = "#FFB547";
const GOLD = "#E9C27A";

const wallColor = (s: number) => interpolateColors(s, [B.design, B.design + 36], [RAW_WALL, FIN_WALL]);

// ---- wall ----
type Seg = [number, number, number, number];
const WALL_H = 2.6;
const Wall: React.FC<{ seg: Seg; s: number; delay: number; outer?: boolean; color?: string }> = ({ seg, s, delay, outer, color }) => {
  const [x1, z1, x2, z2] = seg;
  const dx = x2 - x1;
  const dz = z2 - z1;
  const len = Math.hypot(dx, dz);
  const ang = Math.atan2(dz, dx);
  const rise = Math.max(0.01, sp(s, delay, 14));
  // cut-away: outer walls facing the camera drop low so we can look inside
  let cut = 1;
  if (outer) {
    const c = cam(s).pos;
    const mx = (x1 + x2) / 2;
    const mz = (z1 + z2) / 2;
    const n = new THREE.Vector2(mx, mz).normalize();
    const v = new THREE.Vector2(c.x, c.z).normalize();
    cut = interpolate(n.dot(v), [0.15, 0.55], [1, 0.16], cl);
  }
  const h = WALL_H * rise * cut;
  return (
    <group position={[(x1 + x2) / 2, 0, (z1 + z2) / 2]} rotation={[0, -ang, 0]}>
      <mesh position={[0, h / 2, 0]}>
        <boxGeometry args={[len + 0.16, h, 0.16]} />
        <meshStandardMaterial color={color ?? wallColor(s)} roughness={0.9} />
      </mesh>
      <mesh position={[0, h + 0.012, 0]}>
        <boxGeometry args={[len + 0.17, 0.025, 0.17]} />
        <meshStandardMaterial color={CAP} />
      </mesh>
    </group>
  );
};

const OUTER: Seg[] = [
  [-5, -4, 1, -4], // living back (accent)
  [4, -4, 5, -4],
  [1, -4, 2, -4],
  [5, -4, 5, 4],
  [5, 4, -5, 4],
  [-5, 4, -5, -4],
];
const INNER: Seg[] = [
  [1, -4, 1, -0.9],
  [1, 0.6, 1, 4],
  [1, 0, 2.3, 0],
  [3.3, 0, 5, 0],
];

// ---- broken wall section (kitchen back wall, x 2..4) ----
const CH = Array.from({ length: 16 }, (_, i) => {
  const col = i % 4;
  const row = Math.floor(i / 4);
  const rnd = (n: number) => (Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1;
  return {
    x: 2.25 + col * 0.5,
    y: 0.325 + row * 0.65,
    vx: (col - 1.5) * 0.9 + rnd(1) * 0.6,
    vy: 2.5 + Math.abs(rnd(2)) * 3,
    vz: 2.2 + Math.abs(rnd(3)) * 2.5,
    rx: rnd(4) * 8,
    rz: rnd(5) * 8,
  };
});
const BrokenWall: React.FC<{ s: number }> = ({ s }) => {
  const rise = Math.max(0.01, sp(s, 6, 14));
  const fwd = s < B.rewind ? Math.max(0, s - B.crash) : interpolate(s, [B.rewind, RW], [B.rewind - B.crash, 0], { ...cl, easing: Easing.in(Easing.cubic) });
  const t = fwd / 30;
  const c = cam(s).pos;
  const cut = interpolate(new THREE.Vector2(3, -4).normalize().dot(new THREE.Vector2(c.x, c.z).normalize()), [0.15, 0.55], [1, 0.16], cl);
  return (
    <group>
      {CH.map((p, i) => {
        if (p.y - 0.325 > WALL_H * rise * cut) return null;
        const y = Math.max(0.2, p.y * rise + p.vy * t - 4.9 * t * t);
        return (
          <mesh key={i} position={[p.x + p.vx * t, y, -4 + p.vz * t * 0.8]} rotation={[p.rx * t, 0, p.rz * t]}>
            <boxGeometry args={[0.49, 0.64 * rise, 0.16]} />
            <meshStandardMaterial color={wallColor(s)} roughness={0.95} />
          </mesh>
        );
      })}
    </group>
  );
};

// ---- glowing wires ----
type P2 = [number, number];
const WIRES: P2[][] = [
  [[-4.8, -1], [-4.8, -3.8], [0.8, -3.8]],
  [[-4.8, -1], [-4.8, 3.8], [0.8, 3.8]],
  [[0.8, -3.8], [1.2, -3.8], [4.8, -3.8], [4.8, -0.2]],
  [[0.8, 3.8], [1.2, 3.8], [4.8, 3.8], [4.8, 0.2]],
];
const Wire: React.FC<{ pts: P2[]; p: number; op: number; pulse: number }> = ({ pts, p, op, pulse }) => {
  const segs = pts.slice(1).map((b, i) => ({ a: pts[i], b, len: Math.hypot(b[0] - pts[i][0], b[1] - pts[i][1]) }));
  const total = segs.reduce((a, x) => a + x.len, 0);
  let left = p * total;
  const out: React.ReactNode[] = [];
  segs.forEach(({ a, b, len }, i) => {
    const l = Math.max(0, Math.min(len, left));
    left -= len;
    if (l <= 0.001) return;
    const ux = (b[0] - a[0]) / len;
    const uz = (b[1] - a[1]) / len;
    out.push(
      <mesh key={i} position={[a[0] + (ux * l) / 2, 0.09, a[1] + (uz * l) / 2]} rotation={[0, -Math.atan2(uz, ux), 0]}>
        <boxGeometry args={[l, 0.07, 0.07]} />
        <meshStandardMaterial color={AMBER} emissive={AMBER} emissiveIntensity={1.6} transparent opacity={op} />
      </mesh>,
    );
  });
  // current "spark" travelling along the wire
  let d = (pulse % 1) * total;
  let spark: [number, number] | null = null;
  for (const { a, b, len } of segs) {
    if (d <= len) {
      spark = [a[0] + ((b[0] - a[0]) * d) / len, a[1] + ((b[1] - a[1]) * d) / len];
      break;
    }
    d -= len;
  }
  const end = pts[pts.length - 1];
  return (
    <group>
      {out}
      {p >= 1 && spark && (
        <mesh position={[spark[0], 0.12, spark[1]]}>
          <sphereGeometry args={[0.11, 16, 16]} />
          <meshBasicMaterial color="#FFF3D6" transparent opacity={op} />
        </mesh>
      )}
      {p >= 0.98 && (
        <mesh position={[end[0], 0.35, end[1]]}>
          <boxGeometry args={[0.22, 0.22, 0.22]} />
          <meshStandardMaterial color="white" emissive={AMBER} emissiveIntensity={0.6} transparent opacity={op} />
        </mesh>
      )}
    </group>
  );
};

// ---- ceiling lights ----
const LIGHTS: P2[] = [[-3, -1.8], [-2, 2.2], [3, -2], [3, 2]];
const Fixture: React.FC<{ x: number; z: number; on: number; cone: number }> = ({ x, z, on, cone }) => (
  <group position={[x, 0, z]}>
    <mesh position={[0, 2.72, 0]}>
      <cylinderGeometry args={[0.28, 0.28, 0.06, 24]} />
      <meshStandardMaterial color="#FFFFFF" emissive="#FFD9A0" emissiveIntensity={on * 2.5} />
    </mesh>
    <mesh position={[0, 1.36, 0]}>
      <coneGeometry args={[1.25, 2.7, 40, 1, true]} />
      <meshBasicMaterial color="#FFE2A8" transparent opacity={0.15 * on * cone} depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} />
    </mesh>
    <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[1.25, 40]} />
      <meshBasicMaterial color="#FFE2A8" transparent opacity={0.22 * on * cone} depthWrite={false} blending={THREE.AdditiveBlending} />
    </mesh>
    <pointLight position={[0, 2.3, 0]} intensity={on * 6} distance={6} decay={2} color="#FFD9A0" />
  </group>
);

// ---- furniture helpers ----
const Box: React.FC<{ p: [number, number, number]; s: [number, number, number]; c: string; r?: number; e?: string; ei?: number }> = ({ p, s, c, r = 0.7, e, ei = 0 }) => (
  <mesh position={p}>
    <boxGeometry args={s} />
    <meshStandardMaterial color={c} roughness={r} emissive={e ?? "#000"} emissiveIntensity={ei} />
  </mesh>
);
/** pops an item in (drop + scale), optionally removes it */
const Pop: React.FC<{ s: number; at: number; out?: [number, number]; children: React.ReactNode; drop?: number; pos?: [number, number, number] }> = ({ s, at, out, children, drop = 2.5, pos = [0, 0, 0] }) => {
  const i = sp(s, at, 10);
  const o = out ? interpolate(s, out, [1, 0], { ...cl, easing: Easing.in(Easing.cubic) }) : 1;
  const sc = Math.max(0.001, Math.min(1, i * 1.05) * o);
  if (s < at) return null;
  return (
    <group position={[pos[0], pos[1] + (1 - Math.min(1, i)) * drop, pos[2]]} scale={[sc, sc, sc]}>
      {children}
    </group>
  );
};

const Kitchen: React.FC<{ fin: number }> = ({ fin }) => {
  const body = interpolateColors(fin, [0, 1], ["#5E6668", "#2F5D50"]);
  return (
    <group>
      {[0, 1, 2, 3].map((i) => (
        <Box key={i} p={[1.72 + i * 0.86, 0.43, -3.58]} s={[0.84, 0.86, 0.6]} c={body} />
      ))}
      <Box p={[3.0, 0.88, -3.58]} s={[3.5, 0.05, 0.64]} c="#ECE6DC" r={0.3} />
      {[0, 1, 2, 3].map((i) => (
        <Box key={`u${i}`} p={[1.72 + i * 0.86, 1.95, -3.72]} s={[0.84, 0.7, 0.35]} c={body} />
      ))}
      <Box p={[3.0, 0.46, -1.7]} s={[1.6, 0.9, 0.85]} c={body} />
      <Box p={[3.0, 0.93, -1.7]} s={[1.7, 0.05, 0.95]} c="#ECE6DC" r={0.3} />
    </group>
  );
};

const Wardrobe: React.FC = () => (
  <group>
    <Box p={[0, 1.1, 0]} s={[0.6, 2.2, 2.0]} c="#D9C9AE" />
    <Box p={[-0.31, 1.1, 0]} s={[0.02, 2.1, 0.02]} c="#6C5B45" />
    <Box p={[-0.31, 1.1, -0.5]} s={[0.02, 2.1, 0.02]} c="#6C5B45" />
    <Box p={[-0.31, 1.1, 0.5]} s={[0.02, 2.1, 0.02]} c="#6C5B45" />
  </group>
);

const Sofa: React.FC = () => (
  <group>
    <Box p={[0, 0.25, 0]} s={[2.5, 0.5, 0.95]} c="#7C8F86" r={0.95} />
    <Box p={[0, 0.65, 0.38]} s={[2.5, 0.55, 0.2]} c="#6F8279" r={0.95} />
    <Box p={[-1.18, 0.45, 0]} s={[0.16, 0.45, 0.95]} c="#6F8279" r={0.95} />
    <Box p={[1.18, 0.45, 0]} s={[0.16, 0.45, 0.95]} c="#6F8279" r={0.95} />
    <Box p={[-0.6, 0.6, 0.18]} s={[0.45, 0.35, 0.12]} c="#E9C27A" r={0.95} />
  </group>
);
const Bed: React.FC = () => (
  <group>
    <Box p={[0, 0.22, 0]} s={[1.7, 0.44, 2.05]} c="#8A6A4A" />
    <Box p={[0, 0.5, -0.05]} s={[1.6, 0.16, 1.9]} c="#F4EFE6" r={0.95} />
    <Box p={[0, 0.6, -0.35]} s={[1.62, 0.06, 1.2]} c="#C9A77C" r={0.95} />
    <Box p={[-0.4, 0.66, 0.72]} s={[0.6, 0.14, 0.32]} c="#FFFFFF" r={0.95} />
    <Box p={[0.4, 0.66, 0.72]} s={[0.6, 0.14, 0.32]} c="#FFFFFF" r={0.95} />
    <Box p={[0, 0.65, 1.0]} s={[1.9, 1.3, 0.1]} c="#2F5D50" />
  </group>
);
const Plant: React.FC = () => (
  <group>
    <mesh position={[0, 0.25, 0]}>
      <cylinderGeometry args={[0.22, 0.17, 0.5, 20]} />
      <meshStandardMaterial color="#E7DFD2" />
    </mesh>
    <mesh position={[0, 0.95, 0]}>
      <icosahedronGeometry args={[0.48, 1]} />
      <meshStandardMaterial color="#3E7D52" flatShading roughness={0.8} />
    </mesh>
  </group>
);

// flat text label (canvas texture) lying on the ground
const Label: React.FC<{ text: string; p: [number, number, number]; rotZ?: number; op: number; w?: number }> = ({ text, p, rotZ = 0, op, w = 2.2 }) => {
  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 160;
    const g = c.getContext("2d")!;
    g.fillStyle = "rgba(14,22,36,0.88)";
    g.beginPath();
    g.roundRect(6, 6, 500, 148, 60);
    g.fill();
    g.strokeStyle = GOLD;
    g.lineWidth = 5;
    g.stroke();
    g.font = "800 92px Montserrat, sans-serif";
    g.fillStyle = GOLD;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(text, 256, 86);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }, [text]);
  return (
    <mesh position={p} rotation={[-Math.PI / 2, 0, rotZ]}>
      <planeGeometry args={[w, (w * 160) / 512]} />
      <meshBasicMaterial map={tex} transparent opacity={op} depthWrite={false} />
    </mesh>
  );
};

const DimLine: React.FC<{ a: P2; b: P2; p: number }> = ({ a, b, p }) => {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]) * p;
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const mx = (a[0] + b[0]) / 2;
  const mz = (a[1] + b[1]) / 2;
  if (p <= 0.001) return null;
  const ux = Math.cos(ang);
  const uz = Math.sin(ang);
  return (
    <group>
      <mesh position={[mx, 0.03, mz]} rotation={[0, -ang, 0]}>
        <boxGeometry args={[len, 0.03, 0.05]} />
        <meshBasicMaterial color="#9FE3FF" />
      </mesh>
      {[-1, 1].map((sgn) => (
        <mesh key={sgn} position={[mx + (sgn * ux * len) / 2, 0.03, mz + (sgn * uz * len) / 2]} rotation={[0, -ang, 0]}>
          <boxGeometry args={[0.05, 0.03, 0.45]} />
          <meshBasicMaterial color="#9FE3FF" />
        </mesh>
      ))}
    </group>
  );
};

// ---- the whole 3D world ----
const World: React.FC = () => {
  const s = useCurrentFrame();
  const fin = k01(s, B.design, B.design + 36);
  const floorC = interpolateColors(fin, [0, 1], ["#8E8A83", "#B8885A"]);
  const accent = interpolateColors(fin, [0, 1], [RAW_WALL, "#2F5D50"]);
  const wireOp = 1 - k01(s, B.design, B.design + 18);
  const lightOn = (i: number) => (s < B.lights + i * 3 ? 0 : s < B.lights + i * 3 + 4 ? (Math.floor(s) % 2 ? 1 : 0.3) : 1);
  const warn = s >= B.warn && s < B.crash + 10 ? 0.5 + 0.5 * Math.sin((s - B.warn) * 0.5) : 0;
  const coinT = s - B.crash;
  return (
    <>
      <CamRig />
      <hemisphereLight args={["#EAF2FF", "#3A3125", 1.1]} />
      <directionalLight position={[6, 12, 8]} intensity={interpolate(fin, [0, 1], [1.4, 1.9])} color="#FFF1DC" />
      <directionalLight position={[-8, 6, -4]} intensity={0.35} color="#9FC3FF" />

      {/* ground grid + slab */}
      <gridHelper args={[60, 60, "#34465F", "#223047"]} position={[0, -0.22, 0]} />
      <mesh position={[0, -0.1, 0]}>
        <boxGeometry args={[10.3, 0.2, 8.3]} />
        <meshStandardMaterial color={floorC} roughness={0.75} />
      </mesh>
      {/* floor planks after design */}
      {fin > 0.02 &&
        Array.from({ length: 14 }, (_, i) => (
          <mesh key={i} position={[-5 + 0.7 * (i + 0.5), 0.002, 0]}>
            <boxGeometry args={[0.012, 0.004, 8]} />
            <meshBasicMaterial color="#8C6440" transparent opacity={0.35 * fin} />
          </mesh>
        ))}

      {/* walls */}
      {OUTER.map((seg, i) => (
        <Wall key={`o${i}`} seg={seg} s={s} delay={i * 2} outer color={i === 0 ? accent : undefined} />
      ))}
      {INNER.map((seg, i) => (
        <Wall key={`i${i}`} seg={seg} s={s} delay={8 + i * 2} />
      ))}
      <BrokenWall s={s} />

      {/* wires */}
      {wireOp > 0.01 &&
        WIRES.map((w, i) => <Wire key={i} pts={w} p={k01(s, B.wires + i * 3, B.wires + 26 + i * 3)} op={wireOp} pulse={(s - B.wires - 26) / 30 + i * 0.25} />)}
      {wireOp > 0.01 && (
        <mesh position={[-4.85, 0.9, -1]}>
          <boxGeometry args={[0.12, 0.6, 0.45]} />
          <meshStandardMaterial color="#1B2330" emissive={AMBER} emissiveIntensity={0.25 * k01(s, B.wires, B.wires + 8)} transparent opacity={wireOp} />
        </mesh>
      )}

      {/* lights */}
      {LIGHTS.map(([x, z], i) => (
        <Fixture key={i} x={x} z={z} on={lightOn(i)} cone={interpolate(s, [B.fly, B.fly + 40], [1, 0.55], cl)} />
      ))}

      {/* phase 1: kitchen & wardrobe dropped in without a plan */}
      <Pop s={s} at={B.kitchen} out={[B.rewind, RW]}>
        <Kitchen fin={0} />
      </Pop>
      <Pop s={s} at={B.wardrobe} out={[B.rewind, RW]} pos={[4.62, 0, 2.6]}>
        <Wardrobe />
      </Pop>
      {/* warnings: socket hidden behind furniture */}
      {warn > 0 &&
        [
          [3.0, -3.3],
          [4.3, 3.4],
        ].map(([x, z], i) => (
          <group key={i} position={[x, 1.9 + 0.1 * Math.sin(s * 0.3 + i), z]}>
            <mesh rotation={[-Math.PI / 2, 0, 0]} scale={[1 + warn * 0.25, 1 + warn * 0.25, 1]}>
              <torusGeometry args={[0.38, 0.06, 12, 40]} />
              <meshBasicMaterial color={AMBER} transparent opacity={0.5 + 0.5 * warn} />
            </mesh>
            <mesh position={[0, 0.55, 0]}>
              <boxGeometry args={[0.12, 0.5, 0.12]} />
              <meshBasicMaterial color={AMBER} />
            </mesh>
            <mesh position={[0, 0.17, 0]}>
              <boxGeometry args={[0.12, 0.12, 0.12]} />
              <meshBasicMaterial color={AMBER} />
            </mesh>
          </group>
        ))}
      {/* money flying out of the broken wall */}
      {coinT > 0 &&
        s < B.rewind + 6 &&
        Array.from({ length: 14 }, (_, i) => {
          const t = (coinT - i * 4) / 30;
          if (t <= 0) return null;
          const o = interpolate(s, [B.rewind - 6, B.rewind + 6], [1, 0], cl);
          return (
            <mesh key={i} position={[2.4 + (i % 4) * 0.45, 1.2 + t * 2.4, -3.2 + t * 1.6]} rotation={[t * 5 + i, t * 3, 0.4]}>
              <cylinderGeometry args={[0.2, 0.2, 0.05, 24]} />
              <meshStandardMaterial color={GOLD} metalness={0.8} roughness={0.25} emissive="#7A5A1A" emissiveIntensity={0.3} transparent opacity={o} />
            </mesh>
          );
        })}

      {/* measuring: scan sweep + dimension lines + labels */}
      {s >= B.measure && s < B.design + 40 && (
        <>
          {(() => {
            const sw = k01(s, B.measure, B.measure + 34);
            const o = interpolate(s, [B.measure + 30, B.measure + 40], [1, 0], cl);
            return (
              <mesh position={[-5 + sw * 10, 1.3, 0]}>
                <boxGeometry args={[0.04, 2.6, 8.2]} />
                <meshBasicMaterial color="#7FD8FF" transparent opacity={0.45 * o} blending={THREE.AdditiveBlending} depthWrite={false} />
              </mesh>
            );
          })()}
          {(() => {
            const o = 1 - k01(s, B.design + 20, B.design + 40);
            return (
              <group>
                <DimLine a={[-5, 4.75]} b={[5, 4.75]} p={k01(s, B.measure + 4, B.measure + 24) * o} />
                <DimLine a={[5.75, -4]} b={[5.75, 4]} p={k01(s, B.measure + 14, B.measure + 34) * o} />
                <Label text="10.0 m" p={[0, 0.05, 5.55]} op={k01(s, B.measure + 18, B.measure + 28) * o} />
                <Label text="8.0 m" p={[6.6, 0.05, 0]} rotZ={Math.PI / 2} op={k01(s, B.measure + 28, B.measure + 38) * o} />
              </group>
            );
          })()}
        </>
      )}

      {/* phase 2: the designed interior */}
      <Pop s={s} at={B.design + 6} pos={[0, 0, 0]}>
        <Kitchen fin={1} />
      </Pop>
      <Pop s={s} at={B.design + 12} pos={[-2, 0, 2.7]}>
        <Sofa />
      </Pop>
      <Pop s={s} at={B.design + 16} pos={[-2, 0, 1.3]} drop={1}>
        <mesh position={[0, 0.006, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[3.2, 2.4]} />
          <meshStandardMaterial color="#DCCFB6" roughness={1} />
        </mesh>
        <Box p={[0, 0.2, 0]} s={[1.1, 0.4, 0.6]} c="#6E5238" />
      </Pop>
      <Pop s={s} at={B.design + 20} pos={[-2, 0, -3.7]}>
        <Box p={[0, 0.25, 0]} s={[2.4, 0.5, 0.4]} c="#2A2F33" />
        <Box p={[0, 1.35, 0.05]} s={[1.7, 0.95, 0.05]} c="#0E1114" r={0.2} />
      </Pop>
      <Pop s={s} at={B.design + 24} pos={[2.6, 0, 2.9]}>
        <Bed />
      </Pop>
      <Pop s={s} at={B.design + 28} pos={[4.62, 0, 0.95]}>
        <group scale={[1, 1, 0.55]}>
          <Wardrobe />
        </group>
      </Pop>
      <Pop s={s} at={B.design + 30} pos={[-4.4, 0, 3.4]}>
        <Plant />
      </Pop>
      <Pop s={s} at={B.design + 34} pos={[0.4, 0, -3.4]}>
        <Plant />
      </Pop>
      <Pop s={s} at={B.design + 32} pos={[1.55, 0, 3.6]}>
        <Box p={[0, 0.25, 0]} s={[0.45, 0.5, 0.4]} c="#6E5238" />
      </Pop>
    </>
  );
};

export const House3D: React.FC = () => (
  <ThreeCanvas width={1080} height={1920} camera={{ fov: 38, near: 0.1, far: 200, position: [10, 20, 10] }} gl={{ antialias: true, preserveDrawingBuffer: true }}>
    <World />
  </ThreeCanvas>
);
