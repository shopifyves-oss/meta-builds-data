import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { MetaChanges, TalentMove } from '../data';
import Icon from './Icon';
import { AnimatedBar, FadeIn, PressableScale } from './anim';
import { Corners } from './wow';
import { alpha, colors, font, radius, space } from '../theme';

const fmtDelta = (d: number) => `${d > 0 ? '▲' : '▼'} ${Math.abs(Math.round(d))}`;
const fmtDate = (iso: string) => new Date(iso + 'T00:00:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });

function Move({ m, i }: { m: TalentMove; i: number }) {
  const up = m.delta > 0;
  const col = up ? colors.good : colors.bad;
  return (
    <FadeIn delay={80 + i * 60} dx={up ? -14 : 14} dy={0} style={s.move}>
      <Icon name={m.icon} size={28} fallback={m.name} border={col} />
      <View style={{ flex: 1, marginLeft: space(3) }}>
        <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
          <Text style={s.moveName} numberOfLines={1}>{m.name}{m.rank > 1 ? ` (${m.rank})` : ''}</Text>
          <Text style={s.movePct}>{Math.round(m.pct)}%</Text>
          <Text style={[s.moveDelta, { color: col }]}>{fmtDelta(m.delta)}</Text>
        </View>
        <View style={{ marginTop: 4 }}><AnimatedBar pct={Math.min(100, Math.abs(m.delta) * 2.5)} color={col} height={3} delay={160 + i * 60} opacity={0.8} /></View>
      </View>
    </FadeIn>
  );
}

// „Какво се промени“ — промени в метата спрямо преди ~седмица
export default function WhatChanged({ ch, accent, metricLabel }: { ch?: MetaChanges; accent: string; metricLabel: string }) {
  const [open, setOpen] = useState(false);
  if (!ch) return null;
  if (!ch.since) {
    return (
      <View style={[s.card, { borderColor: colors.border }]}>
        <Text style={s.kicker}>WHAT CHANGED</Text>
        <Text style={s.empty}>We started tracking this meta — weekly changes will show up here after a few days.</Text>
      </View>
    );
  }
  const heroMoves = (ch.hero || []).filter((h) => Math.abs(h.delta) >= 3);
  const moves = [...(ch.rising || []), ...(ch.falling || [])].sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta));
  const shown = open ? moves : moves.slice(0, 4);
  const quiet = !ch.topChanged && !heroMoves.length && !moves.length;
  return (
    <View style={[s.card, { borderColor: alpha(accent, 0.45) }]}>
      <Corners size={18} color={accent} />
      <View style={s.head}>
        <Text style={s.kicker}>WHAT CHANGED</Text>
        <Text style={s.since}>since {fmtDate(ch.since)} · {ch.days}d</Text>
      </View>
      {ch.topChanged ? (
        <Text style={s.headline}>Top hero tree switched: <Text style={{ color: colors.muted }}>{ch.topChanged.from}</Text> → <Text style={{ color: colors.gold }}>{ch.topChanged.to}</Text></Text>
      ) : null}
      {quiet ? <Text style={s.empty}>Stable meta — no notable changes this week.</Text> : null}
      {heroMoves.length ? (
        <View style={s.heroRow}>
          {heroMoves.map((h) => (
            <View key={h.name} style={s.heroPill}>
              <Text style={s.heroName} numberOfLines={1}>{h.name}</Text>
              <Text style={s.heroPct}>{Math.round(h.pct)}% <Text style={{ color: h.delta > 0 ? colors.good : colors.bad }}>{fmtDelta(h.delta)}</Text></Text>
            </View>
          ))}
        </View>
      ) : null}
      {shown.map((m, i) => <Move key={`${m.id}:${m.rank}`} m={m} i={i} />)}
      {moves.length > 4 ? (
        <PressableScale onPress={() => setOpen(!open)} style={s.more}><Text style={[s.moreText, { color: accent }]}>{open ? 'Show less' : `Show all ${moves.length}`}</Text></PressableScale>
      ) : null}
      {ch.metric && ch.metric.delta !== 0 ? (
        <Text style={s.metric}>{metricLabel}: {ch.metric.now} <Text style={{ color: ch.metric.delta > 0 ? colors.good : colors.bad }}>({ch.metric.delta > 0 ? '+' : ''}{ch.metric.delta})</Text></Text>
      ) : null}
    </View>
  );
}

const s = StyleSheet.create({
  card: { backgroundColor: 'rgba(14,17,25,0.9)', borderWidth: 1, borderRadius: radius.md, padding: space(4), marginBottom: space(4) },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: space(2) },
  kicker: { color: colors.gold, fontSize: font.tiny, fontWeight: '800', letterSpacing: 1.5 },
  since: { color: colors.faint, fontSize: font.tiny },
  headline: { color: colors.text, fontSize: font.body, fontWeight: '700', marginBottom: space(2) },
  empty: { color: colors.muted, fontSize: font.small, marginTop: space(1) },
  heroRow: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: space(2) },
  heroPill: { backgroundColor: colors.surface2, borderRadius: radius.md, paddingVertical: space(2), paddingHorizontal: space(3), marginRight: space(2), marginBottom: space(2) },
  heroName: { color: colors.text, fontSize: font.small, fontWeight: '700' },
  heroPct: { color: colors.muted, fontSize: font.tiny, marginTop: 1, fontVariant: ['tabular-nums'] },
  move: { flexDirection: 'row', alignItems: 'center', paddingVertical: space(1) + 1 },
  moveName: { flex: 1, color: colors.text, fontSize: font.small, fontWeight: '600' },
  movePct: { color: colors.muted, fontSize: font.small, width: 44, textAlign: 'right', fontVariant: ['tabular-nums'] },
  moveDelta: { fontSize: font.small, fontWeight: '800', width: 52, textAlign: 'right', fontVariant: ['tabular-nums'] },
  more: { alignSelf: 'flex-start', marginTop: space(2) },
  moreText: { fontSize: font.small, fontWeight: '700' },
  metric: { color: colors.faint, fontSize: font.tiny, marginTop: space(3) },
});
