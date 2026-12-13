import { Edges } from '@react-three/drei';

interface InkEdgesProps {
  color?: string;
  threshold?: number;
  scale?: number;
}

export function InkEdges({
  color = '#3b2414',
  threshold = 24,
  scale = 1.002,
}: InkEdgesProps) {
  return <Edges threshold={threshold} scale={scale} color={color} />;
}
