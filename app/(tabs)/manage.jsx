import { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import AppButton from '../../components/AppButton';
import ChipGroup from '../../components/ChipGroup';
import ConfirmDialog from '../../components/ConfirmDialog';
import EmptyState from '../../components/EmptyState';
import FormField from '../../components/FormField';
import MessageBanner from '../../components/MessageBanner';
import RecordCard from '../../components/RecordCard';
import Screen from '../../components/Screen';
import { INTENSITIES, TRAINING_TYPES } from '../../constants/options';
import { colors, radius, spacing } from '../../constants/theme';
import { useRecords } from '../../context/RecordsContext';
import {
  addSession,
  deleteSession,
  updateSession,
} from '../../database/db';
import { isValidDate, todayString } from '../../utils/date';

// TAB 2 - CREATE, UPDATE and DELETE for the SQLite training sessions.
function createEmptyForm() {
  return {
    title: '',
    date: todayString(),
    duration: '',
    type: 'Ball Control',
    intensity: 'Medium',
    notes: '',
  };
}

function validateForm(form) {
  if (!form.title.trim()) {
    return 'Please enter a training title.';
  }

  if (!isValidDate(form.date.trim())) {
    return 'Please enter a valid date in YYYY-MM-DD format.';
  }

  const duration = Number(form.duration);

  if (
    !form.duration.trim() ||
    !Number.isFinite(duration) ||
    duration <= 0 ||
    !Number.isInteger(duration)
  ) {
    return 'Duration must be a positive whole number of minutes.';
  }

  return '';
}

export default function ManageRecordsScreen() {
  const { records, loading, error, refresh } = useRecords();
  const scrollRef = useRef(null);

  const [form, setForm] = useState(createEmptyForm);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState(null);
  const [saving, setSaving] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function resetForm() {
    setForm(createEmptyForm());
    setEditingId(null);
  }

  function handleCancel() {
    resetForm();
    setMessage(null);
  }

  function handleEdit(record) {
    setEditingId(record.id);
    setForm({
      title: record.title,
      date: record.date,
      duration: String(record.duration),
      type: record.type,
      intensity: record.intensity,
      notes: record.notes || '',
    });
    setMessage(null);
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  }

  async function handleSave() {
    const validationError = validateForm(form);

    if (validationError) {
      setMessage({ type: 'error', text: validationError });
      scrollRef.current?.scrollTo({ y: 0, animated: true });
      return;
    }

    setSaving(true);

    try {
      const session = {
        title: form.title.trim(),
        date: form.date.trim(),
        duration: Number(form.duration),
        type: form.type,
        intensity: form.intensity,
        notes: form.notes.trim(),
      };

      if (editingId !== null) {
        await updateSession(editingId, session);
        setMessage({ type: 'success', text: 'Session updated.' });
      } else {
        await addSession(session);
        setMessage({ type: 'success', text: 'Session saved.' });
      }

      resetForm();
      await refresh();
      scrollRef.current?.scrollTo({ y: 0, animated: true });
    } catch (saveError) {
      console.log('Could not save session:', saveError);
      setMessage({
        type: 'error',
        text: 'Could not save the session. Please try again.',
      });
      scrollRef.current?.scrollTo({ y: 0, animated: true });
    } finally {
      setSaving(false);
    }
  }

  function confirmDelete(record) {
    setPendingDelete(record);
  }

  async function handleDelete() {
    if (!pendingDelete) {
      return;
    }

    setDeleting(true);

    try {
      await deleteSession(pendingDelete.id);

      if (editingId === pendingDelete.id) {
        resetForm();
      }

      await refresh();
      setMessage({ type: 'success', text: 'Session deleted.' });
      scrollRef.current?.scrollTo({ y: 0, animated: true });
    } catch (deleteError) {
      console.log('Could not delete session:', deleteError);
      setMessage({
        type: 'error',
        text: 'Could not delete the session. Please try again.',
      });
      scrollRef.current?.scrollTo({ y: 0, animated: true });
    } finally {
      setDeleting(false);
      setPendingDelete(null);
    }
  }

  return (
    <Screen
      title="Manage Records"
      subtitle="Add, edit or delete a training session."
      scrollRef={scrollRef}
    >
      <MessageBanner message={message} onClose={() => setMessage(null)} />

      <View style={styles.formCard}>
        <View style={styles.formHeader}>
          <View style={styles.formHeaderText}>
            <Text style={styles.formTitle}>
              {editingId !== null ? 'Edit Session' : 'New Session'}
            </Text>
            <Text style={styles.formSubtitle}>
              {editingId !== null
                ? 'Change the details, then save.'
                : 'Log your training for the day.'}
            </Text>
          </View>

          {editingId !== null ? (
            <Pressable onPress={handleCancel} accessibilityRole="button">
              <Text style={styles.cancelLink}>Cancel</Text>
            </Pressable>
          ) : null}
        </View>

        <FormField
          label="Title"
          value={form.title}
          onChangeText={(value) => updateField('title', value)}
          placeholder="e.g. Evening shooting practice"
          required
          maxLength={80}
        />

        <FormField
          label="Date"
          value={form.date}
          onChangeText={(value) => updateField('date', value)}
          placeholder="YYYY-MM-DD"
          autoCapitalize="none"
          required
          maxLength={10}
        />

        <FormField
          label="Duration (minutes)"
          value={form.duration}
          onChangeText={(value) => updateField('duration', value)}
          placeholder="e.g. 60"
          keyboardType="number-pad"
          required
          maxLength={4}
        />

        <ChipGroup
          label="Training Type"
          options={TRAINING_TYPES}
          value={form.type}
          onChange={(value) => updateField('type', value)}
          required
        />

        <ChipGroup
          label="Intensity"
          options={INTENSITIES}
          value={form.intensity}
          onChange={(value) => updateField('intensity', value)}
          required
        />

        <FormField
          label="Notes (optional)"
          value={form.notes}
          onChangeText={(value) => updateField('notes', value)}
          placeholder="What went well? What to improve?"
          multiline
          maxLength={300}
        />

        <AppButton
          title={editingId !== null ? 'Update Session' : 'Add Session'}
          icon={editingId !== null ? 'save-outline' : 'add'}
          onPress={handleSave}
          loading={saving}
        />
      </View>

      {error ? (
        <>
          <MessageBanner message={{ type: 'error', text: error }} />
          <AppButton
            title="Reload Records"
            icon="refresh"
            variant="secondary"
            onPress={refresh}
            style={styles.retryButton}
          />
        </>
      ) : null}

      <View style={styles.sectionRow}>
        <Text style={styles.sectionTitle}>Saved Sessions</Text>
        <Text style={styles.count}>{records.length} total</Text>
      </View>

      {loading ? (
        <ActivityIndicator
          size="large"
          color={colors.accent}
          style={styles.loader}
        />
      ) : records.length === 0 ? (
        <EmptyState
          title="Nothing saved yet"
          message="Fill in the form above and tap Add Session. The record is stored in SQLite on this phone."
        />
      ) : (
        records.map((record) => (
          <RecordCard
            key={record.id}
            record={record}
            onEdit={() => handleEdit(record)}
            onDelete={() => confirmDelete(record)}
          />
        ))
      )}

      <ConfirmDialog
        visible={pendingDelete !== null}
        title="Delete session?"
        message={
          pendingDelete
            ? `"${pendingDelete.title}" will be removed from this device.`
            : ''
        }
        confirmLabel="Delete"
        onConfirm={handleDelete}
        onCancel={() => setPendingDelete(null)}
        busy={deleting}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  formCard: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.xl,
  },
  formHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  formHeaderText: {
    flex: 1,
  },
  formTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '700',
  },
  formSubtitle: {
    color: colors.muted,
    fontSize: 13,
    marginTop: 3,
  },
  cancelLink: {
    color: colors.accent,
    fontSize: 14,
    fontWeight: '700',
    paddingTop: 2,
  },
  retryButton: {
    marginBottom: spacing.lg,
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
  loader: {
    paddingVertical: spacing.xl,
  },
});
