import { View, Text, Pressable, Modal, StyleSheet } from 'react-native';
import Star from './Star';
import { colors } from '../theme';

const POINTS = [
  { title: 'Start small', text: 'Quick start is 5 minutes, or choose longer. When time is up, add more or stop.' },
  { title: 'Fold a star', text: "After each session, draw a star to fold it into that subject's jar. A note is optional: skip it now and add or edit it later in Jars." },
  { title: 'Reread your jars', text: 'Unfold your stars before exams to see what you covered. Every 10 stars unlocks a new paper.' },
];

// Shown once on first launch. Reset demo data brings it back.
export default function WelcomeModal({ visible, onClose }) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.scrim}>
        <View style={styles.card} accessibilityViewIsModal>
          <Star size={48} />
          <Text style={styles.title} accessibilityRole="header">
            Welcome to Paper Star
          </Text>
          <Text style={styles.sub}>A calmer way to start studying.</Text>

          <View style={{ marginTop: 20, gap: 16, alignSelf: 'stretch' }}>
            {POINTS.map((p, i) => (
              <View key={p.title} style={styles.point}>
                <View style={styles.num}>
                  <Text style={styles.numText}>{i + 1}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.pointTitle}>{p.title}</Text>
                  <Text style={styles.pointText}>{p.text}</Text>
                </View>
              </View>
            ))}
          </View>

          <Pressable accessibilityRole="button" onPress={onClose} style={styles.button}>
            <Text style={styles.buttonText}>Let's start</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', alignItems: 'center', justifyContent: 'center', padding: 20 },
  card: { width: '100%', maxWidth: 380, backgroundColor: '#fff', borderRadius: 24, padding: 26, alignItems: 'center' },
  title: { fontSize: 26, fontWeight: '700', letterSpacing: -0.6, color: colors.ink, marginTop: 12, textAlign: 'center' },
  sub: { fontSize: 15, color: colors.muted, marginTop: 4, textAlign: 'center' },
  point: { flexDirection: 'row', gap: 12 },
  num: { width: 28, height: 28, borderRadius: 14, backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  numText: { color: '#fff', fontSize: 14, fontWeight: '700' },
  pointTitle: { fontSize: 16, fontWeight: '600', color: colors.ink },
  pointText: { fontSize: 14, color: colors.muted, marginTop: 2, lineHeight: 20 },
  button: { alignSelf: 'stretch', height: 56, borderRadius: 16, backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center', marginTop: 26 },
  buttonText: { color: '#fff', fontSize: 17, fontWeight: '600' },
});
