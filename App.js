import { useEffect, useRef, useState } from 'react';
import { View, ScrollView, Pressable, StyleSheet, ActivityIndicator } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import Star from './src/components/Star';
import StartPage from './src/screens/StartPage';
import PlannerPage from './src/screens/PlannerPage';
import ShelfPage from './src/screens/ShelfPage';
import FriendsPage from './src/screens/FriendsPage';
import FocusScreen, { elapsedMinutes } from './src/screens/FocusScreen';
import DrawStarScreen from './src/screens/DrawStarScreen';
import RewardScreen from './src/screens/RewardScreen';
import { colors, MINUTES_PER_STAR } from './src/theme';
import {
  initialState,
  loadState,
  saveState,
  buildJars,
  sessionItems,
  minutesOn,
  newId,
} from './src/data';

const PAGES = ['Planner', 'Start', 'Shelf', 'Friends'];
const START_PAGE = 1;

export default function App() {
  const [state, setState] = useState(null);
  const [mode, setMode] = useState('home'); // home | focus | draw | reward
  const [lastSession, setLastSession] = useState(null);
  const [page, setPage] = useState(START_PAGE);
  const [width, setWidth] = useState(0);
  const pager = useRef(null);

  // Load saved data. If a session was running when the app closed, resume it.
  useEffect(() => {
    loadState().then((s) => {
      setState(s);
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

  const jars = buildJars(state.sessions);
  const currentJar = jars[jars.length - 1];
  const nextTask = state.tasks.find((t) => !t.done) || null;
  const todayMinutes = minutesOn(state.sessions, Date.now());

  const start = () => {
    update((s) => ({
      ...s,
      active: {
        startedAt: Date.now(),
        taskId: nextTask?.id || null,
        taskName: nextTask?.name || null,
        demoSpeed: s.demoSpeed,
      },
    }));
    setMode('focus');
  };

  // Logging happens here automatically, before any further step (Section 5.3).
  const endSession = (minutesRaw) => {
    const active = state.active;
    if (!active) return;
    const minutes = Math.round((minutesRaw ?? elapsedMinutes(active)) * 10) / 10;
    const stars = Math.floor(minutes / MINUTES_PER_STAR);
    const session = {
      id: newId(),
      taskId: active.taskId,
      taskName: active.taskName,
      startedAt: active.startedAt,
      minutes,
      stars,
    };
    update((s) => ({ ...s, active: null, sessions: [...s.sessions, session] }));
    setLastSession({ ...session, freshItems: sessionItems(stars).length });
    setMode(session.taskId ? 'draw' : 'reward');
  };

  const checkOffTask = () => {
    update((s) => ({
      ...s,
      tasks: s.tasks.map((t) => (t.id === lastSession.taskId ? { ...t, done: true } : t)),
    }));
    setMode('reward');
  };

  const reset = () => {
    update(() => initialState);
    goToPage(START_PAGE);
  };

  const dark = mode === 'focus' || mode === 'draw';

  return (
    <SafeAreaProvider>
      <SafeAreaView style={[styles.fill, { backgroundColor: dark ? colors.night : colors.paper }]}>
        <StatusBar style={dark ? 'light' : 'dark'} />

        {mode === 'focus' && state.active ? (
          <FocusScreen
            active={state.active}
            jarItems={currentJar.items}
            onEnd={(minutes) => endSession(minutes)}
          />
        ) : null}

        {mode === 'draw' && lastSession ? (
          <DrawStarScreen
            taskName={lastSession.taskName}
            onFinished={checkOffTask}
            onSkip={() => setMode('reward')}
          />
        ) : null}

        {mode === 'reward' && lastSession ? (
          <RewardScreen
            session={lastSession}
            jar={currentJar.items.length ? currentJar : jars[Math.max(0, jars.length - 2)]}
            jarNumber={currentJar.items.length ? jars.length : Math.max(1, jars.length - 1)}
            todayMinutes={todayMinutes}
            goalMinutes={state.dailyGoalMinutes}
            onAgain={start}
            onDone={() => {
              setMode('home');
              setPage(START_PAGE);
            }}
          />
        ) : null}

        {mode === 'home' ? (
          <View style={styles.fill} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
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
              >
                <View style={{ width }}>
                  <PlannerPage state={state} todayMinutes={todayMinutes} update={update} onReset={reset} />
                </View>
                <View style={{ width }}>
                  <StartPage
                    jar={currentJar}
                    jarNumber={jars.length}
                    nextTask={nextTask}
                    onStart={start}
                  />
                </View>
                <View style={{ width }}>
                  <ShelfPage sessions={state.sessions} jars={jars} />
                </View>
                <View style={{ width }}>
                  <FriendsPage shareJar={state.shareJar} update={update} />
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
