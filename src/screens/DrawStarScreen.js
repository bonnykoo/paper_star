import { useRef, useState } from 'react';
import { View, Text, Pressable, PanResponder, StyleSheet } from 'react-native';
import Svg, { Path, Polyline, Circle, Polygon } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import Star from '../components/Star';
import { colors } from '../theme';

const SIZE = 300;
const TIPS = [
  [150, 30],
  [269, 116],
  [223, 256],
  [77, 256],
  [31, 116],
];
const HIT_RADIUS = 40;

// The student traces a star to check off the task, like crossing it out on paper.
// The session is already saved before this screen opens, so this step is optional.
export default function DrawStarScreen({ taskName, onFinished, onSkip }) {
  const [strokes, setStrokes] = useState([]);
  const [visited, setVisited] = useState([false, false, false, false, false]);
  const visitedRef = useRef(visited);
  const finished = visited.every(Boolean);
  const finishedRef = useRef(false);

  const addPoint = (x, y, startNew) => {
    if (finishedRef.current) return;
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
    const newlyHit = nextVisited.some((v, i) => v && !visitedRef.current[i]);
    if (newlyHit) {
      visitedRef.current = nextVisited;
      setVisited(nextVisited);
      Haptics.selectionAsync().catch(() => {});
      if (nextVisited.every(Boolean)) {
        finishedRef.current = true;
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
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
    <View style={styles.wrap}>
      <Text style={styles.h1}>{finished ? 'Task checked off' : 'Draw a star'}</Text>
      <Text style={styles.sub}>
        {finished
          ? 'Crossed out, just like on paper.'
          : 'Finished this task? Connect all five points to check it off.'}
      </Text>

      <View style={styles.center}>
        <View style={{ width: SIZE, height: SIZE }} {...pan.panHandlers}>
          <Svg width={SIZE} height={SIZE} pointerEvents="none">
            {finished ? (
              <Polygon
                points="150,30 178,116 269,116 196,170 223,256 150,203 77,256 104,170 31,116 122,116"
                fill="#fff"
                stroke="#fff"
                strokeWidth={6}
                strokeLinejoin="round"
              />
            ) : (
              <>
                <Path
                  d="M150 30L223 256L31 116L269 116L77 256Z"
                  fill="none"
                  stroke="#6E6E6E"
                  strokeWidth={2}
                  strokeDasharray="6 8"
                  strokeLinejoin="round"
                />
                {strokes.map((p, i) => (
                  <Polyline
                    key={i}
                    points={p}
                    fill="none"
                    stroke="#fff"
                    strokeWidth={5}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                ))}
                {TIPS.map(([x, y], i) => (
                  <Circle
                    key={i}
                    cx={x}
                    cy={y}
                    r={9}
                    fill={visited[i] ? '#fff' : colors.night}
                    stroke="#fff"
                    strokeWidth={2}
                  />
                ))}
              </>
            )}
          </Svg>
        </View>
      </View>

      <View style={styles.taskRow}>
        <Star size={22} fill={finished ? '#fff' : 'transparent'} stroke="#fff" />
        <Text
          style={[
            styles.taskText,
            finished && { color: colors.mutedOnDark, textDecorationLine: 'line-through' },
          ]}
          numberOfLines={1}
        >
          {taskName || 'Free study'}
        </Text>
      </View>

      {finished ? (
        <Pressable accessibilityRole="button" onPress={onFinished} style={styles.primary}>
          <Text style={styles.primaryText}>See your stars</Text>
        </Pressable>
      ) : (
        <Pressable accessibilityRole="button" onPress={onSkip} style={styles.ghost}>
          <Text style={styles.ghostText}>Not yet, keep it open</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: colors.night, paddingHorizontal: 24, paddingTop: 24, paddingBottom: 24 },
  h1: { color: '#fff', fontSize: 32, fontWeight: '700', textAlign: 'center', letterSpacing: -0.8 },
  sub: { color: colors.mutedOnDark, fontSize: 15, textAlign: 'center', marginTop: 8, lineHeight: 21 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  taskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 14,
    borderWidth: 1,
    borderColor: '#3A3A3A',
    borderRadius: 12,
    marginBottom: 14,
  },
  taskText: { color: '#fff', fontSize: 15, fontWeight: '500', flex: 1 },
  primary: { height: 58, borderRadius: 16, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  primaryText: { color: colors.ink, fontSize: 17, fontWeight: '600' },
  ghost: { height: 58, alignItems: 'center', justifyContent: 'center' },
  ghostText: { color: '#fff', fontSize: 16, fontWeight: '500' },
});
