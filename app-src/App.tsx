import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import { BackHandler } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import HomeScreen from './src/screens/HomeScreen';
import SpecScreen from './src/screens/SpecScreen';
import CharacterScreen from './src/screens/CharacterScreen';
import AboutScreen from './src/screens/AboutScreen';
import TierListScreen from './src/screens/TierListScreen';
import OnboardingScreen from './src/screens/OnboardingScreen';
import OfflineBanner from './src/components/OfflineBanner';
import { colors } from './src/theme';
import { FadeIn } from './src/components/anim';
import { setPrefs, usePrefs } from './src/lib/prefs';
import ErrorBoundary from './src/components/ErrorBoundary';
import { initCrashReporting } from './src/lib/crash';

initCrashReporting();

type Who = { region: string; realm: string; name: string };
type Route =
  | { name: 'home' }
  | { name: 'about' }
  | { name: 'tiers' }
  | { name: 'intro' }
  | { name: 'character'; who?: Who }
  | { name: 'spec'; cls: string; spec: string; from?: 'character' | 'tiers' };

export default function App() {
  const [route, setRoute] = useState<Route>({ name: 'home' });
  const [prefs, prefsReady] = usePrefs();
  const lastWho = React.useRef<Who | undefined>(undefined);
  if (route.name === 'character' && route.who) lastWho.current = route.who;
  const showIntro = prefsReady && (!prefs.onboarded || route.name === 'intro');

  // Android: бутонът „назад“ връща към началото
  React.useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (route.name !== 'home') { setRoute({ name: 'home' }); return true; }
      return false;
    });
    return () => sub.remove();
  }, [route]);

  const key = route.name === 'spec' ? `spec-${route.cls}-${route.spec}` : route.name;
  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['top', 'left', 'right']}>
        <StatusBar style="light" />
        {!prefsReady ? null : showIntro ? (
          <OnboardingScreen onDone={() => setRoute({ name: 'home' })} />
        ) : (
          <>
            <OfflineBanner />
            <ErrorBoundary key={key} onReset={() => setRoute({ name: 'home' })}>
            <FadeIn key={key} dy={14} style={{ flex: 1 }}>
              {route.name === 'home' ? (
                <HomeScreen
                  onOpen={(cls, spec) => setRoute({ name: 'spec', cls, spec })}
                  onCharacter={(who) => setRoute({ name: 'character', who: who && { region: who.region, realm: who.realm, name: who.name } })}
                  onSettings={() => setRoute({ name: 'about' })}
                  onTierList={() => setRoute({ name: 'tiers' })}
                />
              ) : route.name === 'about' ? (
                <AboutScreen onBack={() => setRoute({ name: 'home' })} onReplayIntro={() => { setPrefs({ onboarded: false }); setRoute({ name: 'home' }); }} />
              ) : route.name === 'tiers' ? (
                <TierListScreen onBack={() => setRoute({ name: 'home' })} onOpen={(cls, spec) => setRoute({ name: 'spec', cls, spec, from: 'tiers' })} />
              ) : route.name === 'character' ? (
                <CharacterScreen key={route.who ? `${route.who.realm}/${route.who.name}` : 'new'} initial={route.who} onSearched={(w) => { lastWho.current = w; }}
                  onBack={() => setRoute({ name: 'home' })} onOpenSpec={(cls, spec) => setRoute({ name: 'spec', cls, spec, from: 'character' })} />
              ) : route.name === 'spec' ? (
                <SpecScreen key={`${route.cls}-${route.spec}`} cls={route.cls} spec={route.spec}
                  onBack={() => setRoute(route.from === 'character' ? { name: 'character', who: lastWho.current } : route.from === 'tiers' ? { name: 'tiers' } : { name: 'home' })} />
              ) : null}
            </FadeIn>
            </ErrorBoundary>
          </>
        )}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
