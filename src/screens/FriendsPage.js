import { useState } from 'react';
import { View, Text, Pressable, ScrollView, Switch, StyleSheet } from 'react-native';
import Jar from '../components/Jar';
import { colors } from '../theme';

// Sample friends for the prototype. A real version would sync these from a server.
const FRIENDS = [
  { name: 'Hana', status: 'Studying now', stars: 22 },
  { name: 'Jisoo', status: 'Taking a break', stars: 7 },
  { name: 'Min', status: 'Studying now', stars: 15 },
  { name: 'Theo', status: 'Away', stars: 26 },
];

// Only each friend's current jar is shown: no hours, rankings or history (Section 6.4).
export default function FriendsPage({ shareJar, update }) {
  const [sent, setSent] = useState({});
  return (
    <ScrollView contentContainerStyle={styles.wrap}>
      <Text style={styles.h1}>Friends</Text>
      <Text style={styles.sub}>Current jars only. No rankings or history.</Text>

      <View style={styles.grid}>
        {FRIENDS.map((f) => {
          const on = !!sent[f.name];
          return (
            <View key={f.name} style={styles.card}>
              <Jar items={Array.from({ length: f.stars }, () => ({ big: false }))} width={76} />
              <Text style={styles.name}>{f.name}</Text>
              <Text style={styles.status}>{f.status}</Text>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
                onPress={() => setSent((s) => ({ ...s, [f.name]: !s[f.name] }))}
                style={[styles.send, on && styles.sendOn]}
              >
                <Text style={[styles.sendText, on && { color: '#fff' }]}>{on ? 'Star sent' : 'Send a star'}</Text>
              </Pressable>
            </View>
          );
        })}
      </View>

      <View style={styles.share}>
        <View style={{ flex: 1 }}>
          <Text style={styles.shareTitle}>Share my current jar</Text>
          <Text style={styles.status}>
            {shareJar ? 'Friends see your jar, never your hours.' : 'Your jar is private.'}
          </Text>
        </View>
        <Switch
          value={shareJar}
          onValueChange={(v) => update((s) => ({ ...s, shareJar: v }))}
          trackColor={{ true: colors.ink, false: '#BDBDBD' }}
          thumbColor="#fff"
        />
      </View>
      <Text style={styles.note}>Prototype: friends are sample data.</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: 24, paddingTop: 16, paddingBottom: 40 },
  h1: { fontSize: 34, fontWeight: '700', letterSpacing: -0.8, color: colors.ink },
  sub: { fontSize: 15, color: colors.muted, marginTop: 4 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 22 },
  card: {
    width: '47%',
    flexGrow: 1,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 16,
    padding: 14,
    alignItems: 'center',
  },
  name: { fontSize: 15, fontWeight: '600', marginTop: 10, color: colors.ink },
  status: { fontSize: 13, color: colors.muted, marginTop: 2 },
  send: {
    alignSelf: 'stretch',
    height: 44,
    marginTop: 10,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: '#CFCFCD',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendOn: { backgroundColor: colors.ink, borderColor: colors.ink },
  sendText: { fontSize: 14, fontWeight: '500', color: colors.ink },
  share: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 18,
    paddingTop: 14,
    borderTopWidth: 1,
    borderColor: colors.line,
  },
  shareTitle: { fontSize: 15, fontWeight: '500', color: colors.ink },
  note: { fontSize: 12, color: colors.muted, marginTop: 18 },
});
