import { useState } from 'react';
import { View, Text, Pressable, ScrollView, Switch, TextInput, Modal, StyleSheet } from 'react-native';
import * as Haptics from 'expo-haptics';
import Star from '../components/Star';
import { colors } from '../theme';
import { FRIEND_PAPER, SEND_COOLDOWN_HOURS } from '../papers';

// Sample friends for the prototype. A real version would sync presence from a server.
export const FRIENDS = [
  { name: 'Hana', studying: true, folded: 'Folded a star 20 min ago' },
  { name: 'Min', studying: true, folded: null },
  { name: 'Jisoo', studying: false, folded: 'Folded a star today' },
  { name: 'Theo', studying: false, folded: null },
];

const NOTES = ["You've got this!", 'Proud of you', 'Keep going', 'One task at a time'];
const MAX_NOTE = 60;
const HOUR = 60 * 60 * 1000;

function hoursLeft(sentAt, now = Date.now()) {
  if (!sentAt) return 0;
  return Math.max(0, Math.ceil((sentAt + SEND_COOLDOWN_HOURS * HOUR - now) / HOUR));
}

// Study together, never compare: no hours, star counts or rankings.
export default function FriendsPage({ showMe, sent, update, onJoin }) {
  const [to, setTo] = useState(null); // friend being written to
  const [note, setNote] = useState('');
  const [justSent, setJustSent] = useState(null);

  const send = () => {
    const text = note.trim() || NOTES[0];
    update((s) => ({ ...s, sent: { ...(s.sent || {}), [to]: Date.now() } }));
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    setJustSent({ name: to, note: text });
    setTo(null);
    setNote('');
  };

  const row = (f) => {
    const wait = hoursLeft(sent?.[f.name]);
    return (
      <View key={f.name} style={styles.row}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{f.name[0]}</Text>
          {f.studying ? <View style={styles.live} /> : null}
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.name}>{f.name}</Text>
          <Text style={styles.status}>{f.studying ? 'Studying now' : f.folded || 'Not studying'}</Text>
        </View>
        {wait ? (
          <View style={styles.sentPill} accessibilityLabel={`Star sent to ${f.name}. You can send another in ${wait} hours.`}>
            <Star size={14} paper={FRIEND_PAPER} />
            <Text style={styles.sentText}>Sent · {wait} h</Text>
          </View>
        ) : (
          <Pressable accessibilityRole="button" accessibilityLabel={`Send ${f.name} a star`} onPress={() => setTo(f.name)} style={styles.send}>
            <Star size={14} paper={FRIEND_PAPER} />
            <Text style={styles.sendText}>Send</Text>
          </Pressable>
        )}
        {f.studying ? (
          <Pressable accessibilityRole="button" accessibilityLabel={`Join ${f.name}`} onPress={() => onJoin(f.name)} style={styles.join}>
            <Text style={styles.joinText}>Join</Text>
          </Pressable>
        ) : null}
      </View>
    );
  };

  return (
    <ScrollView contentContainerStyle={styles.wrap} keyboardShouldPersistTaps="handled">
      <Text style={styles.h1}>Study together</Text>
      <Text style={styles.sub}>Join a friend who's studying, or send a star with a note. No hours, counts or rankings.</Text>

      {justSent ? (
        <View style={styles.toast}>
          <Star size={26} paper={FRIEND_PAPER} />
          <View style={{ flex: 1 }}>
            <Text style={styles.toastTitle}>Star sent to {justSent.name}</Text>
            <Text style={styles.toastText} numberOfLines={2}>"{justSent.note}"</Text>
          </View>
        </View>
      ) : null}

      <Text style={styles.h2}>Studying now</Text>
      {FRIENDS.filter((f) => f.studying).map(row)}

      <Text style={styles.h2}>Earlier</Text>
      {FRIENDS.filter((f) => !f.studying).map(row)}

      <Text style={styles.rule}>You can send each friend one star every {SEND_COOLDOWN_HOURS} hours.</Text>

      <View style={styles.share}>
        <View style={{ flex: 1 }}>
          <Text style={styles.shareTitle}>Show friends when I'm studying</Text>
          <Text style={styles.status}>
            {showMe ? 'They see "studying now", never your notes or time.' : 'Nobody sees when you study.'}
          </Text>
        </View>
        <Switch
          value={showMe}
          onValueChange={(v) => update((s) => ({ ...s, showMe: v }))}
          trackColor={{ true: colors.ink, false: '#BDBDBD' }}
          thumbColor="#fff"
          activeThumbColor="#fff"
        />
      </View>
      <Text style={styles.note}>Prototype: friends are sample data.</Text>

      <Modal visible={!!to} transparent animationType="slide" onRequestClose={() => setTo(null)}>
        <View style={styles.scrim}>
          <View style={styles.sheet}>
            <View style={{ alignItems: 'center' }}>
              <Star size={56} paper={FRIEND_PAPER} />
            </View>
            <Text style={styles.sheetTitle}>Send {to} a star</Text>
            <Text style={styles.sub}>Add a short note. It folds inside the star.</Text>
            <View style={styles.chips}>
              {NOTES.map((n) => (
                <Pressable key={n} accessibilityRole="button" onPress={() => setNote(n)} style={[styles.chip, note === n && styles.chipOn]}>
                  <Text style={[styles.chipText, note === n && { color: '#fff' }]}>{n}</Text>
                </Pressable>
              ))}
            </View>
            <TextInput
              value={note}
              onChangeText={(t) => setNote(t.slice(0, MAX_NOTE))}
              placeholder="Or write your own"
              placeholderTextColor="#8A8A8A"
              style={styles.input}
              accessibilityLabel="Note to send"
            />
            <Text style={styles.count}>
              {note.length}/{MAX_NOTE}
            </Text>
            <Pressable accessibilityRole="button" onPress={send} style={styles.primary}>
              <Text style={styles.primaryText}>Send star</Text>
            </Pressable>
            <Pressable accessibilityRole="button" onPress={() => { setTo(null); setNote(''); }} style={styles.ghost}>
              <Text style={styles.ghostText}>Cancel</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: 24, paddingTop: 16, paddingBottom: 40 },
  h1: { fontSize: 34, fontWeight: '700', letterSpacing: -0.8, color: colors.ink },
  sub: { fontSize: 15, color: colors.muted, marginTop: 4, lineHeight: 21 },
  h2: { fontSize: 18, fontWeight: '600', marginTop: 24, marginBottom: 4, color: colors.ink },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 12, borderBottomWidth: 1, borderColor: colors.line },
  avatar: { width: 42, height: 42, borderRadius: 21, backgroundColor: colors.soft, alignItems: 'center', justifyContent: 'center', marginRight: 4 },
  avatarText: { fontSize: 16, fontWeight: '600', color: colors.ink },
  live: { position: 'absolute', right: 0, bottom: 0, width: 12, height: 12, borderRadius: 6, backgroundColor: colors.ink, borderWidth: 2, borderColor: '#fff' },
  name: { fontSize: 16, fontWeight: '600', color: colors.ink },
  status: { fontSize: 13, color: colors.muted, marginTop: 2 },
  send: { flexDirection: 'row', alignItems: 'center', gap: 5, height: 40, paddingHorizontal: 12, borderRadius: 20, borderWidth: 1, borderColor: '#CFCFCD' },
  sendText: { fontSize: 14, fontWeight: '600', color: colors.ink },
  sentPill: { flexDirection: 'row', alignItems: 'center', gap: 5, height: 40, paddingHorizontal: 10 },
  sentText: { fontSize: 13, color: colors.muted },
  join: { height: 40, paddingHorizontal: 16, borderRadius: 20, backgroundColor: colors.ink, justifyContent: 'center' },
  joinText: { color: '#fff', fontSize: 14, fontWeight: '600' },
  toast: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.soft, borderRadius: 14, padding: 14, marginTop: 16 },
  toastTitle: { fontSize: 15, fontWeight: '600', color: colors.ink },
  toastText: { fontSize: 14, color: colors.muted, marginTop: 2 },
  rule: { fontSize: 13, color: colors.muted, marginTop: 12 },
  share: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 18, paddingTop: 14, borderTopWidth: 1, borderColor: colors.line },
  shareTitle: { fontSize: 15, fontWeight: '500', color: colors.ink },
  note: { fontSize: 12, color: colors.muted, marginTop: 18 },
  scrim: { flex: 1, backgroundColor: 'rgba(0,0,0,0.35)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: '#fff', borderTopLeftRadius: 22, borderTopRightRadius: 22, padding: 24, paddingBottom: 32 },
  sheetTitle: { fontSize: 24, fontWeight: '700', color: colors.ink, marginTop: 12, textAlign: 'center' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 16 },
  chip: { paddingHorizontal: 14, height: 38, borderRadius: 19, borderWidth: 1, borderColor: '#CFCFCD', justifyContent: 'center' },
  chipOn: { backgroundColor: colors.ink, borderColor: colors.ink },
  chipText: { fontSize: 14, fontWeight: '500', color: colors.ink },
  input: { height: 50, borderWidth: 1, borderColor: '#D6D6D4', borderRadius: 12, paddingHorizontal: 14, fontSize: 16, color: colors.ink, marginTop: 12 },
  count: { fontSize: 12, color: colors.muted, textAlign: 'right', marginTop: 4 },
  primary: { height: 56, borderRadius: 16, backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center', marginTop: 10 },
  primaryText: { color: '#fff', fontSize: 17, fontWeight: '600' },
  ghost: { height: 46, alignItems: 'center', justifyContent: 'center' },
  ghostText: { fontSize: 16, fontWeight: '500', color: colors.ink },
});
