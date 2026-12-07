import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { iconUrl } from '../data';
import { colors } from '../theme';

// Икона от играта (render.worldofwarcraft.com) в рамка като на action bar-а:
// тъмен външен ръб, цветна вътрешна рамка и лек отблясък отгоре. Без икона → буква.
export default function Icon({ name, size = 28, border, round, fallback, dim }: { name?: string; size?: number; border?: string; round?: boolean; fallback?: string; dim?: number }) {
  const r = round ? size / 2 : Math.max(4, size * 0.16);
  const inner = size - 2;
  return (
    <View style={[s.outer, { width: size, height: size, borderRadius: r, opacity: dim ?? 1 }]}>
      <View style={[s.wrap, { width: inner, height: inner, borderRadius: r - 1, borderColor: border ?? '#4A4130' }]}>
        {name ? (
          <Image source={{ uri: iconUrl(name, size > 40 ? 56 : 36) }} style={{ width: inner - 2, height: inner - 2, borderRadius: Math.max(0, r - 2) }} cachePolicy="memory-disk" transition={120} />
        ) : (
          <Text style={[s.fb, { fontSize: size * 0.42 }]}>{(fallback || '?').slice(0, 1).toUpperCase()}</Text>
        )}
        {size >= 24 ? (
          <LinearGradient pointerEvents="none" colors={['rgba(255,255,255,0.22)', 'rgba(255,255,255,0)', 'rgba(0,0,0,0.25)']} locations={[0, 0.45, 1]}
            style={[StyleSheet.absoluteFill, { borderRadius: Math.max(0, r - 2) }]} />
        ) : null}
      </View>
    </View>
  );
}
const s = StyleSheet.create({
  outer: { backgroundColor: '#000', alignItems: 'center', justifyContent: 'center' },
  wrap: { borderWidth: 1, backgroundColor: colors.surface2, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  fb: { color: colors.muted, fontWeight: '700' },
});
