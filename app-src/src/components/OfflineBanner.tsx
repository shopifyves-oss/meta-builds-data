import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useNet } from '../data';
import { alpha, colors, font, space } from '../theme';
import { FadeIn } from './anim';

// Тънка лента, когато няма връзка и показваме запазените данни
export default function OfflineBanner() {
  const { offline } = useNet();
  if (!offline) return null;
  return (
    <FadeIn dy={-6} style={s.bar}>
      <View style={s.dot} />
      <Text style={s.text}>Offline — showing saved data. It updates when you're back online.</Text>
    </FadeIn>
  );
}
const s = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', backgroundColor: alpha(colors.warn, 0.14), borderBottomWidth: 1, borderBottomColor: alpha(colors.warn, 0.4), paddingHorizontal: space(4), paddingVertical: space(2) },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.warn, marginRight: space(2) },
  text: { color: colors.warn, fontSize: font.tiny, fontWeight: '700', flex: 1 },
});
