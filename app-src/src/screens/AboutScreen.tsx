import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import React, { useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { PressableScale, success, tap } from '../components/anim';
import { Card } from '../components/ui';
import { CDN_BASE } from '../config';
import { setPrefs, usePrefs } from '../lib/prefs';
import { t } from '../strings';
import { colors, font, radius, space, display } from '../theme';

const SOURCES = [
  { name: 'Raider.IO', what: 'Mythic+ score thresholds and character lookup', url: 'https://raider.io' },
  { name: 'Blizzard Entertainment', what: 'Talents, gear, leaderboards and game icons (Battle.net API)', url: 'https://develop.battle.net' },
  { name: 'Warcraft Logs', what: 'Rotations, consumables and talents by dungeon', url: 'https://www.warcraftlogs.com' },
];
export const PRIVACY_URL = CDN_BASE.replace(/\/v1$/, '') + '/privacy.html';

export default function AboutScreen({ onBack, onReplayIntro }: { onBack: () => void; onReplayIntro: () => void }) {
  const [prefs] = usePrefs();
  const [cleared, setCleared] = useState(false);
  const [showPrivacy, setShowPrivacy] = useState(false);
  const version = Constants.expoConfig?.version ?? '1.0.0';

  const clearCache = async () => {
    try {
      const keys = (await AsyncStorage.getAllKeys()).filter((k) => k.startsWith('cdn:'));
      await AsyncStorage.multiRemove(keys);
    } catch {}
    success(); setCleared(true);
  };

  return (
    <ScrollView style={s.screen} contentContainerStyle={{ padding: space(4), paddingBottom: space(12) }}>
      <Pressable onPress={onBack} hitSlop={12}><Text style={s.back}>‹ {t.back}</Text></Pressable>
      <Text style={s.kicker}>{t.appName}</Text>
      <Text style={s.title}>Settings & About</Text>

      <Card title="Settings">
        <Row label="Haptic feedback" sub="Light vibration when you tap">
          <Switch value={prefs.haptics} onValueChange={(v) => { setPrefs({ haptics: v }); if (v) tap(); }} trackColor={{ true: colors.gold, false: colors.surface2 }} />
        </Row>
        <Row label="Region" sub="Meta data comes from US top players. EU is coming soon.">
          <Text style={s.value}>US</Text>
        </Row>
        <PressableScale onPress={clearCache} style={s.btn}>
          <Text style={s.btnText}>{cleared ? '✓ Cache cleared — data reloads on next open' : 'Clear cached data'}</Text>
        </PressableScale>
        <PressableScale onPress={onReplayIntro} style={[s.btn, { marginTop: space(2) }]}>
          <Text style={s.btnText}>Show the intro again</Text>
        </PressableScale>
      </Card>

      <Card title="Where the data comes from" hint="Updated automatically every night">
        {SOURCES.map((x) => (
          <Pressable key={x.name} onPress={() => Linking.openURL(x.url)} style={s.source}>
            <View style={{ flex: 1 }}>
              <Text style={s.sourceName}>{x.name}</Text>
              <Text style={s.sourceWhat}>{x.what}</Text>
            </View>
            <Text style={s.link}>›</Text>
          </Pressable>
        ))}
        <Text style={s.note}>
          Meta builds are calculated from the top 5% of players by Mythic+ score in each spec and the top players on each PvP ladder.
        </Text>
      </Card>

      <Card title="Privacy">
        <Text style={s.p}>
          {t.appName} has no accounts and no tracking. Saved characters, favorites and settings stay on your phone.
          When you check a character, its name and realm are sent to Raider.IO to look it up. If the app crashes, an anonymous error report helps us fix it.
        </Text>
        <Pressable onPress={() => setShowPrivacy(!showPrivacy)}><Text style={s.more}>{showPrivacy ? 'Hide privacy policy' : 'Read the full privacy policy'}</Text></Pressable>
        {showPrivacy ? <Text style={[s.p, { marginTop: space(3) }]}>{PRIVACY_TEXT}</Text> : null}
        <Pressable onPress={() => Linking.openURL(PRIVACY_URL)}><Text style={s.more}>Open in browser</Text></Pressable>
      </Card>

      <Card title="Legal">
        <Text style={s.p}>
          {t.appName} is a fan-made app and is not affiliated with or endorsed by Blizzard Entertainment, Raider.IO or Warcraft Logs.
          World of Warcraft and Blizzard Entertainment are trademarks or registered trademarks of Blizzard Entertainment, Inc.
          Game icons © Blizzard Entertainment.
        </Text>
      </Card>

      <Text style={s.version}>{t.appName} · version {version}</Text>
    </ScrollView>
  );
}

function Row({ label, sub, children }: { label: string; sub?: string; children: React.ReactNode }) {
  return (
    <View style={s.row}>
      <View style={{ flex: 1, paddingRight: space(3) }}>
        <Text style={s.rowLabel}>{label}</Text>
        {sub ? <Text style={s.rowSub}>{sub}</Text> : null}
      </View>
      {children}
    </View>
  );
}

export const PRIVACY_TEXT = `Last updated: December 2026

What we collect: no personal data. ${'Project Azeroth'} does not have user accounts, does not use analytics or advertising trackers, and does not sell or share personal data.

Data stored on your device: characters you save, your favorite specs and your settings are stored only on your phone. Deleting the app deletes them.

Character lookup: when you use "Check my character", the character name, realm and region you enter are sent to Raider.IO (raider.io) to retrieve public game data. Raider.IO's own privacy policy applies to that request.

Build data: meta builds, talents, gear and rotations are downloaded from our data server (GitHub Pages). These requests contain no personal information. Game icons are loaded from Blizzard's servers.

Talent import strings you paste are processed on your phone and are not sent anywhere.

Crash reports: if the app crashes, an anonymous technical report (error details, app version, device model and OS version) is sent to Sentry (sentry.io) so we can fix the bug. It contains no names, accounts, characters or IP-based location.

Children: the app is not directed to children under 13.

Contact: questions about this policy can be sent through the app's store listing.`;

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  back: { color: colors.muted, fontSize: font.body, marginBottom: space(4) },
  kicker: { color: colors.gold, fontSize: font.tiny, letterSpacing: 2, textTransform: 'uppercase', fontWeight: '800' },
  title: { color: colors.text, fontSize: 28, fontFamily: display.black, marginTop: space(1), marginBottom: space(5), letterSpacing: 0.3 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: space(3), borderBottomWidth: 1, borderBottomColor: colors.borderSoft },
  rowLabel: { color: colors.text, fontSize: font.body, fontWeight: '600' },
  rowSub: { color: colors.muted, fontSize: font.tiny, marginTop: 2 },
  value: { color: colors.gold, fontWeight: '800' },
  btn: { marginTop: space(4), borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, paddingVertical: space(3), alignItems: 'center', backgroundColor: colors.surface2 },
  btnText: { color: colors.text, fontWeight: '700', fontSize: font.small },
  source: { flexDirection: 'row', alignItems: 'center', paddingVertical: space(3), borderBottomWidth: 1, borderBottomColor: colors.borderSoft },
  sourceName: { color: colors.text, fontSize: font.body, fontWeight: '700' },
  sourceWhat: { color: colors.muted, fontSize: font.tiny, marginTop: 2 },
  link: { color: colors.gold, fontSize: 22 },
  note: { color: colors.faint, fontSize: font.tiny, marginTop: space(3), lineHeight: 16 },
  p: { color: colors.muted, fontSize: font.small, lineHeight: 19 },
  more: { color: colors.gold, fontSize: font.small, fontWeight: '700', marginTop: space(3) },
  version: { color: colors.faint, fontSize: font.tiny, textAlign: 'center', marginTop: space(4) },
});
