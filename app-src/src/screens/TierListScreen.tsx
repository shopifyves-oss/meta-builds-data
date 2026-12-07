import { LinearGradient } from 'expo-linear-gradient';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { CLASSES } from '../classes';
import Icon from '../components/Icon';
import { FadeIn, PopIn, PressableScale, Shimmer } from '../components/anim';
import { ErrorBox, Loading, Segmented } from '../components/ui';
import { IndexData, TierRow, useCdn, useDungeonImages } from '../data';
import { Backdrop, Corners, GoldDivider } from '../components/wow';
import { t } from '../strings';
import { alpha, colors, display, font, radius, space } from '../theme';

type Role = 'tank' | 'healer' | 'dps';
type Mode = 'mplus' | 'pvp-shuffle';
const TIERS: TierRow['tier'][] = ['S', 'A', 'B', 'C'];
const TIER_COLOR: Record<TierRow['tier'], string> = { S: '#FF8000', A: '#A335EE', B: '#0070DD', C: '#1EFF00' };

const specInfo = (id: string) => {
  const c = CLASSES.find((x) => id.startsWith(x.slug + '-'));
  const sp = c?.specs.find((x) => id === `${c.slug}-${x.slug}`);
  return c && sp ? { c, sp } : null;
};

export default function TierListScreen({ onBack, onOpen }: { onBack: () => void; onOpen: (cls: string, spec: string) => void }) {
  const { data, error, loading, reload } = useCdn<IndexData>('index.json');
  const [mode, setMode] = useState<Mode>('mplus');
  const [role, setRole] = useState<Role>('dps');
  // В Solo Shuffle танковете почти не играят → само Healer/DPS
  const roles: Role[] = mode === 'mplus' ? ['tank', 'healer', 'dps'] : ['healer', 'dps'];
  React.useEffect(() => { if (!roles.includes(role)) setRole('dps'); }, [mode]);
  const icons = useMemo(() => new Map((data?.specs || []).map((s) => [s.id, s.icon])), [data]);
  const rows = data?.tiers?.[mode]?.[role] ?? [];
  const imgs = useDungeonImages('tiers');

  return (
    <ScrollView style={s.screen} contentContainerStyle={{ paddingBottom: space(12) }}>
      <View style={s.header}>
        <Backdrop images={imgs} height={420} opacity={0.75} />
        <Pressable onPress={onBack} hitSlop={12}><Text style={s.back}>‹ {t.back}</Text></Pressable>
        <Text style={s.kicker}>{t.season}</Text>
        <Text style={s.title}>Tier list</Text>
        <Text style={s.sub}>How strong each spec is at the top end, based on real player data — not opinions.</Text>
        <View style={{ marginTop: space(5) }}>
          <Segmented accent={colors.gold} value={mode} onChange={setMode} options={[{ value: 'mplus', label: t.mplus }, { value: 'pvp-shuffle', label: t.shuffle }]} />
        </View>
        <View style={{ marginTop: space(3) }}>
          <Segmented accent={colors.gold} value={role} onChange={setRole} key={mode} options={roles.map((r) => ({ value: r, label: t.roles[r] }))} />
        </View>
        <GoldDivider style={{ marginTop: space(5) }} />
      </View>

      {!data && loading ? <Loading /> : null}
      {!data && error ? <ErrorBox message={error} onRetry={reload} /> : null}
      {data && !rows.length ? <Text style={s.empty}>No tier data yet — it appears after the next nightly update.</Text> : null}

      <FadeIn key={`${mode}-${role}`} style={{ paddingHorizontal: space(4) }}>
        {TIERS.filter((tier) => rows.some((r) => r.tier === tier)).map((tier, ti) => {
          const list = rows.filter((r) => r.tier === tier);
          const col = TIER_COLOR[tier];
          return (
            <FadeIn key={tier} delay={ti * 90} dx={-24} dy={0} style={[s.tierRow, { borderColor: alpha(col, 0.35) }]}>
              <LinearGradient colors={[alpha(col, 0.1), 'transparent']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={StyleSheet.absoluteFill} />
              <Corners size={16} color={col} />
              <View style={[s.tierBadge, { backgroundColor: alpha(col, 0.16) }]}>
                <LinearGradient colors={[alpha(col, 0.32), alpha(col, 0.06)]} start={{ x: 0, y: 0 }} end={{ x: 0, y: 1 }} style={StyleSheet.absoluteFill} />
                {tier === 'S' ? <Shimmer width={56} every={2600} opacity={0.3} /> : null}
                <Text style={[s.tierLetter, { color: col, textShadowColor: alpha(col, 0.8) }]}>{tier}</Text>
              </View>
              <View style={s.tierSpecs}>
                {list.map((r, ri) => {
                  const info = specInfo(r.id);
                  if (!info) return null;
                  const { c, sp } = info;
                  return (
                    <PopIn key={r.id} delay={ti * 90 + 120 + Math.min(ri, 10) * 45}>
                    <PressableScale onPress={() => onOpen(c.slug, sp.slug)} scaleTo={0.92} style={s.spec}>
                      <Icon name={icons.get(r.id)} size={44} border={c.color} fallback={sp.name} />
                      <Text style={s.specName} numberOfLines={1}>{sp.name}</Text>
                      <Text style={[s.className, { color: c.color }]} numberOfLines={1}>{c.name}</Text>
                      <Text style={s.value}>
                        {r.value}
                        {r.delta ? <Text style={{ color: r.delta > 0 ? colors.good : colors.bad }}> {r.delta > 0 ? '▲' : '▼'}{Math.abs(r.delta)}</Text> : null}
                      </Text>
                    </PressableScale>
                    </PopIn>
                  );
                })}
              </View>
            </FadeIn>
          );
        })}
        {rows.length ? (
          <View style={s.note}>
            <Text style={s.noteTitle}>How it's calculated</Text>
            <Text style={s.noteText}>
              {mode === 'mplus'
                ? 'Mythic+: the Raider.IO score needed to be in the top 5% of each spec. A higher cutoff means the spec’s best players are pushing higher keys.'
                : 'Solo Shuffle: the average rating of the top 50 players of each spec on the US ladder.'}
              {' '}Specs are compared only within their role. ▲▼ = change vs. about a week ago. Popularity and player skill also affect these numbers.
            </Text>
          </View>
        ) : null}
      </FadeIn>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: 'transparent' },
  header: { paddingHorizontal: space(4), paddingTop: space(4), paddingBottom: space(3), overflow: 'hidden' },
  back: { color: colors.muted, fontSize: font.body, marginBottom: space(4) },
  kicker: { color: colors.gold, fontSize: font.tiny, letterSpacing: 2, textTransform: 'uppercase', fontWeight: '700' },
  title: { color: colors.text, fontSize: 30, fontFamily: display.black, letterSpacing: 0.3, marginTop: 2 },
  sub: { color: colors.muted, fontSize: font.small, marginTop: space(1) },
  empty: { color: colors.muted, fontSize: font.body, textAlign: 'center', marginTop: space(8), paddingHorizontal: space(6) },
  tierRow: { flexDirection: 'row', backgroundColor: 'rgba(14,17,25,0.9)', borderWidth: 1, borderRadius: radius.lg, marginBottom: space(3), overflow: 'hidden' },
  tierBadge: { width: 56, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center', borderRightWidth: 1, borderRightColor: colors.border },
  tierLetter: { fontSize: 32, fontFamily: display.black, textShadowRadius: 14, textShadowOffset: { width: 0, height: 0 } },
  tierSpecs: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', padding: space(2) },
  spec: { width: 84, alignItems: 'center', paddingVertical: space(2), paddingHorizontal: space(1) },
  specName: { color: colors.text, fontSize: font.tiny, fontWeight: '800', marginTop: space(1) },
  className: { fontSize: 10, fontWeight: '700' },
  value: { color: colors.faint, fontSize: 10, marginTop: 2, fontVariant: ['tabular-nums'] },
  note: { backgroundColor: 'rgba(14,17,25,0.9)', borderWidth: 1, borderColor: '#3A3324', borderRadius: radius.lg, padding: space(4), marginTop: space(2) },
  noteTitle: { color: colors.text, fontSize: font.small, fontWeight: '800', marginBottom: space(1) },
  noteText: { color: colors.muted, fontSize: font.tiny, lineHeight: 17 },
});
