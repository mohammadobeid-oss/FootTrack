import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db } from './firebase';

// All drills are stored in the "drills" collection in Firestore.
function drillsCollection() {
  if (!db) {
    throw new Error('Firebase is not configured.');
  }
  return collection(db, 'drills');
}

// READ: only the drills that belong to this anonymous user.
// The query filters by ownerId, and the app sorts the results by newest first.
// (Sorting in JavaScript avoids needing a Firestore composite index.)
export async function getDrills(ownerId) {
  const snapshot = await getDocs(
    query(drillsCollection(), where('ownerId', '==', ownerId))
  );

  return snapshot.docs
    .map((document) => ({ id: document.id, ...document.data() }))
    .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
}

// CREATE: Firestore creates the document ID, and ownerId links it to the user.
export async function addDrill(ownerId, drill) {
  const document = await addDoc(drillsCollection(), {
    ...drill,
    ownerId,
    createdAt: Date.now(),
  });

  return document.id;
}

// UPDATE: the document ID identifies the exact drill to change.
export async function updateDrill(id, drill) {
  await updateDoc(doc(db, 'drills', id), drill);
}

// DELETE: the document ID identifies the exact drill to remove.
export async function deleteDrill(id) {
  await deleteDoc(doc(db, 'drills', id));
}
