import { useState } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import Jar from '../components/Jar';
import { colors, JAR_CAPACITY } from '../theme';
import { formatMinutes, minutesOn, totalStars } from '../data';

const DAY_LETTERS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

// Every jar the student has filled, plus private stats (user goals 4 and 5).
export default function ShelfPage({ sessions, jars }) {
  const [picked, setPicked] = useState(jars.length - 1);
  const sel = jars[Math.min(picked, jars.length - 1)];
  const selIndex = Math.min(picked, jars.length - 1);
  const totalMin = sessions.reduce((n, s) => n + s.minutes, 0);

  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return { label: DAY_LETTERS[d.getDay()], minutes: minutesOn(sessions, d) };
  });
  const maxDay = Math.max(25, ...days.map((d) => d.minutes));
  const weekMin = days.reduce((n, d) => n + d.minutes, 0);

  const byTask = {};
  sessions.forEach((s) => {
    const k = s.taskName || 'Free study';
    byTask[k] = (byTask[k] || 0) + s.minutes;
  });
  const taskRows = Object.entries(byTask).sort((a, b) => b[1] - a[1]);
  const maxTask = Math.max(1, ...taskRows.map((r) => r[1]));

  return (
    <ScrollView contentContainerStyle={styles.wrap}>
      <Text style={styles.h1}>Jar shelf</Text>
      <Text style={styles.sub}>
        {totalStars(sessions)} stars so far. {formatMinutes(totalMin)} studied.
      </Text>

      <View style={styles.grid}>
        {jars.map((jar, i) => (
          <Pressable
            key={i}
            accessibilityRole="button"
            accessibilityLabel={`Jar ${i + 1}`}
            onPress={() => setPicked(i)}
            style={[styles.jarCell, i === selIndex && styles.jarCellOn]}
          >
            <Jar items={jar.items} width={62} />
            <Text style={[styles.jarLabel, i === selIndex && { fontWeight: '700' }]}>Jar {i + 1}</Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.card}>
        <Text style={styles.strong}>
          Jar {selIndex + 1}
          {sel.filledAt ? '' : ', still filling'}
        </Text>
        <Text style={styles.muted}>
          {sel.filledAt
            ? `Filled ${new Date(sel.filledAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}.`
            : `${sel.units} of ${JAR_CAPACITY} stars.`}
        </Text>
      </View>

      <Text style={styles.h2}>Last 7 days</Text>
      <View style={styles.chart} accessibilityRole="image" accessibilityLabel={`Minutes studied each day, ${weekMin} in total`}>
        {days.map((d, i) => (
          <View key={i} style={styles.barCol}>
            <View
              style={{
                width: '100%',
                height: d.minutes ? Math.max(6, (d.minutes / maxDay) * 110) : 4,
                backgroundColor: d.minutes ? colors.ink : colors.line,
                borderRadius: 5,
              }}
            />
            <Text style={styles.dayLabel}>{d.label}</Text>
          </View>
        ))}
      </View>
      <Text style={[styles.muted, { marginTop: 10 }]}>{formatMinutes(weekMin)} this week. Quiet days stay quiet.</Text>

      <Text style={styles.h2}>Where your time went</Text>
      {taskRows.length === 0 ? (
        <Text style={styles.muted}>Your first session will show up here.</Text>
      ) : (
        taskRows.map(([name, min]) => (
          <View key={name} style={{ paddingVertical: 9 }}>
            <View style={styles.between}>
              <Text style={styles.strong} numberOfLines={1}>
                {name}
              </Text>
              <Text style={styles.muted}>{formatMinutes(min)}</Text>
            </View>
            <View style={styles.track}>
              <View style={[styles.fill, { width: `${Math.round((min / maxTask) * 100)}%` }]} />
            </View>
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: 24, paddingTop: 16, paddingBottom: 40 },
  h1: { fontSize: 34, fontWeight: '700', letterSpacing: -0.8, color: colors.ink },
  sub: { fontSize: 15, color: colors.muted, marginTop: 4 },
  h2: { fontSize: 18, fontWeight: '600', marginTop: 28, marginBottom: 12, color: colors.ink },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 20 },
  jarCell: { alignItems: 'center', padding: 6, borderRadius: 12, borderWidth: 1, borderColor: 'transparent' },
  jarCellOn: { borderColor: colors.ink },
  jarLabel: { fontSize: 13, marginTop: 6, color: colors.ink },
  card: { backgroundColor: colors.soft, borderRadius: 12, padding: 14, marginTop: 16 },
  strong: { fontSize: 15, fontWeight: '600', color: colors.ink, flexShrink: 1 },
  muted: { fontSize: 14, color: colors.muted, marginTop: 2 },
  chart: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, height: 130 },
  barCol: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', gap: 6, height: 130 },
  dayLabel: { fontSize: 12, color: colors.muted },
  between: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  track: { height: 6, borderRadius: 3, backgroundColor: colors.track, marginTop: 7, overflow: 'hidden' },
  fill: { height: 6, backgroundColor: colors.ink },
});
