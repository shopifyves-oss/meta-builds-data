import React from 'react';
import Svg, { Circle, Defs, LinearGradient, Path, RadialGradient, Stop } from 'react-native-svg';

// Емблемата на Project Azeroth: ромб в златен пръстен с руническо „A“
export default function Emblem({ size = 120, letter = true }: { size?: number; letter?: boolean }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 200 200">
      <Defs>
        <RadialGradient id="glow" cx="50%" cy="50%" r="50%">
          <Stop offset="0%" stopColor="#E9C46A" stopOpacity={0.35} />
          <Stop offset="100%" stopColor="#E9C46A" stopOpacity={0} />
        </RadialGradient>
        <LinearGradient id="gem" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0%" stopColor="#24304A" />
          <Stop offset="100%" stopColor="#0B0E15" />
        </LinearGradient>
        <LinearGradient id="gold" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0%" stopColor="#F6DD98" />
          <Stop offset="100%" stopColor="#C99A3B" />
        </LinearGradient>
      </Defs>
      <Circle cx={100} cy={100} r={98} fill="url(#glow)" />
      <Circle cx={100} cy={100} r={88} stroke="url(#gold)" strokeWidth={3} fill="none" opacity={0.75} />
      <Circle cx={100} cy={100} r={79} stroke="#E9C46A" strokeWidth={1} fill="none" opacity={0.3} />
      <Path d="M100 24 L176 100 L100 176 L24 100 Z" fill="url(#gem)" stroke="url(#gold)" strokeWidth={4} strokeLinejoin="round" />
      <Path d="M100 40 L160 100 L100 160 L40 100 Z" fill="none" stroke="#E9C46A" strokeWidth={1} opacity={0.35} />
      {letter ? (
        <>
          <Path d="M72 136 L100 62 L128 136" fill="none" stroke="url(#gold)" strokeWidth={10} strokeLinejoin="round" strokeLinecap="round" />
          <Path d="M84 112 L116 112" stroke="#DDB25A" strokeWidth={8} strokeLinecap="round" />
        </>
      ) : null}
    </Svg>
  );
}
