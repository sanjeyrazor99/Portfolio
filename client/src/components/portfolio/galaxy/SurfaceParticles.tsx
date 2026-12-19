import { useMemo } from "react";

export default function SurfaceParticles({ radius, length = 0, color, count = 360, size = .052 }: {
  radius: number; length?: number; color: string; count?: number; size?: number;
}) {
  const positions = useMemo(() => {
    const points = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const angle = i * Math.PI * (3 - Math.sqrt(5));
      const y = 1 - 2 * (i + .5) / count;
      const cylinder = length > 0 && i % 3 === 0;
      const ring = cylinder ? 1 : Math.sqrt(1 - y * y);
      points[i * 3] = Math.cos(angle) * ring * radius;
      points[i * 3 + 1] = cylinder ? y * length / 2 : y * radius + Math.sign(y) * length / 2;
      points[i * 3 + 2] = Math.sin(angle) * ring * radius;
    }
    return points;
  }, [radius, length, count]);

  return <points raycast={() => {}}>
    <bufferGeometry><bufferAttribute attach="attributes-position" args={[positions, 3]} /></bufferGeometry>
    <pointsMaterial color={color} size={size} transparent opacity={.94} depthWrite={false} />
  </points>;
}
