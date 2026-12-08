import { View, Text, Pressable, StyleSheet } from 'react-native';
import Jar from '../components/Jar';
import { colors, JAR_CAPACITY } from '../theme';
import { formatMinutes } from '../data';

export default function RewardScreen({ session, jar, jarNumber, todayMinutes, goalMinutes, onAgain, onDone }) {
  const freshCount = session.freshItems;
  const items = jar.items.map((it, i) => ({ ...it, fresh: i >= jar.items.length - freshCount }));
  const pct = Math.min(100, Math.round((todayMinutes / goalMinutes) * 100));

  return (
    <View style={styles.wrap}>
      <View style={{ alignItems: 'center' }}>
        <Jar items={items} width={170} />
      </View>
      <Text style={styles.h1}>
        {session.stars === 0
          ? 'Every start counts'
          : session.stars === 1
          ? '1 new star'
          : `${session.stars} new stars`}
      </Text>
      <Text style={styles.sub}>
        {session.stars >= 5
          ? 'Five small stars folded into one big star. Your session saved itself.'
          : 'Your session saved itself. These stars stay in your jar for good.'}
      </Text>

      <View style={{ marginTop: 20 }}>
        <Row label="Studied" value={formatMinutes(session.minutes)} />
        <Row label="Task" value={session.taskName || 'Free study'} />
        <Row label={`Jar ${jarNumber}`} value={`${jar.units} of ${JAR_CAPACITY}`} />
        <View style={styles.row}>
          <View style={styles.rowInner}>
            <Text style={styles.label}>Today</Text>
            <Text style={styles.value}>
              {formatMinutes(todayMinutes)} of {formatMinutes(goalMinutes)}
            </Text>
          </View>
          <View style={styles.bar}>
            <View style={[styles.barFill, { width: `${pct}%` }]} />
          </View>
        </View>
      </View>

      <View style={{ marginTop: 'auto', gap: 6 }}>
        <Pressable accessibilityRole="button" onPress={onAgain} style={styles.primary}>
          <Text style={styles.primaryText}>Start another</Text>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={onDone} style={styles.ghost}>
          <Text style={styles.ghostText}>Done</Text>
        </Pressable>
      </View>
    </View>
  );
}

function Row({ label, value }) {
  return (
    <View style={styles.row}>
      <View style={styles.rowInner}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.value} numberOfLines={1}>
          {value}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: colors.paper, paddingHorizontal: 24, paddingTop: 24, paddingBottom: 24 },
  h1: { fontSize: 32, fontWeight: '700', marginTop: 22, letterSpacing: -0.8, color: colors.ink },
  sub: { fontSize: 16, color: colors.muted, marginTop: 6, lineHeight: 22 },
  row: { borderTopWidth: 1, borderColor: colors.line, paddingVertical: 11 },
  rowInner: { flexDirection: 'row', justifyContent: 'space-between', gap: 16 },
  label: { fontSize: 15, color: colors.muted },
  value: { fontSize: 15, fontWeight: '500', color: colors.ink, flexShrink: 1 },
  bar: { height: 6, borderRadius: 3, backgroundColor: colors.track, marginTop: 9, overflow: 'hidden' },
  barFill: { height: 6, backgroundColor: colors.ink },
  primary: { height: 58, borderRadius: 16, backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center' },
  primaryText: { color: '#fff', fontSize: 18, fontWeight: '600' },
  ghost: { height: 48, alignItems: 'center', justifyContent: 'center' },
  ghostText: { fontSize: 16, fontWeight: '500', color: colors.ink },
});
