import { View, Text, Pressable, ScrollView, Switch, StyleSheet } from 'react-native';
import Star from '../components/Star';
import { colors } from '../theme';

// Sample friends for the prototype. A real version would sync presence from a server.
export const FRIENDS = [
  { name: 'Hana', studying: true, folded: 'Folded a star 20 min ago' },
  { name: 'Min', studying: true, folded: null },
  { name: 'Jisoo', studying: false, folded: 'Folded a star today' },
  { name: 'Theo', studying: false, folded: null },
];

// Study together, never compare: no hours, star counts or rankings (Issue 4, option A).
export default function FriendsPage({ showMe, update, onJoin }) {
  const now = FRIENDS.filter((f) => f.studying);
  const later = FRIENDS.filter((f) => !f.studying);
  return (
    <ScrollView contentContainerStyle={styles.wrap}>
      <Text style={styles.h1}>Study together</Text>
      <Text style={styles.sub}>Join a friend who's studying. No hours, counts or rankings.</Text>

      <Text style={styles.h2}>Studying now</Text>
      {now.map((f) => (
        <View key={f.name} style={styles.row}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{f.name[0]}</Text>
            <View style={styles.live} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.name}>{f.name}</Text>
            <Text style={styles.status}>Studying now</Text>
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel={`Join ${f.name}`} onPress={() => onJoin(f.name)} style={styles.join}>
            <Text style={styles.joinText}>Join</Text>
          </Pressable>
        </View>
      ))}

      <Text style={styles.h2}>Earlier</Text>
      {later.map((f) => (
        <View key={f.name} style={styles.row}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{f.name[0]}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.name}>{f.name}</Text>
            <Text style={styles.status}>{f.folded || 'Not studying'}</Text>
          </View>
          {f.folded ? <Star size={18} /> : null}
        </View>
      ))}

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
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: 24, paddingTop: 16, paddingBottom: 40 },
  h1: { fontSize: 34, fontWeight: '700', letterSpacing: -0.8, color: colors.ink },
  sub: { fontSize: 15, color: colors.muted, marginTop: 4, lineHeight: 21 },
  h2: { fontSize: 18, fontWeight: '600', marginTop: 26, marginBottom: 4, color: colors.ink },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderBottomWidth: 1, borderColor: colors.line },
  avatar: { width: 42, height: 42, borderRadius: 21, backgroundColor: colors.soft, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 16, fontWeight: '600', color: colors.ink },
  live: { position: 'absolute', right: 0, bottom: 0, width: 12, height: 12, borderRadius: 6, backgroundColor: colors.ink, borderWidth: 2, borderColor: '#fff' },
  name: { fontSize: 16, fontWeight: '600', color: colors.ink },
  status: { fontSize: 13, color: colors.muted, marginTop: 2 },
  join: { height: 40, paddingHorizontal: 18, borderRadius: 20, backgroundColor: colors.ink, justifyContent: 'center' },
  joinText: { color: '#fff', fontSize: 14, fontWeight: '600' },
  share: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 22, paddingTop: 14, borderTopWidth: 1, borderColor: colors.line },
  shareTitle: { fontSize: 15, fontWeight: '500', color: colors.ink },
  note: { fontSize: 12, color: colors.muted, marginTop: 18 },
});
