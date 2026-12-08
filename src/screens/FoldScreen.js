import { useRef, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  Animated,
  Easing,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import Star from '../components/Star';
import Jar from '../components/Jar';
import DrawPad from '../components/DrawPad';
import { PAPERS, paperById, unlockedPapers, unlockedCount, starsToNext } from '../papers';
import { colors } from '../theme';
import { formatMinutes } from '../data';

// The session is already saved. The student answers two optional questions (or
// skips them), then always draws the star with a finger to fold it into the jar.
// For a task session they also choose whether the task is finished.
export default function FoldScreen({ session, subjects, jarItems, totalStars, lastPaper, upNext, onFold, onAgain, onDone }) {
  const [note, setNote] = useState('');
  const [next, setNext] = useState('');
  const [subjectId, setSubjectId] = useState(session.subjectId);
  const [keepStep, setKeepStep] = useState(false);
  const [folded, setFolded] = useState(false);
  const [drawing, setDrawing] = useState(false);
  const [finished, setFinished] = useState(true);
  const available = unlockedPapers(totalStars);
  const [paperId, setPaperId] = useState(available.some((p) => p.id === lastPaper) ? lastPaper : available[0].id);
  // This session's star may have reached a new 10-star milestone.
  const newPaper = unlockedCount(totalStars) > unlockedCount(totalStars - 1) ? PAPERS[unlockedCount(totalStars) - 1] : null;
  const toNext = starsToNext(totalStars);

  const shrink = useRef(new Animated.Value(0)).current; // 0 = note strip, 1 = star
  const drop = useRef(new Animated.Value(0)).current;

  const subject = subjects.find((s) => s.id === subjectId);
  const suggestions = [session.stepText, 'Reviewed my notes', 'Practice problems'].filter(Boolean);

  const fold = (keep) => {
    setKeepStep(keep);
    const finalNote = note.trim(); // optional: empty notes can be added later in Jars
    onFold({ note: finalNote, nextStep: next.trim(), subjectId, keepStep: keep, paperId });
    setNote(finalNote);
    setFolded(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    Animated.sequence([
      Animated.timing(shrink, { toValue: 1, duration: 700, easing: Easing.inOut(Easing.cubic), useNativeDriver: false }),
      Animated.timing(drop, { toValue: 1, duration: 500, easing: Easing.in(Easing.quad), useNativeDriver: false }),
    ]).start();
  };

  if (folded) {
    const stripOpacity = shrink.interpolate({ inputRange: [0, 0.6, 1], outputRange: [1, 0.4, 0] });
    const stripScale = shrink.interpolate({ inputRange: [0, 1], outputRange: [1, 0.15] });
    const stripRotate = shrink.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '-25deg'] });
    const starScale = shrink.interpolate({ inputRange: [0, 0.6, 1], outputRange: [0, 0.4, 1] });
    const starY = drop.interpolate({ inputRange: [0, 1], outputRange: [0, 210] });
    const starFade = drop.interpolate({ inputRange: [0, 0.9, 1], outputRange: [1, 1, 0] });
    const jarIn = drop.interpolate({ inputRange: [0, 1], outputRange: [0.25, 1] });

    return (
      <View style={styles.wrap}>
        <Text style={styles.h1}>Folded into your {subject?.name || 'General'} jar</Text>
        <Text style={styles.sub}>
          {formatMinutes(session.minutes)} · You can unfold it any time from Jars.
        </Text>

        <View style={styles.stage}>
          <View style={styles.scene}>
          <Animated.View
            style={[styles.strip, { opacity: stripOpacity, transform: [{ scale: stripScale }, { rotate: stripRotate }] }]}
          >
            <Text style={styles.stripText} numberOfLines={2}>
              {note || `${subject?.name || 'Study'} session`}
            </Text>
          </Animated.View>
          <Animated.View
            style={{ position: 'absolute', top: 30, opacity: starFade, transform: [{ translateY: starY }, { scale: starScale }] }}
          >
            <Star size={56} paper={paperById(paperId)} />
          </Animated.View>
          <Animated.View style={{ position: 'absolute', bottom: 0, opacity: jarIn }}>
            <Jar items={jarItems} width={180} />
          </Animated.View>
          </View>
        </View>

        {session.stepText ? (
          <View style={styles.checkRow}>
            <Star size={20} fill={keepStep ? 'transparent' : colors.ink} stroke={colors.ink} />
            <Text style={[styles.checkText, !keepStep && styles.checkDone]} numberOfLines={1}>
              {session.stepText}
            </Text>
          </View>
        ) : null}

        {upNext ? (
          <View style={styles.nextCard}>
            <Text style={styles.nextLabel}>Next time, Start will show</Text>
            <Text style={styles.nextText}>{upNext}</Text>
          </View>
        ) : null}

        <View style={{ gap: 6 }}>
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

  if (drawing) {
    return (
      <View style={styles.wrap}>
        <Text style={styles.saved}>Fold your star</Text>
        <Text style={styles.h1}>Draw your star</Text>
        <Text style={styles.sub}>
          Trace a star through the five points to fold it into your {subject?.name || 'General'} jar.
        </Text>
        {session.stepText ? (
          <View style={{ marginTop: 14 }}>
            <Text style={styles.taskLabel} numberOfLines={1}>
              {session.stepText}
            </Text>
            <View style={styles.chips}>
              <Pressable
                accessibilityRole="radio"
                accessibilityState={{ selected: finished }}
                onPress={() => setFinished(true)}
                style={[styles.chip, finished && styles.chipOn]}
              >
                <Text style={[styles.chipText, finished && { color: '#fff' }]}>Finished, check it off</Text>
              </Pressable>
              <Pressable
                accessibilityRole="radio"
                accessibilityState={{ selected: !finished }}
                onPress={() => setFinished(false)}
                style={[styles.chip, !finished && styles.chipOn]}
              >
                <Text style={[styles.chipText, !finished && { color: '#fff' }]}>Not finished, keep it</Text>
              </Pressable>
            </View>
          </View>
        ) : null}
        <View style={styles.padWrap}>
          <DrawPad onComplete={() => fold(!finished)} />
        </View>
        <Pressable accessibilityRole="button" onPress={() => fold(!finished)} style={styles.outline}>
          <Text style={styles.outlineText}>Skip drawing</Text>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={() => setDrawing(false)} style={styles.ghost}>
          <Text style={styles.ghostText}>Back to my note</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled">
        {newPaper ? (
          <View style={styles.unlock}>
            <Star size={34} paper={newPaper} />
            <View style={{ flex: 1 }}>
              <Text style={styles.unlockTitle}>New paper unlocked: {newPaper.name}</Text>
              <Text style={styles.unlockText}>That was your {totalStars}th star. Try it below.</Text>
            </View>
          </View>
        ) : null}
        <Text style={styles.saved}>Saved · {formatMinutes(session.minutes)}</Text>
        <Text style={styles.h1}>What did you get done?</Text>
        <Text style={styles.help}>Optional. You can skip this and add or edit it later in Jars.</Text>
        <TextInput
          value={note}
          onChangeText={setNote}
          placeholder="Did problems 1–6"
          placeholderTextColor="#8A8A8A"
          style={styles.input}
          accessibilityLabel="What did you get done"
        />
        <View style={styles.chips}>
          {suggestions.map((s) => (
            <Pressable key={s} accessibilityRole="button" onPress={() => setNote(s)} style={[styles.chip, note === s && styles.chipOn]}>
              <Text style={[styles.chipText, note === s && { color: '#fff' }]} numberOfLines={1}>
                {s}
              </Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.h2}>Which jar?</Text>
        <View style={styles.chips}>
          {subjects.map((s) => (
            <Pressable
              key={s.id}
              accessibilityRole="radio"
              accessibilityState={{ selected: subjectId === s.id }}
              onPress={() => setSubjectId(s.id)}
              style={[styles.chip, subjectId === s.id && styles.chipOn]}
            >
              <Text style={[styles.chipText, subjectId === s.id && { color: '#fff' }]}>{s.name}</Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.h2}>Paper</Text>
        <Text style={styles.help}>
          {toNext ? `${toNext} more ${toNext === 1 ? 'star' : 'stars'} to unlock the next paper.` : 'Every paper unlocked.'}
        </Text>
        <View style={styles.papers}>
          {available.map((p) => (
            <Pressable
              key={p.id}
              accessibilityRole="radio"
              accessibilityLabel={`${p.name} paper`}
              accessibilityState={{ selected: paperId === p.id }}
              onPress={() => setPaperId(p.id)}
              style={[styles.paper, paperId === p.id && styles.paperOn]}
            >
              <Star size={30} paper={p} />
              <Text style={styles.paperName}>{p.name}</Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.h2}>What's your next task?</Text>
        <Text style={styles.help}>Keep it small: something you can start in 5 minutes. Start will show it next time.</Text>
        <TextInput
          value={next}
          onChangeText={setNext}
          placeholder="Problems 7–10"
          placeholderTextColor="#8A8A8A"
          style={styles.input}
          accessibilityLabel="Next task"
        />

        <Pressable
          accessibilityRole="button"
          onPress={() => setDrawing(true)}
          style={[styles.primary, { marginTop: 28 }]}
        >
          <Star size={20} fill="#fff" />
          <Text style={styles.primaryText}>Next: draw my star</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            setNote('');
            setNext('');
            setDrawing(true);
          }}
          style={styles.ghost}
        >
          <Text style={styles.ghostText}>Skip for now</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, paddingHorizontal: 24, paddingTop: 24, paddingBottom: 24, backgroundColor: colors.paper },
  form: { paddingHorizontal: 24, paddingTop: 24, paddingBottom: 40 },
  saved: { fontSize: 13, color: colors.muted, fontWeight: '500' },
  h1: { fontSize: 28, fontWeight: '700', letterSpacing: -0.6, color: colors.ink, marginTop: 6 },
  h2: { fontSize: 17, fontWeight: '600', color: colors.ink, marginTop: 26 },
  sub: { fontSize: 15, color: colors.muted, marginTop: 6 },
  help: { fontSize: 13, color: colors.muted, marginTop: 6 },
  input: {
    height: 50,
    borderWidth: 1,
    borderColor: '#D6D6D4',
    borderRadius: 12,
    paddingHorizontal: 14,
    fontSize: 16,
    color: colors.ink,
    marginTop: 12,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 },
  chip: { paddingHorizontal: 14, minHeight: 38, borderRadius: 19, borderWidth: 1, borderColor: '#CFCFCD', justifyContent: 'center', maxWidth: '100%' },
  chipOn: { backgroundColor: colors.ink, borderColor: colors.ink },
  chipText: { fontSize: 14, fontWeight: '500', color: colors.ink },
  primary: {
    height: 58,
    borderRadius: 16,
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 10,
  },
  primaryText: { color: '#fff', fontSize: 18, fontWeight: '600' },
  ghost: { height: 48, alignItems: 'center', justifyContent: 'center' },
  ghostText: { fontSize: 16, fontWeight: '500', color: colors.ink },
  stage: { flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 300 },
  // A fixed-size scene, centred in the free space: the note at the top, the jar at the bottom.
  scene: { width: 300, height: 360, alignItems: 'center' },
  strip: {
    backgroundColor: colors.soft,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 4,
    paddingVertical: 14,
    paddingHorizontal: 18,
    maxWidth: 300,
  },
  stripText: { fontSize: 16, color: colors.ink, fontWeight: '500' },
  unlock: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.soft, borderRadius: 14, padding: 14, marginBottom: 18 },
  unlockTitle: { fontSize: 16, fontWeight: '600', color: colors.ink },
  unlockText: { fontSize: 13, color: colors.muted, marginTop: 2 },
  papers: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 },
  paper: { width: 64, paddingVertical: 8, borderRadius: 12, borderWidth: 1, borderColor: colors.line, alignItems: 'center' },
  paperOn: { borderColor: colors.ink, borderWidth: 2 },
  paperName: { fontSize: 12, color: colors.ink, marginTop: 4 },
  taskLabel: { fontSize: 15, fontWeight: '600', color: colors.ink },
  padWrap: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  outline: { height: 56, borderRadius: 16, borderWidth: 1.5, borderColor: '#CFCFCD', alignItems: 'center', justifyContent: 'center' },
  outlineText: { fontSize: 16, fontWeight: '500', color: colors.ink },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14, borderWidth: 1, borderColor: colors.line, borderRadius: 12, marginBottom: 10 },
  checkText: { fontSize: 15, fontWeight: '500', color: colors.ink, flex: 1 },
  checkDone: { color: colors.muted, textDecorationLine: 'line-through' },
  nextCard: { backgroundColor: colors.soft, borderRadius: 12, padding: 14, marginBottom: 14 },
  nextLabel: { fontSize: 12, color: colors.muted, fontWeight: '500' },
  nextText: { fontSize: 15, fontWeight: '500', color: colors.ink, marginTop: 3 },
});
