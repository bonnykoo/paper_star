import { View, Text, Pressable, StyleSheet } from 'react-native';
import Jar from '../components/Jar';
import Star from '../components/Star';
import { colors, JAR_CAPACITY } from '../theme';

// The home screen: one Start button and nothing else to decide (Hick's Law, n = 1).
export default function StartPage({ jar, jarNumber, nextTask, onStart }) {
  return (
    <View style={styles.wrap}>
      <View style={styles.brand}>
        <Star size={20} />
        <Text style={styles.brandText}>Paper Star</Text>
      </View>

      <View style={styles.center}>
        <Jar items={jar.items} width={180} />
        <Text style={styles.jarTitle}>Jar {jarNumber}</Text>
        <Text style={styles.jarSub}>
          {jar.units} of {JAR_CAPACITY} stars
        </Text>
      </View>

      <View style={styles.next}>
        <Text style={styles.nextLabel}>Up next, from your planner</Text>
        <Text style={styles.nextTask} numberOfLines={1}>
          {nextTask ? nextTask.name : 'Free study'}
        </Text>
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Start a 25 minute session"
        onPress={onStart}
        style={({ pressed }) => [styles.start, pressed && { opacity: 0.85 }]}
      >
        <Star size={22} fill="#fff" />
        <Text style={styles.startText}>Start</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, paddingHorizontal: 24, paddingTop: 16 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  brandText: { fontSize: 15, fontWeight: '600', color: colors.ink },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  jarTitle: { fontSize: 17, fontWeight: '600', marginTop: 18, color: colors.ink },
  jarSub: { fontSize: 14, color: colors.muted, marginTop: 3 },
  next: { backgroundColor: colors.soft, borderRadius: 12, paddingVertical: 13, paddingHorizontal: 15, marginBottom: 14 },
  nextLabel: { fontSize: 12, color: colors.muted, fontWeight: '500' },
  nextTask: { fontSize: 15, fontWeight: '500', marginTop: 3, color: colors.ink },
  start: {
    height: 68,
    borderRadius: 18,
    backgroundColor: colors.ink,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  startText: { color: '#fff', fontSize: 21, fontWeight: '600' },
});
