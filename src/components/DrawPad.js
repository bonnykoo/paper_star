import { useRef, useState } from 'react';
import { View, PanResponder } from 'react-native';
import Svg, { Path, Polyline, Circle, Polygon } from 'react-native-svg';
import * as Haptics from 'expo-haptics';

const SIZE = 260;
// The five points of a star in a 260 x 260 box.
const TIPS = [
  [130, 22],
  [233, 100],
  [193, 222],
  [67, 222],
  [27, 100],
];
const OUTLINE = 'M130 22L193 222L27 100L233 100L67 222Z';
const FILLED = '130,22 155,100 233,100 170,148 193,222 130,176 67,222 90,148 27,100 105,100';
const HIT_RADIUS = 36;

// Trace a star through five points to check something off, like ticking a box.
export default function DrawPad({ ink = '#111111', bg = '#FFFFFF', onComplete }) {
  const [strokes, setStrokes] = useState([]);
  const [visited, setVisited] = useState([false, false, false, false, false]);
  const visitedRef = useRef(visited);
  const doneRef = useRef(false);
  const done = visited.every(Boolean);

  const addPoint = (x, y, startNew) => {
    if (doneRef.current) return;
    const px = Math.round(x);
    const py = Math.round(y);
    setStrokes((prev) => {
      const next = prev.slice();
      if (startNew || !next.length) next.push(`${px},${py}`);
      else next[next.length - 1] += ` ${px},${py}`;
      return next;
    });
    const nextVisited = visitedRef.current.map((seen, i) => {
      const dx = TIPS[i][0] - px;
      const dy = TIPS[i][1] - py;
      return seen || dx * dx + dy * dy < HIT_RADIUS * HIT_RADIUS;
    });
    if (nextVisited.some((v, i) => v && !visitedRef.current[i])) {
      visitedRef.current = nextVisited;
      setVisited(nextVisited);
      Haptics.selectionAsync().catch(() => {});
      if (nextVisited.every(Boolean)) {
        doneRef.current = true;
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
        setTimeout(() => onComplete && onComplete(), 450);
      }
    }
  };

  const pan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (e) => addPoint(e.nativeEvent.locationX, e.nativeEvent.locationY, true),
      onPanResponderMove: (e) => addPoint(e.nativeEvent.locationX, e.nativeEvent.locationY, false),
    })
  ).current;

  return (
    <View
      style={{ width: SIZE, height: SIZE }}
      accessibilityLabel="Drawing area. Trace a star through the five points."
      {...pan.panHandlers}
    >
      <Svg width={SIZE} height={SIZE} pointerEvents="none">
        {done ? (
          <Polygon points={FILLED} fill={ink} stroke={ink} strokeWidth={6} strokeLinejoin="round" />
        ) : (
          <>
            <Path d={OUTLINE} fill="none" stroke="#9A9A9A" strokeWidth={2} strokeDasharray="6 8" strokeLinejoin="round" />
            {strokes.map((p, i) => (
              <Polyline key={i} points={p} fill="none" stroke={ink} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
            ))}
            {TIPS.map(([x, y], i) => (
              <Circle key={i} cx={x} cy={y} r={9} fill={visited[i] ? ink : bg} stroke={ink} strokeWidth={2} />
            ))}
          </>
        )}
      </Svg>
    </View>
  );
}
