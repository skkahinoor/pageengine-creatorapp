import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';

import { COLORS, FONT } from '../theme';

type Props = { title: string; color: string; onPress: () => void; loading?: boolean };

/** Chunky button with a hard ledge, matching the website dashboards. */
export function Button({ title, color, onPress, loading }: Props) {
  return (
    <Pressable
      onPress={onPress}
      disabled={loading}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ busy: !!loading, disabled: !!loading }}
      style={({ pressed }) => [styles.button, { backgroundColor: color }, pressed && styles.pressed, loading && { opacity: 0.8 }]}>
      {loading ? <ActivityIndicator color={COLORS.ink} /> : <Text style={styles.text}>{title}</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 54,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderBottomWidth: 6,
    borderColor: COLORS.ink,
    borderRadius: 14,
  },
  pressed: { borderBottomWidth: 2, marginTop: 4 },
  text: { fontFamily: FONT.extrabold, fontSize: 16, color: COLORS.ink },
});
