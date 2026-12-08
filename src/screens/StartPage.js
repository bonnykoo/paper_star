import { useState } from 'react';
import { View, Text, Pressable, Modal, StyleSheet } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import Star from '../components/Star';
import { colors, DURATIONS, QUICK_START_MINUTES } from '../theme';
import { FRIEND_PAPER } from '../papers';

// Home: one concrete next step and one button. Starting means "just 5 minutes".
export default function StartPage({ step, subject, friendStudying, gift, onKeepGift, duration, onDuration, onSettings, onStart }) {
  const [reading, setReading] = useState(null);
  return (
    <View style={styles.wrap}>
      <View style={styles.header}>
        <View style={styles.brand}>
          <Star size={20} />
          <Text style={styles.brandText}>Paper Star</Text>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="Settings" onPress={onSettings} style={styles.gear}>
          <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={colors.ink} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
            <Circle cx={12} cy={12} r={3} />
            <Path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z" />
          </Svg>
        </Pressable>
      </View>

      {gift ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${gift.from} sent you a star. Open it.`}
          onPress={() => setReading(gift)}
          style={styles.gift}
        >
          <Star size={30} paper={FRIEND_PAPER} />
          <View style={{ flex: 1 }}>
            <Text style={styles.giftTitle}>{gift.from} sent you a star</Text>
            <Text style={styles.giftSub}>Tap to unfold the note inside</Text>
          </View>
          <Text style={styles.giftOpen}>Open</Text>
        </Pressable>
      ) : null}

      <View style={styles.center}>
        <Text style={styles.label}>{step ? `Up next · ${subject}` : 'Up next'}</Text>
        <Text style={styles.step}>{step ? step.text : 'Free study'}</Text>
        <Text style={styles.hint}>Quick start is {QUICK_START_MINUTES} minutes. Choose longer if you like.</Text>
        <View style={styles.durations} accessibilityRole="radiogroup" accessibilityLabel="How long">
          {DURATIONS.map((m) => {
            const on = duration === m;
            return (
              <Pressable
                key={m}
                accessibilityRole="radio"
                accessibilityState={{ selected: on }}
                accessibilityLabel={`${m} minutes`}
                onPress={() => onDuration(m)}
                style={[styles.dur, on && styles.durOn]}
              >
                <Text style={[styles.durText, on && { color: '#fff' }]}>{m} min</Text>
              </Pressable>
            );
          })}
        </View>
        {friendStudying ? (
          <View style={styles.friend}>
            <View style={styles.liveDot} />
            <Text style={styles.friendText}>{friendStudying} is studying now</Text>
          </View>
        ) : null}
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Start ${duration} minutes`}
        onPress={onStart}
        style={({ pressed }) => [styles.start, pressed && { opacity: 0.85 }]}
      >
        <Star size={22} fill="#fff" />
        <Text style={styles.startText}>Start</Text>
      </Pressable>

      <Modal visible={!!reading} transparent animationType="fade" onRequestClose={() => setReading(null)}>
        <View style={styles.scrim}>
          <View style={styles.card}>
            <Star size={84} paper={FRIEND_PAPER} />
            <Text style={styles.cardFrom}>From {reading?.from}</Text>
            <Text style={styles.cardNote}>"{reading?.note}"</Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                onKeepGift(reading);
                setReading(null);
              }}
              style={styles.keep}
            >
              <Text style={styles.keepText}>Keep it in my jars</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, paddingHorizontal: 24, paddingTop: 16 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  gear: { width: 44, height: 44, alignItems: 'flex-end', justifyContent: 'center' },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  brandText: { fontSize: 15, fontWeight: '600', color: colors.ink },
  center: { flex: 1, justifyContent: 'center' },
  gift: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 16, padding: 14, borderRadius: 14, borderWidth: 1, borderColor: '#E3B53F', backgroundColor: '#FBF4DF' },
  giftTitle: { fontSize: 15, fontWeight: '600', color: colors.ink },
  giftSub: { fontSize: 13, color: colors.muted, marginTop: 2 },
  giftOpen: { fontSize: 15, fontWeight: '600', color: colors.ink },
  scrim: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', alignItems: 'center', justifyContent: 'center', padding: 24 },
  card: { width: '100%', maxWidth: 360, backgroundColor: '#fff', borderRadius: 22, padding: 28, alignItems: 'center' },
  cardFrom: { fontSize: 14, color: colors.muted, fontWeight: '500', marginTop: 16 },
  cardNote: { fontSize: 24, fontWeight: '700', color: colors.ink, textAlign: 'center', marginTop: 8, lineHeight: 30 },
  keep: { alignSelf: 'stretch', height: 54, borderRadius: 16, backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center', marginTop: 24 },
  keepText: { color: '#fff', fontSize: 17, fontWeight: '600' },
  label: { fontSize: 14, color: colors.muted, fontWeight: '500' },
  step: { fontSize: 36, lineHeight: 42, fontWeight: '700', letterSpacing: -1, color: colors.ink, marginTop: 8 },
  durations: { flexDirection: 'row', gap: 8, marginTop: 16 },
  dur: { flex: 1, height: 44, borderRadius: 22, borderWidth: 1, borderColor: '#CFCFCD', alignItems: 'center', justifyContent: 'center' },
  durOn: { backgroundColor: colors.ink, borderColor: colors.ink },
  durText: { fontSize: 14, fontWeight: '600', color: colors.ink },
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
