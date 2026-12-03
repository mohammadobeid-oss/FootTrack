import Ionicons from '@expo/vector-icons/Ionicons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AppButton from '../../components/AppButton';
import MessageBanner from '../../components/MessageBanner';
import Screen from '../../components/Screen';
import { colors, radius, spacing } from '../../constants/theme';
import { useRecords } from '../../context/RecordsContext';

// TAB 4 - two SQLite statistics plus the independent Gear Snap camera.
export default function DashboardScreen() {
  const { stats, loading, error, refresh } = useRecords();
  const insets = useSafeAreaInsets();

  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef(null);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [photo, setPhoto] = useState(null);
  const [taking, setTaking] = useState(false);

  async function openCamera() {
    try {
      let response = permission;

      // Ask only if permission has not already been granted.
      if (!response?.granted) {
        response = await requestPermission();
      }

      if (!response?.granted) {
        Alert.alert(
          'Camera permission needed',
          'Gear Snap needs camera access to take a picture. You can allow it later in your device settings. Nothing else in FootTrack is affected.'
        );
        return;
      }

      setPhoto(null);
      setCameraOpen(true);
    } catch (permissionError) {
      console.log('Camera permission error:', permissionError);
      Alert.alert('Camera unavailable', 'The camera could not be opened.');
    }
  }

  function closeCamera() {
    // FootTrack only keeps the photo URI in state, so closing forgets the preview.
    // Nothing is written to SQLite, Firestore or Firebase Storage.
    setCameraOpen(false);
    setPhoto(null);
  }

  async function takePhoto() {
    if (!cameraRef.current || taking) {
      return;
    }

    setTaking(true);

    try {
      const picture = await cameraRef.current.takePictureAsync({
        quality: 0.5,
      });

      if (picture?.uri) {
        setPhoto(picture.uri);
      }
    } catch (captureError) {
      console.log('Camera capture error:', captureError);
      Alert.alert('Could not take picture', 'Please close the camera and try again.');
    } finally {
      setTaking(false);
    }
  }

  return (
    <Screen title="Dashboard" subtitle="Your training at a glance.">
      {error ? (
        <>
          <MessageBanner message={{ type: 'error', text: error }} />
          <AppButton
            title="Reload Statistics"
            icon="refresh"
            variant="secondary"
            onPress={refresh}
            style={styles.retryButton}
          />
        </>
      ) : null}

      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <View style={styles.statIcon}>
            <Ionicons name="calendar" size={18} color={colors.accent} />
          </View>
          <Text style={styles.statValue}>
            {loading ? '--' : stats.totalSessions}
          </Text>
          <Text style={styles.statLabel}>Total Training Sessions</Text>
        </View>

        <View style={styles.statCard}>
          <View style={styles.statIcon}>
            <Ionicons name="time" size={18} color={colors.accent} />
          </View>
          <Text style={styles.statValue}>
            {loading ? '--' : stats.totalMinutes}
          </Text>
          <Text style={styles.statLabel}>Total Training Minutes</Text>
        </View>
      </View>

      <View style={styles.snapCard}>
        <View style={styles.snapHeader}>
          <View style={styles.snapIcon}>
            <Ionicons name="camera" size={22} color={colors.accent} />
          </View>
          <View style={styles.snapHeaderText}>
            <Text style={styles.snapTitle}>Gear Snap</Text>
            <Text style={styles.snapText}>
              Take a quick photo of your kit. The preview is temporary and
              nothing is saved or uploaded.
            </Text>
          </View>
        </View>

        <AppButton
          title="Gear Snap"
          icon="camera-outline"
          onPress={openCamera}
          style={styles.snapButton}
        />

        <View style={styles.snapNote}>
          <Ionicons name="shield-checkmark-outline" size={14} color={colors.muted} />
          <Text style={styles.snapNoteText}>
            Gear Snap does not touch SQLite or Firestore.
          </Text>
        </View>
      </View>

      <Modal
        visible={cameraOpen}
        animationType="slide"
        onRequestClose={closeCamera}
        statusBarTranslucent
      >
        <View style={styles.cameraScreen}>
          {photo ? (
            <>
              <Image
                source={{ uri: photo }}
                style={styles.photoPreview}
                resizeMode="contain"
              />

              <View
                style={[
                  styles.previewFooter,
                  { paddingBottom: insets.bottom + spacing.xl },
                ]}
              >
                <Text style={styles.previewHint}>Temporary preview</Text>
                <View style={styles.previewButtons}>
                  <AppButton
                    title="Retake"
                    icon="refresh"
                    variant="secondary"
                    onPress={() => setPhoto(null)}
                    style={styles.flexButton}
                  />
                  <AppButton
                    title="Close"
                    icon="close"
                    onPress={closeCamera}
                    style={styles.flexButton}
                  />
                </View>
              </View>
            </>
          ) : (
            <>
              <CameraView
                ref={cameraRef}
                style={StyleSheet.absoluteFill}
                facing="back"
                onMountError={(event) => {
                  Alert.alert(
                    'Camera unavailable',
                    event?.message || 'The camera could not be started.'
                  );
                  closeCamera();
                }}
              />

              <View
                style={[
                  styles.cameraHeader,
                  { paddingTop: insets.top + spacing.md },
                ]}
              >
                <Text style={styles.cameraTitle}>Gear Snap</Text>
                <Pressable
                  onPress={closeCamera}
                  style={styles.cameraClose}
                  hitSlop={12}
                  accessibilityRole="button"
                  accessibilityLabel="Close camera"
                >
                  <Ionicons name="close" size={22} color={colors.text} />
                </Pressable>
              </View>

              <View
                style={[
                  styles.cameraFooter,
                  { paddingBottom: insets.bottom + spacing.xl },
                ]}
              >
                <Pressable
                  onPress={takePhoto}
                  disabled={taking}
                  style={styles.shutter}
                  accessibilityRole="button"
                  accessibilityLabel="Take picture"
                >
                  {taking ? (
                    <ActivityIndicator color={colors.onAccent} />
                  ) : (
                    <View style={styles.shutterInner} />
                  )}
                </Pressable>
                <Text style={styles.cameraHint}>Tap to capture</Text>
              </View>
            </>
          )}
        </View>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  retryButton: {
    marginBottom: spacing.lg,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.lg,
  },
  statIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(22, 199, 132, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  statValue: {
    color: colors.text,
    fontSize: 32,
    fontWeight: '800',
    letterSpacing: -0.8,
  },
  statLabel: {
    color: colors.muted,
    fontSize: 12,
    lineHeight: 16,
    marginTop: 2,
  },
  snapCard: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.lg,
  },
  snapHeader: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  snapIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(22, 199, 132, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  snapHeaderText: {
    flex: 1,
  },
  snapTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 2,
  },
  snapText: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 19,
  },
  snapButton: {
    marginBottom: spacing.md,
  },
  snapNote: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  snapNoteText: {
    color: colors.muted,
    fontSize: 11,
  },
  cameraScreen: {
    flex: 1,
    backgroundColor: '#000000',
  },
  cameraHeader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.md,
    backgroundColor: 'rgba(0, 0, 0, 0.35)',
  },
  cameraTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '700',
  },
  cameraClose: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cameraFooter: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
    paddingTop: spacing.lg,
    backgroundColor: 'rgba(0, 0, 0, 0.35)',
  },
  shutter: {
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 4,
    borderColor: colors.text,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.25)',
  },
  shutterInner: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.accent,
  },
  cameraHint: {
    color: colors.text,
    fontSize: 12,
    marginTop: spacing.sm,
  },
  photoPreview: {
    flex: 1,
    width: '100%',
  },
  previewFooter: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    backgroundColor: '#000000',
  },
  previewHint: {
    color: colors.muted,
    fontSize: 12,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  previewButtons: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  flexButton: {
    flex: 1,
  },
});
