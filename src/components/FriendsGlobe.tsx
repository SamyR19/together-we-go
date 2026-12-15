import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, RadialGradient, Stop, Text as SvgText } from 'react-native-svg';

/**
 * Our own welcome picture: a small globe in the sky, a dotted trip path
 * arcing over it, and friends (initial bubbles) along the way, ending at
 * a map pin. Drawn in code, so it's crisp at any size and needs no image.
 * Decoration only: screen readers skip it.
 */
const FRIENDS = [
  { x: 52, y: 128, initial: 'M', color: '#D6409F' },
  { x: 112, y: 60, initial: 'J', color: '#2E9B57' },
  { x: 196, y: 52, initial: 'A', color: '#F2672E' },
];

export function FriendsGlobe({ size = 240 }: { size?: number }) {
  return (
    <Svg width={size} height={size * (260 / 300)} viewBox="0 0 300 260" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Defs>
        <RadialGradient id="globe" cx="40%" cy="35%" r="70%">
          <Stop offset="0" stopColor="#9FD3FF" />
          <Stop offset="0.6" stopColor="#3E95F2" />
          <Stop offset="1" stopColor="#1D64D8" />
        </RadialGradient>
        <LinearGradient id="land" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#7FD49A" />
          <Stop offset="1" stopColor="#3FA968" />
        </LinearGradient>
      </Defs>

      {/* Sky glow behind the globe */}
      <Circle cx={150} cy={150} r={90} fill="#E5F1FF" />

      {/* The globe: made-up land shapes and two thin lines of latitude */}
      <Circle cx={150} cy={150} r={70} fill="url(#globe)" />
      <Path d="M108 128c10-16 30-20 42-12 8 6 2 16 12 20 12 5 20-6 30 2 6 5 2 18-8 22-14 6-22-2-34 4-12 6-16 20-30 14-14-6-24-32-12-50z" fill="url(#land)" />
      <Path d="M176 186c8-6 20-4 24 4-6 10-18 14-28 8z" fill="url(#land)" />
      <Ellipse cx={150} cy={150} rx={70} ry={22} fill="none" stroke="#FFFFFF" strokeOpacity={0.35} strokeWidth={1.5} />
      <Ellipse cx={150} cy={150} rx={26} ry={70} fill="none" stroke="#FFFFFF" strokeOpacity={0.25} strokeWidth={1.5} />
      <Circle cx={150} cy={150} r={70} fill="none" stroke="#FFFFFF" strokeOpacity={0.6} strokeWidth={2} />

      {/* A small cloud drifting in front, bottom right */}
      <G>
        <Ellipse cx={226} cy={217} rx={31} ry={11} fill="#C9DEF5" />
        <Ellipse cx={226} cy={214} rx={30} ry={11} fill="#FFFFFF" />
        <Ellipse cx={213} cy={206} rx={14} ry={12} fill="#FFFFFF" />
        <Ellipse cx={233} cy={201} rx={17} ry={15} fill="#FFFFFF" />
      </G>

      {/* Dotted trip path over the globe, ending at a pin */}
      <Path d="M40 140 C 70 30, 200 10, 252 96" fill="none" stroke="#1D64D8" strokeWidth={3} strokeLinecap="round" strokeDasharray="1 9" />
      <G transform="translate(252 96)">
        <Path d="M0 -34c-11 0-19 8-19 19 0 14 19 31 19 31s19-17 19-31c0-11-8-19-19-19z" fill="#E5484D" stroke="#FFFFFF" strokeWidth={3} />
        <Circle cx={0} cy={-15} r={6.5} fill="#FFFFFF" />
      </G>

      {/* Friends along the way */}
      {FRIENDS.map((f) => (
        <G key={f.initial}>
          <Circle cx={f.x} cy={f.y + 2} r={21} fill="#0B2A52" opacity={0.12} />
          <Circle cx={f.x} cy={f.y} r={20} fill={f.color} stroke="#FFFFFF" strokeWidth={3.5} />
          <SvgText x={f.x} y={f.y + 6} fontSize={17} fontWeight="700" fill="#FFFFFF" textAnchor="middle">
            {f.initial}
          </SvgText>
        </G>
      ))}
    </Svg>
  );
}
