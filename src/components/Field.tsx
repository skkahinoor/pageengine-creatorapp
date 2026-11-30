import { Feather } from '@expo/vector-icons';
import { useState, type ComponentRef, type Ref } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';

import { COLORS, FONT } from '../theme';

type Props = TextInputProps & {
  label: string;
  icon: keyof typeof Feather.glyphMap;
  color: string;
  error?: string;
  password?: boolean;
  ref?: Ref<ComponentRef<typeof TextInput>>;
};

export function Field({ label, icon, color, error, password, ref, ...input }: Props) {
  const [focused, setFocused] = useState(false);
  const [visible, setVisible] = useState(false);

  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.box, focused && { borderColor: color }, !!error && { borderColor: COLORS.danger }]}>
        <Feather name={icon} size={18} color={focused ? color : COLORS.placeholder} />
        <TextInput
          ref={ref}
          {...input}
          accessibilityLabel={label}
          style={styles.input}
          placeholderTextColor={COLORS.placeholder}
          secureTextEntry={password && !visible}
          autoCapitalize="none"
          autoCorrect={false}
          selectionColor={color}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
        />
        {password && (
          <Pressable
            onPress={() => setVisible((v) => !v)}
            style={styles.eye}
            accessibilityRole="button"
            accessibilityLabel={visible ? 'Hide password' : 'Show password'}>
            <Feather name={visible ? 'eye-off' : 'eye'} size={20} color={COLORS.muted} />
          </Pressable>
        )}
      </View>
      {!!error && (
        <Text style={styles.error} accessibilityLiveRegion="polite">
          {error}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 6 },
  label: { fontFamily: FONT.bold, fontSize: 14, color: COLORS.ink },
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 52,
    paddingLeft: 14,
    borderWidth: 2,
    borderColor: COLORS.border,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
  },
  input: { flex: 1, minHeight: 48, paddingRight: 12, fontFamily: FONT.regular, fontSize: 16, color: COLORS.ink },
  eye: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  error: { fontFamily: FONT.semibold, fontSize: 13, lineHeight: 18, color: COLORS.danger },
});
