import { View, Text, Pressable, StyleSheet } from 'react-native';
import Star from '../components/Star';
import { colors } from '../theme';

// Home: one concrete next step and one button. Starting means "just 5 minutes".
export default function StartPage({ step, subject, friendStudying, onStart }) {
  return (
    <View style={styles.wrap}>
      <View style={styles.brand}>
        <Star size={20} />
        <Text style={styles.brandText}>Paper Star</Text>
      </View>

      <View style={styles.center}>
        <Text style={styles.label}>{step ? `Up next · ${subject}` : 'Up next'}</Text>
        <Text style={styles.step}>{step ? step.text : 'Free study'}</Text>
        <Text style={styles.hint}>Just 5 minutes. You can stop after.</Text>
        {friendStudying ? (
          <View style={styles.friend}>
            <View style={styles.liveDot} />
            <Text style={styles.friendText}>{friendStudying} is studying now</Text>
          </View>
        ) : null}
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Start 5 minutes"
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
  center: { flex: 1, justifyContent: 'center' },
  label: { fontSize: 14, color: colors.muted, fontWeight: '500' },
  step: { fontSize: 36, lineHeight: 42, fontWeight: '700', letterSpacing: -1, color: colors.ink, marginTop: 8 },
  hint: { fontSize: 16, color: colors.muted, marginTop: 12 },
  friend: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 28 },
  liveDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.ink },
  friendText: { fontSize: 14, color: colors.ink },
  start: {
    height: 68,
    borderRadius: 18,
    backgroundColor: colors.ink,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginBottom: 8,
  },
  startText: { color: '#fff', fontSize: 21, fontWeight: '600' },
});
