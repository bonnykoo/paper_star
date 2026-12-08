import Svg, { Polygon, Path, Defs, ClipPath, G, Circle, Line } from 'react-native-svg';

export const STAR_POINTS =
  '12,2.5 14.9,8.6 21.5,9.5 16.7,14.1 17.9,20.7 12,17.5 6.1,20.7 7.3,14.1 2.5,9.5 9.1,8.6';

let clipCounter = 0;

function Pattern({ kind, ink }) {
  if (kind === 'dots') {
    const dots = [];
    for (let x = 3; x < 24; x += 4) for (let y = 3; y < 24; y += 4) dots.push([x, y]);
    return dots.map(([x, y], i) => <Circle key={i} cx={x} cy={y} r={1.05} fill={ink} />);
  }
  if (kind === 'stripes') {
    return Array.from({ length: 10 }, (_, i) => (
      <Line key={i} x1={-6 + i * 3.5} y1={24} x2={6 + i * 3.5} y2={0} stroke={ink} strokeWidth={1.3} />
    ));
  }
  if (kind === 'grid') {
    const lines = [];
    for (let v = 3; v < 24; v += 3.5) {
      lines.push(<Line key={`h${v}`} x1={0} y1={v} x2={24} y2={v} stroke={ink} strokeWidth={0.8} />);
      lines.push(<Line key={`v${v}`} x1={v} y1={0} x2={v} y2={24} stroke={ink} strokeWidth={0.8} />);
    }
    return lines;
  }
  return null;
}

// A solid paper star. Pass `paper` (from papers.js) for a coloured or patterned
// star, or `fill`/`stroke` for a plain one. No fold lines or dark outline:
// white-based papers keep a faint edge so they stay visible on white.
export default function Star({ size = 24, paper, fill = '#111111', stroke, fold, rotate = 0, style }) {
  const color = paper ? paper.color : fill;
  const outline = paper ? paper.edge || paper.color : stroke || fill;
  const crease = null; // solid stars: no fold lines
  const clipId = paper?.pattern ? `starclip${++clipCounter}` : null;

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" style={[{ transform: [{ rotate: `${rotate}deg` }] }, style]}>
      <Polygon points={STAR_POINTS} fill={color} stroke={outline} strokeWidth={1.5} strokeLinejoin="round" />
      {clipId ? (
        <>
          <Defs>
            <ClipPath id={clipId}>
              <Polygon points={STAR_POINTS} />
            </ClipPath>
          </Defs>
          <G clipPath={`url(#${clipId})`} opacity={0.85}>
            <Pattern kind={paper.pattern} ink="#111111" />
          </G>
        </>
      ) : null}
      {crease ? (
        <Path
          d="M12 12L12 2.5M12 12L21.5 9.5M12 12L17.9 20.7M12 12L6.1 20.7M12 12L2.5 9.5"
          stroke={crease}
          strokeWidth={0.6}
          opacity={0.65}
        />
      ) : null}
    </Svg>
  );
}
