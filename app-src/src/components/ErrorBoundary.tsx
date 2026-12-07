import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { reportError } from '../lib/crash';
import { PressableScale } from './anim';
import { colors, font, radius, space } from '../theme';

// Ако някой екран се срине — показваме приятелско съобщение вместо бял екран
export default class ErrorBoundary extends React.Component<{ children: React.ReactNode; onReset?: () => void }, { error: Error | null }> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) { return { error }; }
  componentDidCatch(error: Error, info: React.ErrorInfo) { reportError(error, { componentStack: info.componentStack }); }
  reset = () => { this.setState({ error: null }); this.props.onReset?.(); };
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <View style={s.wrap}>
        <Text style={s.icon}>⚠</Text>
        <Text style={s.title}>Something went wrong</Text>
        <Text style={s.text}>This screen ran into a problem. Your saved characters and favorites are safe.</Text>
        <PressableScale onPress={this.reset} style={s.btn}><Text style={s.btnText}>Back to home</Text></PressableScale>
      </View>
    );
  }
}

const s = StyleSheet.create({
  wrap: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: space(8), backgroundColor: colors.bg },
  icon: { color: colors.warn, fontSize: 40 },
  title: { color: colors.text, fontSize: font.h2, fontWeight: '800', marginTop: space(3) },
  text: { color: colors.muted, fontSize: font.body, textAlign: 'center', marginTop: space(2), lineHeight: 21 },
  btn: { marginTop: space(6), backgroundColor: colors.gold, borderRadius: radius.md, paddingVertical: space(3), paddingHorizontal: space(6) },
  btnText: { color: colors.bg, fontSize: font.body, fontWeight: '800' },
});
