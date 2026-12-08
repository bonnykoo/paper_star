import { View } from 'react-native';
import Star from './Star';

// Draws a glass jar filled with stars, packed from the bottom up.
// items: [{ big: boolean, fresh?: boolean }]
export default function Jar({ items = [], width = 180, dark = false }) {
  const ink = dark ? '#FFFFFF' : '#111111';
  const fold = dark ? '#111111' : '#FFFFFF';
  const height = Math.round(width * 1.05);
  const small = Math.round(width / 5.3);
  const pad = 3;

  // Simple row packing, bottom to top.
  const placed = [];
  let x = pad;
  let rowBottom = height - pad;
  let rowHeight = 0;
  items.forEach((item, i) => {
    const size = item.big ? Math.round(small * 1.55) : small;
    if (x + size > width - pad) {
      x = pad + (placed.length % 2 ? 4 : 0);
      rowBottom -= rowHeight * 0.82;
      rowHeight = 0;
    }
    placed.push({
      size,
      left: x,
      top: rowBottom - size,
      rotate: ((i * 47) % 60) - 30,
      fresh: item.fresh,
      paper: item.paper,
    });
    x += size * 0.92;
    rowHeight = Math.max(rowHeight, size);
  });

  return (
    <View style={{ alignItems: 'center' }}>
      <View
        style={{
          width: width * 0.52,
          height: Math.max(6, width * 0.07),
          borderRadius: 4,
          backgroundColor: ink,
        }}
      />
      <View
        style={{
          width,
          height,
          marginTop: 3,
          borderWidth: 1.5,
          borderColor: ink,
          borderTopLeftRadius: width * 0.14,
          borderTopRightRadius: width * 0.14,
          borderBottomLeftRadius: width * 0.19,
          borderBottomRightRadius: width * 0.19,
          overflow: 'hidden',
        }}
      >
        {placed.map((p, i) => (
          <Star
            key={i}
            size={p.size}
            rotate={p.rotate}
            paper={p.paper}
            fill={p.fresh ? (dark ? '#111111' : '#FFFFFF') : ink}
            stroke={ink}
            fold={p.fresh ? ink : fold}
            style={{ position: 'absolute', left: p.left, top: p.top }}
          />
        ))}
      </View>
    </View>
  );
}
