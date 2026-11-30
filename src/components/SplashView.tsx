import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';

import { APP_NICHE, COLORS, FONT, NICHES } from '../theme';
import { useReduceMotion } from '../useReduceMotion';

export function SplashView() {
  const reduce = useReduceMotion();
  const [mark] = useState(() => new Animated.Value(0));
  const [text] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (reduce) {
      mark.setValue(1);
      text.setValue(1);
      return;
    }
    Animated.sequence([
      Animated.spring(mark, { toValue: 1, friction: 6, tension: 60, useNativeDriver: true }),
      Animated.timing(text, { toValue: 1, duration: 420, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
    ]).start();
  }, [reduce, mark, text]);

  return (
    <View style={styles.screen} accessible accessibilityLabel="PageEngine is loading">
      <Animated.Image
        source={require('../../assets/brand/mark.png')}
        resizeMode="contain"
        style={[styles.mark, { opacity: mark, transform: [{ scale: mark.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }] }]}
      />
      <Animated.View
        style={{
          alignItems: 'center',
          opacity: text,
          transform: [{ translateY: text.interpolate({ inputRange: [0, 1], outputRange: [14, 0] }) }],
        }}>
        <Text style={styles.name}>
          Page<Text style={styles.nameAccent}>Engine</Text>
        </Text>
        <Text style={styles.tagline}>WE BUILD · LAUNCH · GROW</Text>
        <Text style={[styles.niche, { backgroundColor: NICHES[APP_NICHE].primary }]}>{NICHES[APP_NICHE].label.toUpperCase()}</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background, alignItems: 'center', justifyContent: 'center' },
  mark: { width: 132, height: 128, marginBottom: 24 },
  name: { fontFamily: FONT.extrabold, fontSize: 36, color: COLORS.ink, letterSpacing: -1 },
  nameAccent: { color: '#0560FF' },
  tagline: { fontFamily: FONT.semibold, fontSize: 12, color: COLORS.muted, letterSpacing: 3, marginTop: 6 },
  niche: {
    overflow: 'hidden',
    marginTop: 32,
    paddingHorizontal: 18,
    paddingVertical: 7,
    borderRadius: 999,
    fontFamily: FONT.extrabold,
    fontSize: 12,
    letterSpacing: 2,
    color: '#FFFFFF',
  },
});
