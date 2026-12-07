import { LinearGradient } from 'expo-linear-gradient';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { CLASSES } from '../classes';
import { Breathe, FadeIn, PopIn, PressableScale, success, tap } from '../components/anim';
import Emblem from '../components/Emblem';
import { Backdrop, GoldButton } from '../components/wow';
import { setPrefs } from '../lib/prefs';
import { t } from '../strings';
import { alpha, colors, font, radius, space, display } from '../theme';

const SLIDES = [
  { glyph: '◆', title: 'Builds from the top 5%', text: 'Every night we analyze thousands of top Mythic+ and PvP players and show the talents, gear and stats they actually use.' },
  { glyph: '⚔', title: 'Check your character', text: 'Compare your talents and gear with the best players of your spec and see exactly what to change.' },
  { glyph: '↻', title: 'Rotations from real logs', text: 'Openers, cooldown timing and casts per minute taken from top Warcraft Logs runs.' },
];

export default function OnboardingScreen({ onDone }: { onDone: () => void }) {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<string[]>([]);
  const last = i === SLIDES.length;
  const next = () => { tap(); setI(i + 1); };
  const finish = async (skip = false) => {
    await setPrefs({ onboarded: true, ...(skip || !picked.length ? {} : { favorites: picked }) });
    success(); onDone();
  };

  return (
    <LinearGradient colors={['rgba(7,9,14,0)', 'rgba(7,9,14,0)']} style={s.screen}>
      <Backdrop height={1000} opacity={0.9} images={[]} style={{ left: -space(5), right: -space(5) }} />
      <View style={s.top}>
        <Text style={s.brand}>{t.appName}</Text>
        <Pressable onPress={() => finish(true)} hitSlop={12}><Text style={s.skip}>Skip</Text></Pressable>
      </View>

      {!last ? (
        <FadeIn key={i} style={s.slide}>
          <View style={s.art}>
            <Breathe min={0.97} max={1.04}><Emblem size={150} letter={i === 0} /></Breathe>
            {i > 0 ? <PopIn delay={150} style={s.glyphWrap}><Text style={s.glyph}>{SLIDES[i].glyph}</Text></PopIn> : null}
          </View>
          <Text style={s.title}>{SLIDES[i].title}</Text>
          <Text style={s.text}>{SLIDES[i].text}</Text>
        </FadeIn>
      ) : (
        <FadeIn key="pick" style={{ flex: 1 }}>
          <Text style={[s.title, { marginTop: space(2) }]}>What do you play?</Text>
          <Text style={[s.text, { marginBottom: space(4) }]}>Pick one or more specs — they'll be pinned at the top of the home screen.</Text>
          <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: space(4) }}>
            {CLASSES.map((c) => (
              <View key={c.slug} style={s.classRow}>
                <Text style={[s.className, { color: c.color }]}>{c.name}</Text>
                <View style={s.specs}>
                  {c.specs.map((sp) => {
                    const id = `${c.slug}-${sp.slug}`, on = picked.includes(id);
                    return (
                      <PressableScale key={id} scaleTo={0.92} onPress={() => setPicked(on ? picked.filter((x) => x !== id) : [...picked, id])}
                        style={[s.spec, on && { borderColor: c.color, backgroundColor: alpha(c.color, 0.15) }]}>
                        <Text style={[s.specText, on && { color: colors.text }]}>{on ? '★ ' : ''}{sp.name}</Text>
                      </PressableScale>
                    );
                  })}
                </View>
              </View>
            ))}
          </ScrollView>
        </FadeIn>
      )}

      <View style={s.bottom}>
        <View style={s.dots}>
          {[...SLIDES, null].map((_, j) => <View key={j} style={[s.dot, j === i && s.dotOn]} />)}
        </View>
        <GoldButton onPress={last ? () => finish() : next} haptic={false} style={{ paddingVertical: space(4) }} label={last ? (picked.length ? `Let's go (${picked.length})` : "Let's go") : 'Next'} />
      </View>
    </LinearGradient>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, paddingHorizontal: space(5) },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: space(2) },
  brand: { color: colors.gold, fontSize: font.small, fontWeight: '800', letterSpacing: 2, textTransform: 'uppercase' },
  skip: { color: colors.muted, fontSize: font.body },
  slide: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  art: { width: 190, height: 190, alignItems: 'center', justifyContent: 'center', marginBottom: space(8) },
  glyphWrap: { position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, alignItems: 'center', justifyContent: 'center' },
  glyph: { color: colors.gold, fontSize: 46, fontWeight: '900', textShadowColor: alpha(colors.gold, 0.6), textShadowRadius: 16, textShadowOffset: { width: 0, height: 0 } },
  title: { color: colors.text, fontSize: 26, fontFamily: display.black, textAlign: 'center', letterSpacing: 0.3, lineHeight: 34 },
  text: { color: colors.muted, fontSize: font.body, textAlign: 'center', marginTop: space(3), lineHeight: 21, paddingHorizontal: space(2) },
  classRow: { marginBottom: space(3) },
  className: { fontSize: font.small, fontWeight: '800', marginBottom: space(2) },
  specs: { flexDirection: 'row', flexWrap: 'wrap' },
  spec: { borderWidth: 1, borderColor: colors.border, borderRadius: 999, paddingVertical: 7, paddingHorizontal: space(3), marginRight: space(2), marginBottom: space(2), backgroundColor: colors.surface },
  specText: { color: colors.muted, fontSize: font.small, fontWeight: '700' },
  bottom: { paddingVertical: space(5) },
  dots: { flexDirection: 'row', justifyContent: 'center', marginBottom: space(5) },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.surface2, marginHorizontal: 4 },
  dotOn: { width: 22, backgroundColor: colors.gold },
  cta: { backgroundColor: colors.gold, borderRadius: radius.lg, paddingVertical: space(4), alignItems: 'center', shadowColor: colors.gold, shadowOpacity: 0.5, shadowRadius: 16, shadowOffset: { width: 0, height: 4 } },
  ctaText: { color: '#14110A', fontSize: font.h3, fontWeight: '900' },
});
