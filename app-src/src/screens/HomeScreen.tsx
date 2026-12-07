import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import Emblem from '../components/Emblem';
import { usePrefs } from '../lib/prefs';
import { AnimatedBar, Breathe, FadeIn, PopIn, PressableScale, Shimmer, tap } from '../components/anim';
import { CLASSES } from '../classes';
import Icon from '../components/Icon';
import { ErrorBox, Loading } from '../components/ui';
import { IndexData, useCdn, useDungeonImages } from '../data';
import { Backdrop, Corners, GoldDivider, SectionTitle } from '../components/wow';
import { charKey, MyChar, useMyChars } from '../lib/myChars';
import { Image } from 'expo-image';
import { classBySlug } from '../classes';
import { t } from '../strings';
import { alpha, colors, display, font, radius, space } from '../theme';

type Role = 'all' | 'tank' | 'healer' | 'dps';

// Бавно пулсиращо сияние зад заглавието
function Glow() {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(v, { toValue: 1, duration: 3200, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(v, { toValue: 0, duration: 3200, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ]));
    loop.start(); return () => loop.stop();
  }, []);
  const op = v.interpolate({ inputRange: [0, 1], outputRange: [0.35, 0.7] });
  const sc = v.interpolate({ inputRange: [0, 1], outputRange: [1, 1.15] });
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Animated.View style={[s.glow, { backgroundColor: alpha(colors.gold, 0.18), top: -60, right: -70, opacity: op, transform: [{ scale: sc }] }]} />
      <Animated.View style={[s.glow, { backgroundColor: alpha('#3FC7EB', 0.12), top: 40, left: -110, width: 240, height: 240, opacity: op }]} />
    </View>
  );
}
const hoursSince = (iso: string) => Math.floor((Date.now() - new Date(iso).getTime()) / 36e5);

