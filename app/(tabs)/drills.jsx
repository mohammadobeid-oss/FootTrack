import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useRef, useState } from 'react';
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
import DrillCard from '../../components/DrillCard';
import EmptyState from '../../components/EmptyState';
import FormField from '../../components/FormField';
import MessageBanner from '../../components/MessageBanner';
import Screen from '../../components/Screen';
import { DIFFICULTIES, POSITIONS } from '../../constants/options';
import { colors, radius, spacing } from '../../constants/theme';
import {
  addDrill,
  deleteDrill,
  getDrills,
  updateDrill,
} from '../../firebase/drills';
import {
  isFirebaseConfigured,
  observeAnonymousUser,
} from '../../firebase/firebase';

// TAB 3 - CRUD for drills in Firestore (a different database from SQLite).
function createEmptyForm() {
  return {
    name: '',
    position: 'All Positions',
    difficulty: 'Beginner',
    equipment: '',
    instructions: '',
  };
}

function validateForm(form) {
  if (!form.name.trim()) {
    return 'Please enter a drill name.';
  }

  if (!form.instructions.trim()) {
    return 'Please add short instructions for the drill.';
  }

  return '';
}

export default function DrillLibraryScreen() {
  const [user, setUser] = useState(null);
  const [drills, setDrills] = useState([]);
  const [loading, setLoading] = useState(isFirebaseConfigured);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const [form, setForm] = useState(createEmptyForm);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState(null);
  const [saving, setSaving] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const scrollRef = useRef(null);

  // Connect Firebase, sign in anonymously if needed, then load this user's drills.
  useEffect(() => {
    if (!isFirebaseConfigured) {
      setLoading(false);
      return undefined;
    }

    let active = true;
    setLoading(true);
    setError('');

    const unsubscribe = observeAnonymousUser(
      async (currentUser) => {
        if (!active) {
          return;
        }

        setUser(currentUser);

        try {
          const list = await getDrills(currentUser.uid);

          if (!active) {
            return;
          }

          setDrills(list);
          setError('');
        } catch (loadError) {
          console.log('Could not load drills:', loadError);

          if (active) {
            setError(
              'Could not load drills from Firestore. Check your connection and Firestore rules.'
            );
          }
        } finally {
          if (active) {
            setLoading(false);
          }
        }
      },
      (authError) => {
        console.log('Firebase authentication error:', authError);

        if (active) {
          setError(
            'Could not connect to Firebase. Check firebase/config.js and your internet connection.'
          );
          setLoading(false);
        }
      }
    );

    return () => {
      active = false;
      unsubscribe();
    };
  }, [reloadKey]);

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

  function handleEdit(drill) {
    setEditingId(drill.id);
    setForm({
      name: drill.name || '',
      position: drill.position || 'All Positions',
      difficulty: drill.difficulty || 'Beginner',
      equipment: drill.equipment || '',
      instructions: drill.instructions || '',
    });
    setMessage(null);
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  }

  async function refreshDrills(uid) {
    try {
      const list = await getDrills(uid);
      setDrills(list);
      setError('');
    } catch (loadError) {
      console.log('Could not refresh drills:', loadError);
      setError('Could not refresh the drill list.');
    }
  }

  async function handleSave() {
    if (!user) {
      setMessage({
        type: 'error',
        text: 'Still connecting to Firebase. Please try again in a moment.',
      });
      return;
    }

    const validationError = validateForm(form);

    if (validationError) {
      setMessage({ type: 'error', text: validationError });
      scrollRef.current?.scrollTo({ y: 0, animated: true });
      return;
    }

    setSaving(true);

    try {
      const drill = {
        name: form.name.trim(),
        position: form.position,
        difficulty: form.difficulty,
        equipment: form.equipment.trim(),
        instructions: form.instructions.trim(),
      };

      if (editingId !== null) {
        await updateDrill(editingId, drill);
        setMessage({ type: 'success', text: 'Drill updated.' });
      } else {
        await addDrill(user.uid, drill);
        setMessage({ type: 'success', text: 'Drill added to Firestore.' });
      }

      resetForm();
      await refreshDrills(user.uid);
      scrollRef.current?.scrollTo({ y: 0, animated: true });
    } catch (saveError) {
      console.log('Could not save drill:', saveError);
      setMessage({
        type: 'error',
        text: 'Could not save the drill. Check your connection and Firestore rules.',
      });
      scrollRef.current?.scrollTo({ y: 0, animated: true });
    } finally {
      setSaving(false);
    }
  }

  function confirmDelete(drill) {
    setPendingDelete(drill);
  }

  async function handleDelete() {
    if (!pendingDelete) {
      return;
    }

    setDeleting(true);

    try {
      await deleteDrill(pendingDelete.id);

      if (editingId === pendingDelete.id) {
        resetForm();
      }

      if (user) {
        await refreshDrills(user.uid);
      }

      setMessage({ type: 'success', text: 'Drill deleted.' });
      scrollRef.current?.scrollTo({ y: 0, animated: true });
    } catch (deleteError) {
      console.log('Could not delete drill:', deleteError);
      setMessage({
        type: 'error',
        text: 'Could not delete the drill. Please try again.',
      });
      scrollRef.current?.scrollTo({ y: 0, animated: true });
    } finally {
      setDeleting(false);
      setPendingDelete(null);
    }
  }

  if (!isFirebaseConfigured) {
    return (
      <Screen
        title="Drill Library"
        subtitle="Football drills stored in the cloud."
      >
        <View style={styles.setupCard}>
          <View style={styles.setupIcon}>
            <Ionicons
              name="cloud-offline-outline"
              size={28}
              color={colors.warning}
            />
          </View>
          <Text style={styles.setupTitle}>Firebase is not configured yet</Text>
          <Text style={styles.setupText}>
            Open the file firebase/config.js and paste your Firebase web app
            configuration. Then reload the app.
          </Text>
          <Text style={styles.setupHint}>
            The SQLite tabs, Dashboard and Gear Snap work without Firebase.
          </Text>
        </View>
      </Screen>
    );
  }

  return (
    <Screen
      title="Drill Library"
      subtitle="Football drills stored in the cloud."
      scrollRef={scrollRef}
    >
      <MessageBanner message={message} onClose={() => setMessage(null)} />

      {error ? (
        <>
          <MessageBanner message={{ type: 'error', text: error }} />
          <AppButton
            title="Try Again"
            icon="refresh"
            variant="secondary"
            onPress={() => setReloadKey((key) => key + 1)}
            style={styles.retryButton}
          />
        </>
      ) : null}

      {loading ? (
        <View style={styles.loadingCard}>
          <ActivityIndicator size="large" color={colors.accent} />
          <Text style={styles.loadingText}>Connecting to Firebase...</Text>
        </View>
      ) : user ? (
        <>
          <View style={styles.formCard}>
            <View style={styles.formHeader}>
              <View style={styles.formHeaderText}>
                <Text style={styles.formTitle}>
                  {editingId !== null ? 'Edit Drill' : 'New Drill'}
                </Text>
                <Text style={styles.formSubtitle}>
                  {editingId !== null
                    ? 'Change the details, then save.'
                    : 'Share a drill with your training plan.'}
                </Text>
              </View>

              {editingId !== null ? (
                <Pressable onPress={handleCancel} accessibilityRole="button">
                  <Text style={styles.cancelLink}>Cancel</Text>
                </Pressable>
              ) : null}
            </View>

            <FormField
              label="Drill Name"
              value={form.name}
              onChangeText={(value) => updateField('name', value)}
              placeholder="e.g. Cone dribbling slalom"
              required
              maxLength={80}
            />

            <ChipGroup
              label="Position"
              options={POSITIONS}
              value={form.position}
              onChange={(value) => updateField('position', value)}
            />

            <ChipGroup
              label="Difficulty"
              options={DIFFICULTIES}
              value={form.difficulty}
              onChange={(value) => updateField('difficulty', value)}
            />

            <FormField
              label="Equipment"
              value={form.equipment}
              onChangeText={(value) => updateField('equipment', value)}
              placeholder="e.g. 6 cones and 2 balls"
              maxLength={120}
            />

            <FormField
              label="Instructions"
              value={form.instructions}
              onChangeText={(value) => updateField('instructions', value)}
              placeholder="Describe how the drill works..."
              multiline
              required
              maxLength={500}
            />

            <AppButton
              title={editingId !== null ? 'Update Drill' : 'Add Drill'}
              icon={editingId !== null ? 'save-outline' : 'add'}
              onPress={handleSave}
              loading={saving}
            />
          </View>

          <View style={styles.sectionRow}>
            <Text style={styles.sectionTitle}>Saved Drills</Text>
            <Text style={styles.count}>{drills.length} total</Text>
          </View>

          {drills.length === 0 ? (
            <EmptyState
              icon="football-outline"
              title="No drills yet"
              message="Add your first football drill using the form above."
            />
          ) : (
            drills.map((drill) => (
              <DrillCard
                key={drill.id}
                drill={drill}
                onEdit={() => handleEdit(drill)}
                onDelete={() => confirmDelete(drill)}
              />
            ))
          )}

          <View style={styles.accountRow}>
            <Ionicons
              name="shield-checkmark-outline"
              size={14}
              color={colors.muted}
            />
            <Text style={styles.accountText}>
              Anonymous account · ID {user.uid.slice(0, 8)}
            </Text>
          </View>
        </>
      ) : null}

      <ConfirmDialog
        visible={pendingDelete !== null}
        title="Delete drill?"
        message={
          pendingDelete
            ? `"${pendingDelete.name}" will be removed from Firestore.`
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
  setupCard: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.35)',
    borderRadius: radius.lg,
    padding: spacing.xl,
    alignItems: 'center',
  },
  setupIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(245, 158, 11, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  setupTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '700',
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  setupText: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
  },
  setupHint: {
    color: colors.muted,
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
    marginTop: spacing.md,
    opacity: 0.8,
  },
  loadingCard: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    paddingVertical: spacing.xl * 2,
    alignItems: 'center',
  },
  loadingText: {
    color: colors.muted,
    fontSize: 13,
    marginTop: spacing.md,
  },
  retryButton: {
    marginBottom: spacing.lg,
  },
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
  accountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: spacing.sm,
  },
  accountText: {
    color: colors.muted,
    fontSize: 11,
  },
});
