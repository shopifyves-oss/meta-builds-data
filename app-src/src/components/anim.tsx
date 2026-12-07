import * as Haptics from 'expo-haptics';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleProp, Text, TextStyle, View, ViewStyle } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { colors, radius } from '../theme';
import { getPrefsSync } from '../lib/prefs';

// ---- Вибрации (леки, само на телефон) ----
export const tap = () => { if (getPrefsSync().haptics) Haptics.selectionAsync().catch(() => {}); };
export const success = () => { if (getPrefsSync().haptics) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}); };

// ---- Бутон/карта, която леко се „натиска“ ----
// Самият Pressable е анимиран → подредбата (flex, ширина, отстояния) работи като при обикновен бутон
const APressable = Animated.createAnimatedComponent(Pressable);
export function PressableScale({ onPress, onLongPress, style, children, disabled, haptic = true, scaleTo = 0.97 }: {
  onPress?: () => void; onLongPress?: () => void; style?: StyleProp<ViewStyle>; children: React.ReactNode; disabled?: boolean; haptic?: boolean; scaleTo?: number;
}) {
  const s = useRef(new Animated.Value(1)).current;
  const to = (v: number) => Animated.spring(s, { toValue: v, useNativeDriver: true, speed: 40, bounciness: 6 }).start();
  return (
    <APressable disabled={disabled} onPressIn={() => to(scaleTo)} onPressOut={() => to(1)} onLongPress={onLongPress}
      onPress={() => { if (haptic) tap(); onPress?.(); }}
      style={[style as any, { transform: [{ scale: s }] }]}>
      {children}
    </APressable>
  );
}

// ---- Появяване (прозрачност + леко плъзгане) ----
export function FadeIn({ delay = 0, children, style, dy = 10 }: { delay?: number; children: React.ReactNode; style?: StyleProp<ViewStyle>; dy?: number }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.timing(v, { toValue: 1, duration: 320, delay, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start(); }, []);
  return <Animated.View style={[style, { opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [dy, 0] }) }] }]}>{children}</Animated.View>;
}

// ---- Лента, която се „пълни“ ----
export function AnimatedBar({ pct, color, height = 4, delay = 0, opacity = 1 }: { pct: number; color: string; height?: number; delay?: number; opacity?: number }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(v, { toValue: Math.max(2, Math.min(100, pct)), duration: 650, delay, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
  }, [pct]);
  return (
    <View style={{ height, borderRadius: height / 2, backgroundColor: colors.surface2, overflow: 'hidden' }}>
      <Animated.View style={{ height, borderRadius: height / 2, backgroundColor: color, opacity, width: v.interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'] }) }} />
    </View>
  );
}

// ---- Число, което „брои“ до стойността ----
export function CountUp({ value, suffix = '', style, duration = 900 }: { value: number; suffix?: string; style?: StyleProp<TextStyle>; duration?: number }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    const v = new Animated.Value(0);
    const id = v.addListener(({ value: x }) => setN(Math.round(x)));
    Animated.timing(v, { toValue: value, duration, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
    return () => v.removeListener(id);
  }, [value]);
  return <Text style={style}>{n}{suffix}</Text>;
}

// ---- Пулсиращ скелет при зареждане ----
export function Skeleton({ height = 16, width = '100%', style }: { height?: number; width?: number | `${number}%`; style?: StyleProp<ViewStyle> }) {
  const v = useRef(new Animated.Value(0.35)).current;
  useEffect(() => {
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(v, { toValue: 0.8, duration: 700, useNativeDriver: true }),
      Animated.timing(v, { toValue: 0.35, duration: 700, useNativeDriver: true }),
    ]));
    loop.start(); return () => loop.stop();
  }, []);
  return <Animated.View style={[{ height, width, borderRadius: radius.sm, backgroundColor: colors.surface2, opacity: v }, style]} />;
}
export function SkeletonCards({ count = 4 }: { count?: number }) {
  return (
    <View style={{ padding: 16 }}>
      {Array.from({ length: count }, (_, i) => (
        <View key={i} style={{ backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, padding: 16, marginBottom: 12 }}>
          <Skeleton height={18} width="45%" />
          <Skeleton height={12} width="80%" style={{ marginTop: 12 }} />
          <Skeleton height={12} width="65%" style={{ marginTop: 8 }} />
        </View>
      ))}
    </View>
  );
}

// ---- Кръгов индикатор (за % съвпадение) ----
const ACircle = Animated.createAnimatedComponent(Circle);
export function Ring({ pct, size = 84, color, stroke = 7, children }: { pct: number; size?: number; color: string; stroke?: number; children?: React.ReactNode }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.timing(v, { toValue: pct, duration: 900, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start(); }, [pct]);
  const r = (size - stroke) / 2, c = 2 * Math.PI * r;
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={colors.surface2} strokeWidth={stroke} fill="none" />
        <ACircle cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth={stroke} fill="none" strokeLinecap="round"
          strokeDasharray={`${c} ${c}`} strokeDashoffset={v.interpolate({ inputRange: [0, 100], outputRange: [c, 0] })} />
      </Svg>
      {children}
    </View>
  );
}
