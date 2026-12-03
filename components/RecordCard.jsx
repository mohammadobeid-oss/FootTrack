import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, Text, View } from 'react-native';
import CardActions from './CardActions';
import { intensityColors } from '../constants/options';
import { colors, radius, spacing } from '../constants/theme';
import { formatDate } from '../utils/date';

// Shows one SQLite training session.
export default function RecordCard({ record, onEdit, onDelete }) {
  const badge =
    intensityColors[record.intensity] || {
      text: colors.muted,
      background: colors.cardLight,
    };

  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <Text style={styles.title} numberOfLines={2}>
          {record.title}
        </Text>
        <View style={[styles.badge, { backgroundColor: badge.background }]}>
          <Text style={[styles.badgeText, { color: badge.text }]}>
            {record.intensity}
          </Text>
        </View>
      </View>

      <View style={styles.metaRow}>
        <View style={styles.metaItem}>
          <Ionicons name="calendar-outline" size={14} color={colors.muted} />
          <Text style={styles.metaText}>{formatDate(record.date)}</Text>
        </View>
        <View style={styles.metaItem}>
          <Ionicons name="time-outline" size={14} color={colors.muted} />
          <Text style={styles.metaText}>{record.duration} min</Text>
        </View>
      </View>

      <View style={styles.typeChip}>
        <Text style={styles.typeText}>{record.type}</Text>
      </View>

      {record.notes ? (
        <Text style={styles.notes} numberOfLines={3}>
          {record.notes}
        </Text>
      ) : null}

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
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.lg,
    marginTop: spacing.sm,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  metaText: {
    color: colors.muted,
    fontSize: 13,
  },
  typeChip: {
    alignSelf: 'flex-start',
    marginTop: spacing.md,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: 'rgba(22, 199, 132, 0.35)',
    backgroundColor: 'rgba(22, 199, 132, 0.08)',
  },
  typeText: {
    color: colors.accent,
    fontSize: 12,
    fontWeight: '600',
  },
  notes: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 19,
    marginTop: spacing.md,
  },
});
