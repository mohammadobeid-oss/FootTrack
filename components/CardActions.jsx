import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing } from '../constants/theme';

// The small Edit / Delete row used on record and drill cards.
export default function CardActions({ onEdit, onDelete }) {
  return (
    <View style={styles.row}>
      <Pressable
        onPress={onEdit}
        accessibilityRole="button"
        accessibilityLabel="Edit"
        style={({ pressed }) => [
          styles.action,
          styles.edit,
          pressed && styles.pressed,
        ]}
      >
        <Ionicons name="create-outline" size={16} color={colors.accent} />
        <Text style={styles.editText}>Edit</Text>
      </Pressable>

      <Pressable
        onPress={onDelete}
        accessibilityRole="button"
        accessibilityLabel="Delete"
        style={({ pressed }) => [
          styles.action,
          styles.delete,
          pressed && styles.pressed,
        ]}
      >
        <Ionicons name="trash-outline" size={16} color={colors.danger} />
        <Text style={styles.deleteText}>Delete</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  action: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    flex: 1,
    paddingVertical: spacing.sm,
    borderRadius: radius.sm,
    borderWidth: 1,
  },
  edit: {
    borderColor: 'rgba(22, 199, 132, 0.3)',
    backgroundColor: 'rgba(22, 199, 132, 0.08)',
  },
  delete: {
    borderColor: 'rgba(239, 68, 68, 0.3)',
    backgroundColor: 'rgba(239, 68, 68, 0.08)',
  },
  editText: {
    color: colors.accent,
    fontSize: 13,
    fontWeight: '700',
  },
  deleteText: {
    color: colors.danger,
    fontSize: 13,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.75,
  },
});
