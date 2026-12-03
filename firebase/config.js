export const firebaseConfig = {
  apiKey: "AIzaSyC0Em0Z8smUTGFYt7VR9zNbV2Y73UXUa1U",
  authDomain: "foottrack-3ee77.firebaseapp.com",
  projectId: "foottrack-3ee77",
  storageBucket: "foottrack-3ee77.firebasestorage.app",
  messagingSenderId: "474849022894",
  appId: "1:474849022894:web:1e262e5ca6a4e5279aee3f",
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
  firebaseConfig.authDomain &&
  firebaseConfig.projectId &&
  firebaseConfig.appId
);
