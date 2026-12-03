import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, Text, View } from 'react-native';
import CardActions from './CardActions';
import { difficultyColors } from '../constants/options';
import { colors, radius, spacing } from '../constants/theme';

// Shows one Firestore drill.
export default function DrillCard({ drill, onEdit, onDelete }) {
  const badge =
    difficultyColors[drill.difficulty] || {
      text: colors.muted,
      background: colors.cardLight,
    };

  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <Text style={styles.title} numberOfLines={2}>
          {drill.name}
        </Text>
        <View style={[styles.badge, { backgroundColor: badge.background }]}>
          <Text style={[styles.badgeText, { color: badge.text }]}>
            {drill.difficulty}
          </Text>
        </View>
      </View>

      <View style={styles.positionRow}>
        <Ionicons name="shield-outline" size={14} color={colors.accent} />
        <Text style={styles.positionText}>{drill.position}</Text>
      </View>

      {drill.equipment ? (
        <View style={styles.equipmentRow}>
          <Ionicons name="construct-outline" size={14} color={colors.muted} />
          <Text style={styles.equipmentText}>{drill.equipment}</Text>
        </View>
      ) : null}

      <Text style={styles.instructions} numberOfLines={4}>
        {drill.instructions}
      </Text>

      {onEdit && onDelete ? (
        <CardActions onEdit={onEdit} onDelete={onDelete} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  title: {
    flex: 1,
    color: colors.text,
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 22,
  },
  badge: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: radius.sm,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  positionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: spacing.sm,
  },
  positionText: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '600',
  },
  equipmentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: spacing.sm,
  },
  equipmentText: {
    flex: 1,
    color: colors.muted,
    fontSize: 13,
  },
  instructions: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 19,
    marginTop: spacing.md,
  },
});
