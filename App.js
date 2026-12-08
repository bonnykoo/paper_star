import { useEffect, useRef, useState } from 'react';
import { View, ScrollView, Pressable, StyleSheet, ActivityIndicator } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import Star from './src/components/Star';
import StartPage from './src/screens/StartPage';
import PlanPage from './src/screens/PlanPage';
import JarsPage from './src/screens/JarsPage';
import FriendsPage, { FRIENDS } from './src/screens/FriendsPage';
import FocusScreen, { elapsedMinutes } from './src/screens/FocusScreen';
import FoldScreen from './src/screens/FoldScreen';
import { colors } from './src/theme';
import { loadState, saveState, freshState, newId, subjectName, jarItems } from './src/data';

const PAGES = ['Next steps', 'Start', 'Jars', 'Study together'];
const START_PAGE = 1;

export default function App() {
  const [state, setState] = useState(null);
  const [mode, setMode] = useState('home'); // home | focus | fold
  const [last, setLast] = useState(null); // the session being folded
  const [page, setPage] = useState(START_PAGE);
  const [width, setWidth] = useState(0);
  const [height, setHeight] = useState(0);
  const pager = useRef(null);

  // Load saved data. A session that was running when the app closed resumes.
  useEffect(() => {
    loadState().then((s) => {
      setState({ showMe: true, ...s });
      if (s.active) setMode('focus');
    });
  }, []);

  const update = (fn) =>
    setState((prev) => {
      const next = fn(prev);
      saveState(next);
      return next;
    });

  const goToPage = (i) => {
    setPage(i);
    pager.current?.scrollTo({ x: i * width, animated: true });
  };

  if (!state) {
    return (
      <View style={[styles.fill, { alignItems: 'center', justifyContent: 'center' }]}>
        <ActivityIndicator color={colors.ink} />
      </View>
    );
  }

  const step = state.steps[0] || null;

  const start = (withFriend = null) => {
    const subjectId = step?.subjectId || state.subjects[0]?.id || null;
    update((s) => ({
      ...s,
      active: {
        startedAt: Date.now(),
        subjectId,
        subjectName: subjectName(s, subjectId),
        stepId: step?.id || null,
        stepText: step?.text || null,
        withFriend,
        keepGoing: false,
        demoSpeed: s.demoSpeed,
      },
    }));
    setMode('focus');
  };

  // The session is saved here, before the note (automatic tracking).
  const endSession = (minutesRaw) => {
    const a = state.active;
    if (!a) return;
    const minutes = Math.round((minutesRaw ?? elapsedMinutes(a)) * 10) / 10;
    const session = {
      id: newId(),
      subjectId: a.subjectId,
      startedAt: a.startedAt,
      minutes,
      note: a.stepText || 'Studied',
    };
    update((s) => ({ ...s, active: null, sessions: [...s.sessions, session] }));
    setLast({ ...session, stepId: a.stepId, stepText: a.stepText });
    setMode('fold');
  };

  const fold = ({ note, nextStep, subjectId, keepStep, paperId }) => {
    update((s) => {
      let steps = s.steps;
      if (last.stepId && !keepStep) steps = steps.filter((x) => x.id !== last.stepId);
      if (nextStep) steps = [{ id: newId(), subjectId, text: nextStep }, ...steps];
      return {
        ...s,
        steps,
        paper: paperId,
        sessions: s.sessions.map((x) => (x.id === last.id ? { ...x, note, subjectId, paperId } : x)),
      };
    });
    setLast((l) => ({ ...l, subjectId, note, paperId }));
  };

  const goHome = () => {
    setMode('home');
    setPage(START_PAGE);
  };

  const dark = mode === 'focus';
  const friendStudying = FRIENDS.find((f) => f.studying)?.name;

  return (
    <SafeAreaProvider>
      <SafeAreaView style={[styles.fill, { backgroundColor: dark ? colors.night : colors.paper }]}>
        <StatusBar style={dark ? 'light' : 'dark'} />

        {mode === 'focus' && state.active ? (
          <FocusScreen
            active={state.active}
            onKeepGoing={() => update((s) => ({ ...s, active: { ...s.active, keepGoing: true } }))}
            onEnd={endSession}
          />
        ) : null}

        {mode === 'fold' && last ? (
          <FoldScreen
            key={last.id}
            session={last}
            subjects={state.subjects}
            jarItems={jarItems(state, last.subjectId)}
            totalStars={state.sessions.length}
            lastPaper={state.paper}
            upNext={state.steps[0]?.text}
            onFold={fold}
            onAgain={() => start()}
            onDone={goHome}
          />
        ) : null}

        {mode === 'home' ? (
          <View style={styles.fill} onLayout={(e) => {
            setWidth(e.nativeEvent.layout.width);
            setHeight(e.nativeEvent.layout.height - 52);
          }}>
            {width > 0 ? (
              <ScrollView
                ref={pager}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                contentOffset={{ x: START_PAGE * width, y: 0 }}
                onLayout={() => pager.current?.scrollTo({ x: page * width, animated: false })}
                onMomentumScrollEnd={(e) => setPage(Math.round(e.nativeEvent.contentOffset.x / width))}
                style={styles.fill}
                contentContainerStyle={{ flexGrow: 1 }}
              >
                <View style={{ width, height }}>
                  <PlanPage
                    state={state}
                    update={update}
                    onReset={() => {
                      update(() => ({ showMe: true, ...freshState() }));
                      goToPage(START_PAGE);
                    }}
                  />
                </View>
                <View style={{ width, height }}>
                  <StartPage
                    step={step}
                    subject={step ? subjectName(state, step.subjectId) : null}
                    friendStudying={friendStudying}
                    onStart={() => start()}
                  />
                </View>
                <View style={{ width, height }}>
                  <JarsPage state={state} update={update} />
                </View>
                <View style={{ width, height }}>
                  <FriendsPage showMe={state.showMe} update={update} onJoin={(name) => start(name)} />
                </View>
              </ScrollView>
            ) : null}

            <View style={styles.dots}>
              {PAGES.map((name, i) => (
                <Pressable
                  key={name}
                  accessibilityRole="button"
                  accessibilityLabel={name}
                  accessibilityState={{ selected: i === page }}
                  onPress={() => goToPage(i)}
                  style={styles.dot}
                >
                  {i === page ? <Star size={16} /> : <View style={styles.dotInner} />}
                </Pressable>
              ))}
            </View>
          </View>
        ) : null}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: colors.paper },
  dots: { flexDirection: 'row', justifyContent: 'center', paddingVertical: 4 },
  dot: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  dotInner: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#BDBDBD' },
});
