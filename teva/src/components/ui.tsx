import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { ComponentProps, ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { useColors } from '../lib/prefs';
import { fonts, minTouch, radius } from '../lib/theme';

export type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

export function Icon({ name, size = 24, color }: { name: IconName; size?: number; color?: string }) {
  const c = useColors();
  return <MaterialCommunityIcons name={name} size={size} color={color ?? c.text} />;
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const c = useColors();
  return (
    <View style={[{ backgroundColor: c.card, borderColor: c.line, borderWidth: 1, borderRadius: radius.card, padding: 16 }, style]}>
      {children}
    </View>
  );
}

type TextProps = { children: ReactNode; style?: StyleProp<TextStyle>; numberOfLines?: number };

export function T({ children, style, numberOfLines }: TextProps) {
  const c = useColors();
  return (
    <Text numberOfLines={numberOfLines} style={[{ color: c.text, fontFamily: fonts.ui, fontSize: 16, textAlign: 'right', writingDirection: 'rtl' }, style]}>
      {children}
    </Text>
  );
}

export function Muted({ children, style, numberOfLines }: TextProps) {
  const c = useColors();
  return (
    <T numberOfLines={numberOfLines} style={[{ color: c.textMuted, fontSize: 14 }, style]}>
      {children}
    </T>
  );
}

export function H1({ children, style }: TextProps) {
  return <T style={[{ fontFamily: fonts.uiBold, fontSize: 30, lineHeight: 38 }, style]}>{children}</T>;
}

export function SectionTitle({ children }: { children: ReactNode }) {
  return <T style={{ fontFamily: fonts.uiBold, fontSize: 17, marginTop: 24, marginBottom: 12 }}>{children}</T>;
}

export function IconButton({
  name, onPress, label, color, size = 26, style,
}: { name: IconName; onPress: () => void; label: string; color?: string; size?: number; style?: StyleProp<ViewStyle> }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={6}
      style={({ pressed }) => [styles.iconBtn, { opacity: pressed ? 0.6 : 1 }, style]}
    >
      <Icon name={name} size={size} color={color} />
    </Pressable>
  );
}

export function Button({
  title, onPress, variant = 'primary', icon, disabled, style,
}: {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'gold' | 'ghost' | 'danger';
  icon?: IconName;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const c = useColors();
  const bg = { primary: c.active, gold: c.gold, ghost: c.goldSoft, danger: 'transparent' }[variant];
  const fg = { primary: '#FFFFFF', gold: c.onGold, ghost: c.active, danger: c.danger }[variant];
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled }}
      style={({ pressed }) => [
        styles.btn,
        { backgroundColor: bg, opacity: disabled ? 0.45 : pressed ? 0.8 : 1 },
        variant === 'danger' && { borderWidth: 1, borderColor: c.danger },
        style,
      ]}
    >
      {icon && <Icon name={icon} size={20} color={fg} />}
      <Text style={{ color: fg, fontFamily: fonts.uiBold, fontSize: 16 }}>{title}</Text>
    </Pressable>
  );
}

export function Chip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  const c = useColors();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={[
        styles.chip,
        { backgroundColor: selected ? c.active : c.goldSoft, borderColor: selected ? c.active : c.line },
      ]}
    >
      <Text style={{ color: selected ? '#FFFFFF' : c.text, fontFamily: fonts.uiMedium, fontSize: 15 }}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  iconBtn: { minWidth: minTouch, minHeight: minTouch, alignItems: 'center', justifyContent: 'center' },
  btn: {
    minHeight: 52,
    borderRadius: radius.chip,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  chip: {
    minHeight: minTouch,
    paddingHorizontal: 16,
    borderRadius: radius.chip,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
