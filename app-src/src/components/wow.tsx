// Елементи в стила на Warcraft: позлатени ъгли, разделители, бутони и фонове.
// Рамките/текстурите са рисувани от нас; снимките на подземията и героите идват от официалния Blizzard API/CDN.
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import Svg, { Defs, LinearGradient as SvgGrad, Path, Stop } from 'react-native-svg';
import { PressableScale, Shimmer } from './anim';
import { alpha, colors, display, font, radius, space } from '../theme';

export const LANDSCAPE = require('../../assets/ui/bg-landscape.jpg');
export const APP_BG = require('../../assets/ui/bg-app.jpg');

// ---- Позлатен ъгъл (филигран) ----
function Corner({ size, color, rot }: { size: number; color: string; rot: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" style={{ transform: [{ rotate: `${rot}deg` }] }}>
      <Defs>
        <SvgGrad id="cg" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0%" stopColor="#F6DD98" />
          <Stop offset="100%" stopColor={color} />
        </SvgGrad>
      </Defs>
      <Path d="M1.5 22 L1.5 6 Q1.5 1.5 6 1.5 L22 1.5" fill="none" stroke="url(#cg)" strokeWidth={2} strokeLinecap="round" />
      <Path d="M5 14 Q5 5 14 5" fill="none" stroke={color} strokeWidth={1} opacity={0.7} />
      <Path d="M6.5 3.2 L9.3 6 L6.5 8.8 L3.7 6 Z" fill="url(#cg)" />
      <Path d="M16 1.5 Q18 4 21 4" fill="none" stroke={color} strokeWidth={1} opacity={0.6} />
      <Path d="M1.5 16 Q4 18 4 21" fill="none" stroke={color} strokeWidth={1} opacity={0.6} />
    </Svg>
  );
}
export function Corners({ size = 20, color = '#B8913F', inset = -1 }: { size?: number; color?: string; inset?: number }) {
  const pos = (top: boolean, left: boolean): ViewStyle => ({ position: 'absolute', [top ? 'top' : 'bottom']: inset, [left ? 'left' : 'right']: inset });
  return (
    <>
      <View pointerEvents="none" style={pos(true, true)}><Corner size={size} color={color} rot={0} /></View>
      <View pointerEvents="none" style={pos(true, false)}><Corner size={size} color={color} rot={90} /></View>
      <View pointerEvents="none" style={pos(false, false)}><Corner size={size} color={color} rot={180} /></View>
      <View pointerEvents="none" style={pos(false, true)}><Corner size={size} color={color} rot={270} /></View>
    </>
  );
}

// ---- Панел: тъмен „камък“ с двойна рамка и златни ъгли ----
export function Panel({ children, style, accent, corners = true, glow }: { children: React.ReactNode; style?: StyleProp<ViewStyle>; accent?: string; corners?: boolean; glow?: boolean }) {
  return (
    <View style={[s.panel, accent ? { borderColor: alpha(accent, 0.45) } : null, glow && accent ? { shadowColor: accent, shadowOpacity: 0.45, shadowRadius: 14 } : null, style]}>
      <LinearGradient colors={['rgba(255,255,255,0.045)', 'rgba(255,255,255,0)', 'rgba(0,0,0,0.25)']} locations={[0, 0.4, 1]} style={[StyleSheet.absoluteFill, { borderRadius: radius.md }]} pointerEvents="none" />
      <View pointerEvents="none" style={s.innerLine} />
      {children}
      {corners ? <Corners /> : null}
    </View>
  );
}

// ---- Разделител: златна линия със скъпоценен камък в средата ----
export function GoldDivider({ style, color = colors.gold, gem }: { style?: StyleProp<ViewStyle>; color?: string; gem?: string }) {
  return (
    <View style={[{ flexDirection: 'row', alignItems: 'center', height: 14 }, style]} pointerEvents="none">
      <LinearGradient colors={[alpha(color, 0), alpha(color, 0.7)]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ flex: 1, height: 1 }} />
      <View style={[s.gemOuter, { borderColor: color }]}><View style={[s.gemInner, { backgroundColor: gem ?? color }]} /></View>
      <LinearGradient colors={[alpha(color, 0.7), alpha(color, 0)]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ flex: 1, height: 1 }} />
    </View>
  );
}

// ---- Заглавие на секция с орнамент ----
export function SectionTitle({ title, right, style }: { title: string; right?: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[s.secRow, style]}>
      <View style={s.secGem} />
      <Text style={s.secText}>{title}</Text>
      <LinearGradient colors={[alpha(colors.gold, 0.55), alpha(colors.gold, 0)]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={s.secLine} />
      {right}
    </View>
  );
}

// ---- Златен бутон с релеф (като бутоните в играта) ----
export function GoldButton({ label, onPress, style, done, haptic = true }: { label: string; onPress: () => void; style?: StyleProp<ViewStyle>; done?: boolean; haptic?: boolean }) {
  return (
    <PressableScale onPress={onPress} haptic={haptic} scaleTo={0.96} style={[s.btn, done && { borderColor: '#1F5C3E', shadowColor: colors.good }, style]}>
      <LinearGradient colors={done ? ['#6BD9A3', '#2F9A66'] : ['#F8E3A3', '#E2B65A', '#A9782A']} locations={done ? [0, 1] : [0, 0.5, 1]} style={[StyleSheet.absoluteFill, { borderRadius: radius.md - 1 }]} />
      <View pointerEvents="none" style={s.btnHighlight} />
      {!done ? <Shimmer width={300} every={4200} opacity={0.35} borderRadius={radius.md} /> : null}
      <Text style={s.btnText}>{label}</Text>
    </PressableScale>
  );
}

