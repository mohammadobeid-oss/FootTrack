import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import AppButton from '../../components/AppButton';
import EmptyState from '../../components/EmptyState';
import MessageBanner from '../../components/MessageBanner';
import RecordCard from '../../components/RecordCard';
import Screen from '../../components/Screen';
import { colors, spacing } from '../../constants/theme';
import { useRecords } from '../../context/RecordsContext';

// TAB 1 - READ ONLY view of the SQLite training sessions.
export default function MyRecordsScreen() {
  const { records, loading, error, refresh } = useRecords();

  return (
    <Screen title="My Records" subtitle="Train smarter. Play better.">
      {loading ? (
        <View style={styles.loading}>
          <ActivityIndicator size="large" color={colors.accent} />
          <Text style={styles.loadingText}>Loading your sessions...</Text>
        </View>
      ) : error ? (
        <>
          <MessageBanner message={{ type: 'error', text: error }} />
          <AppButton
            title="Try Again"
            icon="refresh"
            variant="secondary"
            onPress={refresh}
          />
        </>
      ) : records.length === 0 ? (
        <EmptyState
          title="No training sessions yet"
          message="Open the Manage Records tab to add your first football session."
        />
      ) : (
        <>
          <View style={styles.sectionRow}>
            <Text style={styles.sectionTitle}>All Sessions</Text>
            <Text style={styles.count}>{records.length} total</Text>
          </View>

          {records.map((record) => (
            <RecordCard key={record.id} record={record} />
          ))}
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  loading: {
    alignItems: 'center',
    paddingVertical: spacing.xl * 2,
  },
  loadingText: {
    color: colors.muted,
    fontSize: 13,
    marginTop: spacing.md,
  },
  sectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '700',
  },
  count: {
    color: colors.muted,
    fontSize: 13,
  },
});
