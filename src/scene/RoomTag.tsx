import { Html } from '@react-three/drei';

interface RoomTagProps {
  position: [number, number, number];
  label: string;
  active?: boolean;
  visible?: boolean;
  onClick?: () => void;
}

export function RoomTag({
  position,
  label,
  active = false,
  visible = true,
  onClick,
}: RoomTagProps) {
  if (!visible) return null;

  return (
    <Html position={position} center distanceFactor={8.5} zIndexRange={[20, 0]}>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onClick?.();
        }}
        className={`room-callout ${active ? 'room-callout--active' : ''}`}
      >
        <span className="room-callout__dot" />
        <span>{label}</span>
      </button>
    </Html>
  );
}