// ---- Фон от изображения: бавно сменящи се кадри (Ken Burns) + тъмни преливания ----
export function Backdrop({ images, height = 320, tint, style, opacity = 0.75, interval = 6500 }: { images?: (string | null | undefined)[]; height?: number; tint?: string; style?: StyleProp<ViewStyle>; opacity?: number; interval?: number }) {
  const list = (images || []).filter(Boolean) as string[];
  const [i, setI] = useState(0);
  const fade = useRef(new Animated.Value(1)).current;
  const zoom = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    zoom.setValue(0);
    Animated.timing(zoom, { toValue: 1, duration: interval + 1200, easing: Easing.linear, useNativeDriver: true }).start();
    if (list.length < 2) return;
    const t = setTimeout(() => {
      Animated.timing(fade, { toValue: 0, duration: 700, useNativeDriver: true }).start(() => { setI((x) => (x + 1) % list.length); fade.setValue(0); Animated.timing(fade, { toValue: 1, duration: 900, useNativeDriver: true }).start(); });
    }, interval);
    return () => clearTimeout(t);
  }, [i, list.length]);
  const src = list.length ? { uri: list[i % list.length] } : LANDSCAPE;
  return (
    <View pointerEvents="none" style={[{ position: 'absolute', left: 0, right: 0, top: 0, height, overflow: 'hidden' }, style]}>
      <Animated.View style={{ ...StyleSheet.absoluteFillObject, opacity: Animated.multiply(fade, opacity), transform: [{ scale: zoom.interpolate({ inputRange: [0, 1], outputRange: [1.04, 1.14] }) }] }}>
        <Image source={src} style={StyleSheet.absoluteFill} contentFit="cover" transition={300} cachePolicy="memory-disk" />
      </Animated.View>
      {tint ? <LinearGradient colors={[alpha(tint, 0.35), alpha(tint, 0.05)]} style={StyleSheet.absoluteFill} /> : null}
      <LinearGradient colors={['rgba(7,9,14,0.55)', 'rgba(7,9,14,0.15)', 'rgba(7,9,14,0.75)', '#07090E']} locations={[0, 0.35, 0.8, 1]} style={StyleSheet.absoluteFill} />
    </View>
  );
}

// ---- Глобален фон на приложението (камък + руни) ----
export function AppBackground() {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Image source={APP_BG} style={StyleSheet.absoluteFill} contentFit="cover" />
    </View>
  );
}

const s = StyleSheet.create({
  panel: {
    backgroundColor: 'rgba(17,21,31,0.88)', borderRadius: radius.md, borderWidth: 1, borderColor: '#3A3324',
    padding: space(4), marginBottom: space(3),
    shadowColor: '#000', shadowOpacity: 0.5, shadowRadius: 12, shadowOffset: { width: 0, height: 6 },
  },
  innerLine: { position: 'absolute', top: 3, left: 3, right: 3, bottom: 3, borderRadius: radius.md - 3, borderWidth: 1, borderColor: 'rgba(233,196,106,0.09)' },
  gemOuter: { width: 10, height: 10, borderWidth: 1, transform: [{ rotate: '45deg' }], marginHorizontal: space(2), alignItems: 'center', justifyContent: 'center', backgroundColor: '#07090E' },
  gemInner: { width: 4, height: 4 },
  secRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: space(4), marginBottom: space(3) },
  secGem: { width: 7, height: 7, backgroundColor: colors.gold, transform: [{ rotate: '45deg' }], marginRight: space(2) + 2, shadowColor: colors.gold, shadowOpacity: 0.9, shadowRadius: 6, shadowOffset: { width: 0, height: 0 } },
  secText: { color: '#F1E2BC', fontSize: font.h3 + 1, fontFamily: display.bold, letterSpacing: 0.8, textShadowColor: 'rgba(0,0,0,0.8)', textShadowRadius: 4, textShadowOffset: { width: 0, height: 1 } },
  secLine: { flex: 1, height: 1, marginLeft: space(3) },
  btn: { borderRadius: radius.md, borderWidth: 1, borderColor: '#6B5320', paddingVertical: space(3) + 3, alignItems: 'center', justifyContent: 'center', overflow: 'visible', shadowColor: colors.gold, shadowOpacity: 0.45, shadowRadius: 12, shadowOffset: { width: 0, height: 4 } },
  btnHighlight: { position: 'absolute', top: 1, left: 6, right: 6, height: 1, backgroundColor: 'rgba(255,255,255,0.55)', borderRadius: 1 },
  btnText: { color: '#2A1D07', fontSize: font.h3, fontFamily: display.bold, letterSpacing: 0.6, textShadowColor: 'rgba(255,240,200,0.6)', textShadowRadius: 1, textShadowOffset: { width: 0, height: 1 } },
});
