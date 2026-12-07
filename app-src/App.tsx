import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts, Cinzel_700Bold, Cinzel_900Black } from '@expo-google-fonts/cinzel';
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
import { View } from 'react-native';
import { AppBackground } from './src/components/wow';
import { initCrashReporting } from './src/lib/crash';

initCrashReporting();
SplashScreen.preventAutoHideAsync().catch(() => {});
try { SplashScreen.setOptions({ fade: true, duration: 400 }); } catch {}

// Дълбочина на екрана → посока на прехода (напред = отдясно, назад = отляво)
const DEPTH: Record<string, number> = { home: 0, intro: 0, about: 1, tiers: 1, character: 1, spec: 2 };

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
  const [fontsLoaded, fontError] = useFonts({ Cinzel_700Bold, Cinzel_900Black });
  const ready = prefsReady && (fontsLoaded || !!fontError);
  React.useEffect(() => { if (ready) SplashScreen.hideAsync().catch(() => {}); }, [ready]);
  const prevDepth = React.useRef(0);
  const depth = DEPTH[route.name] ?? 1;
  const dir = depth > prevDepth.current ? 1 : depth < prevDepth.current ? -1 : 0;
  React.useEffect(() => { prevDepth.current = depth; }, [depth]);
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
      <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <AppBackground />
      <SafeAreaView style={{ flex: 1 }} edges={['top', 'left', 'right']}>
        <StatusBar style="light" />
        {!ready ? null : showIntro ? (
          <OnboardingScreen onDone={() => setRoute({ name: 'home' })} />
        ) : (
          <>
            <OfflineBanner />
            <ErrorBoundary key={key} onReset={() => setRoute({ name: 'home' })}>
            <FadeIn key={key} dy={dir === 0 ? 12 : 0} dx={dir * 36} duration={280} style={{ flex: 1 }}>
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
      </View>
    </SafeAreaProvider>
  );
}
