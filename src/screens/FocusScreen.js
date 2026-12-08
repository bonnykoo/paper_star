import { useEffect, useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useKeepAwake } from 'expo-keep-awake';
import * as Haptics from 'expo-haptics';
import { colors, START_MINUTES, SESSION_MINUTES } from '../theme';

// Minutes studied, worked out from the start time so the session keeps counting
// if the phone locks or the app closes (automatic tracking).
export function elapsedMinutes(active, now = Date.now()) {
  const factor = active.demoSpeed ? 60 : 1;
  return Math.min(SESSION_MINUTES, Math.max(0, ((now - active.startedAt) / 60000) * factor));
}

function clock(minutes) {
  const s = Math.max(0, Math.round(minutes * 60));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export default function FocusScreen({ active, onKeepGoing, onEnd }) {
  useKeepAwake();
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), active.demoSpeed ? 100 : 500);
    return () => clearInterval(id);
  }, [active.demoSpeed]);

  const minutes = elapsedMinutes(active, now);
  const pastStart = minutes >= START_MINUTES;
  const asking = pastStart && !active.keepGoing;
  const done = minutes >= SESSION_MINUTES;

  useEffect(() => {
    if (pastStart) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  }, [pastStart]);

  useEffect(() => {
    if (done) onEnd(SESSION_MINUTES);
  }, [done]);

  const big = active.keepGoing ? clock(SESSION_MINUTES - minutes) : pastStart ? clock(minutes) : clock(START_MINUTES - minutes);
  const caption = active.keepGoing
    ? 'Left in this session'
    : pastStart
    ? 'Studied so far'
    : 'Just 5 minutes. You can stop after.';

  return (
    <View style={styles.wrap}>
      <View style={{ alignItems: 'center' }}>
        <Text style={styles.subject}>{active.subjectName}</Text>
        <Text style={styles.step}>{active.stepText || 'Free study'}</Text>
        {active.withFriend ? <Text style={styles.with}>Studying with {active.withFriend}</Text> : null}
      </View>

      <View style={styles.center}>
        <Text style={styles.clock}>{big}</Text>
        <Text style={styles.caption}>{caption}</Text>
      </View>

      {asking ? (
        <View style={styles.ask}>
          <Text style={styles.askTitle}>You started. That was the hard part.</Text>
          <Text style={styles.askSub}>Keep going to 25 minutes, or stop here. Either way you fold a star.</Text>
          <Pressable accessibilityRole="button" onPress={onKeepGoing} style={styles.primary}>
            <Text style={styles.primaryText}>Keep going</Text>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={() => onEnd(minutes)} style={styles.ghost}>
            <Text style={styles.ghostText}>Stop here</Text>
          </Pressable>
        </View>
      ) : (
        <Pressable accessibilityRole="button" onPress={() => onEnd(minutes)} style={styles.stop}>
          <Text style={styles.stopText}>Stop and fold my star</Text>
        </Pressable>
      )}
      {active.demoSpeed ? <Text style={styles.demo}>Demo speed: 1 second = 1 minute</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: colors.night, paddingHorizontal: 24, paddingTop: 24, paddingBottom: 24 },
  subject: { color: colors.mutedOnDark, fontSize: 14, fontWeight: '500' },
  step: { color: '#fff', fontSize: 20, fontWeight: '600', textAlign: 'center', marginTop: 6 },
  with: { color: colors.mutedOnDark, fontSize: 14, marginTop: 10 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  clock: { color: '#fff', fontSize: 84, fontWeight: '500', letterSpacing: -3, fontVariant: ['tabular-nums'] },
  caption: { color: colors.mutedOnDark, fontSize: 16, marginTop: 10, textAlign: 'center' },
  ask: { backgroundColor: '#1C1C1C', borderRadius: 18, padding: 18 },
  askTitle: { color: '#fff', fontSize: 18, fontWeight: '600' },
  askSub: { color: colors.mutedOnDark, fontSize: 14, marginTop: 6, marginBottom: 14, lineHeight: 20 },
  primary: { height: 54, borderRadius: 14, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  primaryText: { color: colors.ink, fontSize: 17, fontWeight: '600' },
  ghost: { height: 48, alignItems: 'center', justifyContent: 'center', marginTop: 4 },
  ghostText: { color: '#fff', fontSize: 16, fontWeight: '500' },
  stop: { height: 58, borderRadius: 16, borderWidth: 1.5, borderColor: '#5A5A5A', alignItems: 'center', justifyContent: 'center' },
  stopText: { color: '#fff', fontSize: 17, fontWeight: '500' },
  demo: { color: colors.mutedOnDark, fontSize: 12, textAlign: 'center', marginTop: 10 },
});
