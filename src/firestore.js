import {
  doc,
  setDoc,
  getDoc,
  updateDoc,
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  query,
  orderBy,
} from "firebase/firestore";
import { db } from "./firebase.js";

export function createUserDocument(user, photoURL) {
  return setDoc(doc(db, "users", user.uid), {
    email: user.email,
    photoURL: photoURL,
    createdAt: new Date().toISOString(),
  });
}

export async function getUserDocument(uid) {
  const result = await getDoc(doc(db, "users", uid));
  return result.exists() ? result.data() : null;
}

export function addNote(uid, text) {
  return addDoc(collection(db, "users", uid, "notes"), {
    text: text,
    createdAt: new Date().toISOString(),
  });
}

export async function getNotes(uid) {
  const notesQuery = query(
    collection(db, "users", uid, "notes"),
    orderBy("createdAt", "desc")
  );
  const result = await getDocs(notesQuery);
  return result.docs.map((noteDocument) => ({
    id: noteDocument.id,
    ...noteDocument.data(),
  }));
}

export function updateNote(uid, noteId, text) {
  return updateDoc(doc(db, "users", uid, "notes", noteId), {
    text: text,
  });
}

export function deleteNote(uid, noteId) {
  return deleteDoc(doc(db, "users", uid, "notes", noteId));
}