export default function HomeScreen({ onOpen, onCharacter, onSettings, onTierList }: { onOpen: (cls: string, spec: string) => void; onCharacter: (who?: MyChar) => void; onSettings: () => void; onTierList: () => void }) {
  const { data, error, loading, reload } = useCdn<IndexData>('index.json');
  const [role, setRole] = useState<Role>('all');
  const byId = useMemo(() => new Map((data?.specs || []).map((s) => [s.id, s])), [data]);
  const mine = useMyChars();
  const dungeonImgs = useDungeonImages();
  const [prefs] = usePrefs();
  const [q, setQ] = useState('');
  // Търсене: по спек, клас или hero tree
  const results = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (needle.length < 2) return [];
    const out: { cls: (typeof CLASSES)[number]; sp: (typeof CLASSES)[number]['specs'][number]; hit?: string }[] = [];
    for (const c of CLASSES) for (const sp of c.specs) {
      const d = byId.get(`${c.slug}-${sp.slug}`);
      const heroes = Object.values(d?.modes || {}).flatMap((m) => m.heroTrees.map((h) => h.name));
      const hero = heroes.find((h) => h.toLowerCase().includes(needle));
      if (`${sp.name} ${c.name}`.toLowerCase().includes(needle) || hero) out.push({ cls: c, sp, hit: hero });
    }
    return out.slice(0, 12);
  }, [q, byId]);
  const scrollY = useRef(new Animated.Value(0)).current;
  const onScroll = useMemo(() => Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: true }), []);
  const heroShift = scrollY.interpolate({ inputRange: [-200, 0, 300], outputRange: [-60, 0, 120], extrapolate: 'clamp' });
  const heroFade = scrollY.interpolate({ inputRange: [0, 260], outputRange: [1, 0.25], extrapolate: 'clamp' });
  const favs = prefs.favorites.map((id) => { const c = CLASSES.find((x) => id.startsWith(x.slug + '-')); const sp = c?.specs.find((x) => id === `${c.slug}-${x.slug}`); return c && sp ? { c, sp } : null; }).filter(Boolean) as { c: (typeof CLASSES)[number]; sp: (typeof CLASSES)[number]['specs'][number] }[];

  return (
    <Animated.ScrollView style={s.screen} contentContainerStyle={{ paddingBottom: space(12) }} onScroll={onScroll} scrollEventThrottle={16}
      refreshControl={<RefreshControl refreshing={loading && !!data} onRefresh={reload} tintColor={colors.muted} />}>
      <View style={s.hero}>
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { transform: [{ translateY: heroShift }] }]}>
          <Backdrop images={dungeonImgs} height={520} opacity={0.85} />
          <Glow />
        </Animated.View>
        <Animated.View style={[s.topRow, { opacity: heroFade }]}>
          <Breathe min={0.96} max={1.05}><Emblem size={46} /></Breathe>
          <View style={{ flex: 1, marginLeft: space(3) }}>
            <Text style={s.season}>{t.season}</Text>
            <Text style={s.title} numberOfLines={1} adjustsFontSizeToFit>{t.appName}</Text>
          </View>
          <PressableScale onPress={onSettings} style={s.gear}><Text style={s.gearText}>⚙</Text></PressableScale>
        </Animated.View>
        <Text style={s.tagline}>{t.appTagline}</Text>
        {data ? <Text style={s.updated}>● {t.updated} {t.ago(hoursSince(data.generatedAt))} · {data.region.toUpperCase()}</Text> : null}
        <PressableScale onPress={() => onCharacter()} style={s.charCta}>
          <LinearGradient colors={['rgba(40,30,12,0.92)', 'rgba(16,14,10,0.88)']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={s.charCtaInner}>
            <Text style={s.charCtaIcon}>⚔</Text>
            <View style={{ flex: 1 }}>
              <Text style={s.charCtaTitle}>Check my character</Text>
              <Text style={s.charCtaSub}>Compare your talents & gear with the top players</Text>
            </View>
            <Text style={s.charCtaArrow}>›</Text>
          </LinearGradient>
          <Corners size={18} />
        </PressableScale>
        <View style={s.search}>
          <Text style={s.searchIcon}>⌕</Text>
          <TextInput value={q} onChangeText={setQ} placeholder="Search a spec, class or hero tree" placeholderTextColor={colors.faint}
            style={s.searchInput} autoCorrect={false} autoCapitalize="none" clearButtonMode="while-editing" returnKeyType="search" />
          {q ? <Pressable onPress={() => setQ('')} hitSlop={10}><Text style={s.searchClear}>✕</Text></Pressable> : null}
        </View>
        <View style={s.roles}>
          {(['all', 'tank', 'healer', 'dps'] as Role[]).map((r) => (
            <Pressable key={r} onPress={() => { if (role !== r) { tap(); setRole(r); } }} style={[s.role, role === r && s.roleOn]}>
              <Text style={[s.roleText, role === r && { color: colors.bg }]}>{t.roles[r]}</Text>
            </Pressable>
          ))}
        </View>
        <GoldDivider style={{ marginTop: space(5) }} />
      </View>

      {q.trim().length >= 2 ? (
        <FadeIn key={`q-${q}`} style={{ paddingHorizontal: space(4), marginBottom: space(4) }}>
          <Text style={[s.sectionTitle, { paddingHorizontal: 0 }]}>{results.length ? `Results (${results.length})` : 'No specs found'}</Text>
          {results.map(({ cls: c, sp, hit }) => {
            const d = byId.get(`${c.slug}-${sp.slug}`);
            return (
              <PressableScale key={`${c.slug}-${sp.slug}`} disabled={!d} onPress={() => onOpen(c.slug, sp.slug)} style={[s.result, { borderColor: alpha(c.color, 0.35) }]}>
                <Icon name={d?.icon} size={36} border={c.color} fallback={sp.name} />
                <View style={{ flex: 1, marginLeft: space(3) }}>
                  <Text style={s.specName}>{sp.name} <Text style={{ color: c.color }}>{c.name}</Text></Text>
                  <Text style={s.specSub}>{hit ? `Hero tree: ${hit}` : t.roles[sp.role]}</Text>
                </View>
                <Text style={s.chev}>›</Text>
              </PressableScale>
            );
          })}
        </FadeIn>
      ) : null}

      {!q && favs.length ? (
        <FadeIn delay={80} style={{ marginBottom: space(4) }}>
          <SectionTitle title="Favorite specs" />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: space(4) }}>
            {favs.map(({ c, sp }) => {
              const d = byId.get(`${c.slug}-${sp.slug}`);
              const top = d?.modes.mplus?.heroTrees[0];
              return (
                <PressableScale key={`${c.slug}-${sp.slug}`} disabled={!d} onPress={() => onOpen(c.slug, sp.slug)} style={[s.fav, { borderColor: alpha(c.color, 0.5), shadowColor: c.color }]}>
                  <LinearGradient colors={[alpha(c.color, 0.22), 'transparent']} style={StyleSheet.absoluteFill} />
                  <Icon name={d?.icon} size={40} border={c.color} fallback={sp.name} />
                  <Text style={s.favName} numberOfLines={1}>{sp.name}</Text>
                  <Text style={[s.favClass, { color: c.color }]} numberOfLines={1}>{c.name}</Text>
                  {top ? <Text style={s.favHero} numberOfLines={1}>{top.name} · {Math.round(top.pct)}%</Text> : null}
                </PressableScale>
              );
            })}
          </ScrollView>
        </FadeIn>
      ) : null}

      {!q && mine.length ? (
        <FadeIn delay={140} style={{ marginBottom: space(4) }}>
          <SectionTitle title="My characters" />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: space(4) }}>
            {mine.map((c) => {
              const col = classBySlug(c.cls)?.color ?? colors.gold;
              const sig = byId.get(`${c.cls}-${c.spec}`)?.modes.mplus?.sig;
              const changed = !!(sig && c.metaSig && sig !== c.metaSig);
              return (
                <PressableScale key={charKey(c)} onPress={() => onCharacter(c)} style={[s.myCard, { borderColor: alpha(col, 0.45), shadowColor: col }]}>
                  {c.thumb ? (
                    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { borderRadius: radius.lg, overflow: 'hidden' }]}>
                      <Image source={{ uri: c.thumb.replace('-avatar.jpg', '-inset.jpg') }} style={StyleSheet.absoluteFill} contentFit="cover" transition={300} />
                      <LinearGradient colors={['rgba(7,9,14,0.35)', 'rgba(7,9,14,0.92)']} style={StyleSheet.absoluteFill} />
                    </View>
                  ) : null}
                  <Corners size={14} color={col} />
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    {c.thumb ? <Image source={{ uri: c.thumb }} style={s.myThumb} /> : <View style={[s.myThumb, { backgroundColor: colors.surface2 }]} />}
                    <View style={{ marginLeft: space(2), flex: 1 }}>
                      <Text style={s.myName} numberOfLines={1}>{c.name}</Text>
                      <Text style={[s.mySpec, { color: col }]} numberOfLines={1}>{c.specName}</Text>
                    </View>
                  </View>
                  <View style={s.myStats}>
                    <View><Text style={s.myVal}>{c.score ?? '—'}</Text><Text style={s.myLbl}>score</Text></View>
                    <View><Text style={[s.myVal, { color: (c.matchPct ?? 0) >= 90 ? colors.good : (c.matchPct ?? 0) >= 75 ? colors.warn : colors.text }]}>{c.matchPct != null ? `${c.matchPct}%` : '—'}</Text><Text style={s.myLbl}>talents</Text></View>
                  </View>
                  {changed ? <Text style={s.myBadge}>● New meta build</Text> : <Text style={s.myRealm} numberOfLines={1}>{c.realm} · {c.region.toUpperCase()}</Text>}
                </PressableScale>
              );
            })}
          </ScrollView>
        </FadeIn>
      ) : null}

      {!q && data ? (
        <FadeIn delay={200} style={{ marginBottom: space(4) }}>
          <SectionTitle title="This week" />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: space(4) }}>
            <PopIn delay={220}>
            <PressableScale onPress={onTierList} style={[s.shift, s.tierTile]}>
              <LinearGradient colors={[alpha(colors.gold, 0.25), alpha(colors.gold, 0.04)]} style={StyleSheet.absoluteFill} />
              <Shimmer width={150} opacity={0.14} borderRadius={radius.lg} />
              <View style={s.tierLetters}>
                {['S', 'A', 'B'].map((l, i) => <Text key={l} style={[s.tierLetter, { color: ['#FF8000', '#A335EE', '#0070DD'][i] }]}>{l}</Text>)}
              </View>
              <Text style={s.shiftTitle}>Tier list</Text>
              <Text style={s.shiftSub}>Strongest specs in M+ & Shuffle</Text>
            </PressableScale>
            </PopIn>
            {(data.shifts || []).map((sh, si) => {
              const c = CLASSES.find((x) => sh.id.startsWith(x.slug + '-'));
              const sp = c?.specs.find((x) => sh.id === `${c.slug}-${x.slug}`);
              if (!c || !sp) return null;
              const d = byId.get(sh.id);
              const up = (sh.lead?.delta ?? sh.hero?.delta ?? 0) > 0;
              return (
                <PopIn key={`${sh.id}-${sh.mode}`} delay={280 + Math.min(si, 6) * 70}>
                <PressableScale onPress={() => onOpen(c.slug, sp.slug)} style={[s.shift, { borderColor: alpha(c.color, 0.4) }]}>
                  <LinearGradient colors={[alpha(c.color, 0.14), 'transparent']} style={StyleSheet.absoluteFill} />
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Icon name={d?.icon} size={30} border={c.color} fallback={sp.name} />
                    <Text style={s.shiftMode}>{sh.mode === 'mplus' ? 'M+' : 'SHUFFLE'}</Text>
                  </View>
                  <Text style={s.shiftTitle} numberOfLines={1}>{sp.name} <Text style={{ color: c.color }}>{c.name}</Text></Text>
                  {sh.topChanged ? (
                    <Text style={s.shiftSub} numberOfLines={2}>New top hero tree: <Text style={{ color: colors.gold }}>{sh.topChanged.to}</Text></Text>
                  ) : sh.lead ? (
                    <Text style={s.shiftSub} numberOfLines={2}>{sh.lead.name} <Text style={{ color: up ? colors.good : colors.bad, fontWeight: '800' }}>{up ? '▲' : '▼'} {Math.abs(Math.round(sh.lead.delta))}%</Text></Text>
                  ) : sh.hero ? (
                    <Text style={s.shiftSub} numberOfLines={2}>{sh.hero.name} <Text style={{ color: sh.hero.delta > 0 ? colors.good : colors.bad, fontWeight: '800' }}>{sh.hero.delta > 0 ? '▲' : '▼'} {Math.abs(Math.round(sh.hero.delta))}%</Text></Text>
                  ) : null}
                </PressableScale>
                </PopIn>
              );
            })}
          </ScrollView>
        </FadeIn>
      ) : null}

      {!data && loading ? <Loading /> : null}
      {!data && error ? <ErrorBox message={error} onRetry={reload} /> : null}

      {data && !q ? (
        <View>
          <SectionTitle title="Classes" />
          <View style={{ paddingHorizontal: space(4) }}>
          {CLASSES.map((c, ci) => {
            const specs = c.specs.filter((sp) => role === 'all' || sp.role === role);
            if (!specs.length) return null;
            const any = byId.get(`${c.slug}-${c.specs[0].slug}`) || c.specs.map((sp) => byId.get(`${c.slug}-${sp.slug}`)).find(Boolean);
            return (
              <FadeIn key={`${c.slug}-${role}`} delay={Math.min(ci, 8) * 45} style={[s.classCard, { borderColor: alpha(c.color, 0.25) }]}>
                <Corners size={16} color={c.color} />
                <LinearGradient colors={[alpha(c.color, 0.22), 'transparent']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={s.classHead}>
                  <Icon name={any?.classIcon} size={30} round border={c.color} fallback={c.name} />
                  <Text style={[s.className, { color: c.color }]}>{c.name}</Text>
                </LinearGradient>
                <View style={s.specGrid}>
                  {specs.map((sp) => {
                    const d = byId.get(`${c.slug}-${sp.slug}`);
                    const top = d?.modes.mplus?.heroTrees[0] ?? Object.values(d?.modes || {})[0]?.heroTrees[0];
                    return (
                      <PressableScale key={sp.slug} disabled={!d} onPress={() => onOpen(c.slug, sp.slug)} style={[s.spec, !d && { opacity: 0.4 }]}>
                        <View style={{ shadowColor: c.color, shadowOpacity: 0.55, shadowRadius: 8, shadowOffset: { width: 0, height: 0 } }}>
                          <Icon name={d?.icon} size={42} border={alpha(c.color, 0.8)} fallback={sp.name} />
                        </View>
                        <View style={{ flex: 1, marginLeft: space(3) }}>
                          <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
                            <Text style={[s.specName, { flex: 1 }]} numberOfLines={1}>{sp.name}</Text>
                            <Text style={s.roleTag}>{t.roleShort[sp.role]}</Text>
                          </View>
                          <Text style={s.specSub} numberOfLines={1}>{top ? `${top.name} · ${Math.round(top.pct)}%` : t.soon}</Text>
                          {top ? <View style={{ marginTop: 5 }}><AnimatedBar pct={top.pct} color={c.color} height={3} delay={150 + ci * 40} opacity={0.85} /></View> : null}
                        </View>
                        <Text style={s.chev}>›</Text>
                      </PressableScale>
                    );
                  })}
                </View>
              </FadeIn>
            );
          })}
          <Text style={s.attr}>{t.attribution}</Text>
          </View>
        </View>
      ) : null}
    </Animated.ScrollView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: 'transparent' },
  hero: { paddingHorizontal: space(4), paddingTop: space(4), paddingBottom: space(3), overflow: 'hidden' },
  season: { color: colors.gold, fontSize: font.tiny, letterSpacing: 2, textTransform: 'uppercase', fontWeight: '700' },
  title: { color: colors.text, fontSize: 27, fontFamily: display.black, marginTop: 2, letterSpacing: 0.3, textShadowColor: alpha(colors.gold, 0.35), textShadowRadius: 18, textShadowOffset: { width: 0, height: 0 } },
  tagline: { color: '#C9CEDA', fontSize: font.body, marginTop: space(1), textShadowColor: 'rgba(0,0,0,0.9)', textShadowRadius: 4, textShadowOffset: { width: 0, height: 1 } },
  updated: { color: colors.good, fontSize: font.tiny, marginTop: space(3) },
  roles: { flexDirection: 'row', marginTop: space(5) },
  charCta: { marginTop: space(5), borderRadius: radius.md, borderWidth: 1, borderColor: alpha(colors.gold, 0.55) },
  charCtaInner: { flexDirection: 'row', alignItems: 'center', padding: space(4), borderRadius: radius.md },
  charCtaIcon: { color: colors.gold, fontSize: 24, marginRight: space(3) },
  charCtaTitle: { color: '#F1E2BC', fontSize: font.h3 + 1, fontFamily: display.bold, letterSpacing: 0.4 },
  charCtaSub: { color: colors.muted, fontSize: font.small, marginTop: 2 },
  charCtaArrow: { color: colors.gold, fontSize: 28, fontWeight: '300' },
  role: { paddingVertical: space(2), paddingHorizontal: space(4), borderRadius: 999, borderWidth: 1, borderColor: '#3A3324', marginRight: space(2), backgroundColor: 'rgba(10,12,18,0.85)' },
  roleOn: { backgroundColor: colors.gold, borderColor: colors.gold },
  roleText: { color: colors.muted, fontSize: font.small, fontWeight: '700' },
  classCard: { backgroundColor: 'rgba(14,17,25,0.9)', borderRadius: radius.md, borderWidth: 1, marginBottom: space(3), overflow: 'hidden' },
  classHead: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: space(3), paddingVertical: space(3) },
  className: { fontSize: font.h3 + 1, fontFamily: display.bold, marginLeft: space(3), letterSpacing: 0.6 },
  specGrid: { paddingHorizontal: space(2), paddingBottom: space(2) },
  spec: { flexDirection: 'row', alignItems: 'center', paddingVertical: space(2) + 2, paddingHorizontal: space(2), borderRadius: radius.md },
  specName: { color: colors.text, fontSize: font.body, fontWeight: '700' },
  specSub: { color: colors.muted, fontSize: font.tiny, marginTop: 2 },
  roleTag: { color: colors.faint, fontSize: font.tiny, fontWeight: '700', letterSpacing: 1 },
  sectionTitle: { color: colors.text, fontSize: font.h3 + 1, fontFamily: display.bold, letterSpacing: 0.5, paddingHorizontal: space(4), marginBottom: space(3) },
  myCard: { width: 176, backgroundColor: 'rgba(14,17,25,0.9)', borderWidth: 1, borderRadius: radius.lg, padding: space(3), marginRight: space(3), shadowOpacity: 0.35, shadowRadius: 10, shadowOffset: { width: 0, height: 4 } },
  myThumb: { width: 36, height: 36, borderRadius: 8 },
  myName: { color: colors.text, fontSize: font.body, fontWeight: '800' },
  mySpec: { fontSize: font.tiny, fontWeight: '700', marginTop: 1 },
  myStats: { flexDirection: 'row', justifyContent: 'space-between', marginTop: space(3) },
  myVal: { color: colors.text, fontSize: font.h3, fontWeight: '800', fontVariant: ['tabular-nums'] },
  myLbl: { color: colors.faint, fontSize: font.tiny },
  myBadge: { color: colors.gold, fontSize: font.tiny, fontWeight: '800', marginTop: space(2) },
  myRealm: { color: colors.faint, fontSize: font.tiny, marginTop: space(2) },
  glow: { position: 'absolute', width: 260, height: 260, borderRadius: 130 },
  chev: { color: colors.faint, fontSize: 22, marginLeft: space(2), fontWeight: '300' },
  topRow: { flexDirection: 'row', alignItems: 'center' },
  gear: { width: 40, height: 40, borderRadius: 20, borderWidth: 1, borderColor: colors.border, backgroundColor: alpha(colors.surface, 0.8), alignItems: 'center', justifyContent: 'center' },
  gearText: { color: colors.text, fontSize: 18 },
  search: { flexDirection: 'row', alignItems: 'center', marginTop: space(4), backgroundColor: 'rgba(10,12,18,0.85)', borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, paddingHorizontal: space(3) },
  searchIcon: { color: colors.faint, fontSize: 18, marginRight: space(2) },
  searchInput: { flex: 1, color: colors.text, fontSize: font.body, paddingVertical: space(3), backgroundColor: 'transparent' },
  searchClear: { color: colors.faint, fontSize: 14, paddingLeft: space(2) },
  result: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface, borderWidth: 1, borderRadius: radius.md, padding: space(3), marginBottom: space(2) },
  fav: { width: 132, backgroundColor: 'rgba(14,17,25,0.9)', borderWidth: 1, borderRadius: radius.lg, padding: space(3), marginRight: space(3), overflow: 'hidden', shadowOpacity: 0.35, shadowRadius: 10, shadowOffset: { width: 0, height: 4 } },
  favName: { color: colors.text, fontSize: font.body, fontWeight: '800', marginTop: space(2) },
  favClass: { fontSize: font.tiny, fontWeight: '700' },
  favHero: { color: colors.muted, fontSize: font.tiny, marginTop: space(1) },
  shift: { width: 150, minHeight: 116, backgroundColor: 'rgba(14,17,25,0.9)', borderWidth: 1, borderColor: colors.border, borderRadius: radius.lg, padding: space(3), marginRight: space(3), overflow: 'hidden' },
  tierTile: { borderColor: alpha(colors.gold, 0.5) },
  tierLetters: { flexDirection: 'row' },
  tierLetter: { fontSize: 22, fontWeight: '900', marginRight: space(2) },
  shiftMode: { color: colors.faint, fontSize: 10, fontWeight: '800', letterSpacing: 1, marginLeft: 'auto' },
  shiftTitle: { color: colors.text, fontSize: font.small, fontWeight: '800', marginTop: space(2) },
  shiftSub: { color: colors.muted, fontSize: font.tiny, marginTop: 2 },
  attr: { color: colors.faint, fontSize: font.tiny, textAlign: 'center', marginTop: space(6) },
});
