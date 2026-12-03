import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing } from '../constants/theme';

// Small green/red message shown after a save, update, delete or error.
export default function MessageBanner({ message, onClose }) {
  if (!message) {
    return null;
  }

  const isError = message.type === 'error';
  const tint = isError ? colors.danger : colors.success;
  const background = isError
    ? 'rgba(239, 68, 68, 0.12)'
    : 'rgba(22, 199, 132, 0.12)';

  return (
    <View style={[styles.banner, { backgroundColor: background }]}>
      <Ionicons
        name={isError ? 'alert-circle' : 'checkmark-circle'}
        size={18}
        color={tint}
      />
      <Text style={[styles.text, { color: tint }]}>{message.text}</Text>

      {onClose ? (
        <Pressable
          onPress={onClose}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Dismiss message"
        >
          <Ionicons name="close" size={16} color={tint} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg - 2,
    borderRadius: radius.md,
    marginBottom: spacing.lg,
  },
  text: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 18,
  },
});
