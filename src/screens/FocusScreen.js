import { useEffect, useState } from 'react';
import { View, Text, Pressable, Modal, StyleSheet } from 'react-native';
import { useKeepAwake } from 'expo-keep-awake';
import * as Haptics from 'expo-haptics';
import { colors, START_MINUTES, SESSION_MINUTES, MIN_SECONDS } from '../theme';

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

export default function FocusScreen({ active, onKeepGoing, onEnd, onCancel }) {
  const [tooQuick, setTooQuick] = useState(false);
  useKeepAwake();
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), active.demoSpeed ? 100 : 500);
    return () => clearInterval(id);
  }, [active.demoSpeed]);

  const minutes = elapsedMinutes(active, now);
  // Real seconds, even in demo speed, so the 15-second rule always applies.
  const realSeconds = (now - active.startedAt) / 1000;
  const canFold = realSeconds >= MIN_SECONDS;
  const secondsToFold = Math.max(1, Math.ceil(MIN_SECONDS - realSeconds));
  const stop = () => (canFold ? onEnd(minutes) : setTooQuick(true));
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
    : canFold
    ? 'Just 5 minutes. You can stop after.'
    : `Stars fold after ${MIN_SECONDS} seconds.`;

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
          <Pressable accessibilityRole="button" onPress={stop} style={styles.ghost}>
            <Text style={styles.ghostText}>Stop here</Text>
          </Pressable>
        </View>
      ) : (
        <Pressable accessibilityRole="button" onPress={stop} style={styles.stop}>
          <Text style={styles.stopText}>{canFold ? 'Stop and fold my star' : 'Stop'}</Text>
        </Pressable>
      )}

      <Modal visible={tooQuick} transparent animationType="slide" onRequestClose={() => setTooQuick(false)}>
        <View style={styles.scrim}>
          <View style={styles.sheet}>
            <Text style={styles.sheetTitle}>Too quick to fold a star</Text>
            <Text style={styles.sheetText}>
              {canFold
                ? 'You can fold a star now.'
                : `Stars fold after ${MIN_SECONDS} seconds of studying. You're ${secondsToFold} ${secondsToFold === 1 ? 'second' : 'seconds'} away.`}
            </Text>
            <Pressable accessibilityRole="button" onPress={() => setTooQuick(false)} style={styles.sheetPrimary}>
              <Text style={styles.sheetPrimaryText}>Keep going</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                setTooQuick(false);
                onCancel();
              }}
              style={styles.sheetGhost}
            >
              <Text style={styles.sheetGhostText}>Stop anyway</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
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
  scrim: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: '#fff', borderTopLeftRadius: 22, borderTopRightRadius: 22, padding: 24, paddingBottom: 32 },
  sheetTitle: { fontSize: 22, fontWeight: '700', color: colors.ink },
  sheetText: { fontSize: 15, color: colors.muted, marginTop: 6, lineHeight: 21 },
  sheetPrimary: { height: 54, borderRadius: 14, backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center', marginTop: 20 },
  sheetPrimaryText: { color: '#fff', fontSize: 17, fontWeight: '600' },
  sheetGhost: { height: 48, alignItems: 'center', justifyContent: 'center', marginTop: 4 },
  sheetGhostText: { fontSize: 16, fontWeight: '500', color: colors.ink },
  demo: { color: colors.mutedOnDark, fontSize: 12, textAlign: 'center', marginTop: 10 },
});
