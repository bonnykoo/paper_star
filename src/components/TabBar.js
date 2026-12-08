import { View, Text, Pressable, StyleSheet } from 'react-native';
import Svg, { Path, Rect, Circle, Polygon } from 'react-native-svg';
import { STAR_POINTS } from './Star';
import { colors } from '../theme';

const ACTIVE = '#111111';
const INACTIVE = '#6B6B6B'; // passes 4.5:1 contrast on white

// Thin outline icons. The active tab's icon is filled black.
function Icon({ name, active }) {
  const c = active ? ACTIVE : INACTIVE;
  const fill = active ? ACTIVE : 'none';
  const common = { stroke: c, strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' };

  if (name === 'steps') {
    // A checklist: three boxes with lines; the active one has filled boxes with ticks.
    return (
      <Svg width={24} height={24} viewBox="0 0 24 24">
        {[4, 10.5, 17].map((y) => (
          <Rect key={y} x={3} y={y} width={5} height={5} rx={1.2} fill={fill} {...common} />
        ))}
        {active
          ? [4, 10.5, 17].map((y) => (
              <Path key={`t${y}`} d={`M4.3 ${y + 2.6}l1.1 1.1 1.9-2.3`} stroke="#fff" strokeWidth={1.3} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            ))
          : null}
        {[6.5, 13, 19.5].map((y) => (
          <Path key={`l${y}`} d={`M11 ${y}H21`} {...common} />
        ))}
      </Svg>
    );
  }
  if (name === 'start') {
    return (
      <Svg width={24} height={24} viewBox="0 0 24 24">
        <Polygon points={STAR_POINTS} fill={fill} {...common} />
      </Svg>
    );
  }
  if (name === 'jars') {
    return (
      <Svg width={24} height={24} viewBox="0 0 24 24">
        <Rect x={8} y={2.5} width={8} height={2.6} rx={0.8} fill={c} stroke={c} strokeWidth={1} />
        <Path d="M6.5 7.5C6.5 6.6 7.2 6 8 6h8c.8 0 1.5.6 1.5 1.5V19c0 1.4-1.1 2.5-2.5 2.5H9c-1.4 0-2.5-1.1-2.5-2.5Z" fill={fill} {...common} />
        <Polygon
          points={STAR_POINTS}
          transform="translate(8.2 11.2) scale(0.32)"
          fill={active ? '#fff' : c}
          stroke={active ? '#fff' : c}
          strokeWidth={2}
        />
      </Svg>
    );
  }
  // together: two people
  return (
    <Svg width={24} height={24} viewBox="0 0 24 24">
      <Circle cx={9} cy={8} r={3.2} fill={fill} {...common} />
      <Path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6Z" fill={fill} {...common} />
      <Circle cx={16.5} cy={8.5} r={2.6} fill={fill} {...common} />
      <Path d="M15.5 14.2c.3 0 .7-.1 1-.1 2.9 0 5.3 2.4 5.3 5.4h-4.6" fill="none" {...common} />
    </Svg>
  );
}

export const TABS = [
  { key: 'steps', label: 'Next steps' },
  { key: 'start', label: 'Start' },
  { key: 'jars', label: 'Jars' },
  { key: 'together', label: 'Together' },
];

// Bottom tab bar: an icon and a label for every section, so nothing is hidden.
export default function TabBar({ current, onSelect }) {
  return (
    <View style={styles.bar} accessibilityRole="tablist">
      {TABS.map((t, i) => {
        const active = i === current;
        return (
          <Pressable
            key={t.key}
            accessibilityRole="tab"
            accessibilityLabel={t.label}
            accessibilityState={{ selected: active }}
            onPress={() => onSelect(i)}
            style={styles.tab}
          >
            <Icon name={t.key} active={active} />
            <Text style={[styles.label, active && styles.labelActive]}>{t.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderColor: '#D6D6D4',
    backgroundColor: colors.paper,
    paddingTop: 6,
    paddingBottom: 4,
  },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 50, gap: 3 },
  label: { fontSize: 11, color: INACTIVE, fontWeight: '500' },
  labelActive: { color: ACTIVE, fontWeight: '700' },
});
