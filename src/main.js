import "./style.css";
import { auth } from "./firebase.js";
import { registerUser, loginUser, logoutUser, observeAuth } from "./auth.js";
import {
  createUserDocument,
  getUserDocument,
  addNote,
  getNotes,
  updateNote,
  deleteNote,
} from "./firestore.js";

const authLogin = document.getElementById("authLogin");
const authRegister = document.getElementById("authRegister");
const appView = document.getElementById("appView");

document.getElementById("goRegister").onclick = () => {
  authLogin.hidden = true;
  authRegister.hidden = false;
};

document.getElementById("goLogin").onclick = () => {
  authRegister.hidden = true;
  authLogin.hidden = false;
};

document.getElementById("btnRegister").onclick = async () => {
  const email = document.getElementById("registerEmail").value.trim();
  const password = document.getElementById("registerPassword").value.trim();
  const photoURL = document.getElementById("registerPhotoURL").value.trim();

  if (!email || !password) {
    showInfo("Preenche email e password.");
    return;
  }
  try {
    const result = await registerUser(email, password);
    await createUserDocument(result.user, photoURL);
    showInfo("Conta criada: " + result.user.email);
  } catch (error) {
    showInfo("Erro no registo: " + error.message);
  }
};

document.getElementById("btnLogin").onclick = async () => {
  const email = document.getElementById("loginEmail").value.trim();
  const password = document.getElementById("loginPassword").value.trim();

  if (!email || !password) {
    showInfo("Preenche email e password.");
    return;
  }
  try {
    await loginUser(email, password);
  } catch (error) {
    showInfo("Erro no login: " + error.message);
  }
};

document.getElementById("btnLogout").onclick = () => {
  logoutUser();
};

document.getElementById("btnAddNote").onclick = async () => {
  const noteInput = document.getElementById("noteInput");
  const text = noteInput.value.trim();
  if (!text) return;
  await addNote(auth.currentUser.uid, text);
  noteInput.value = "";
  renderNotes();
};

document.getElementById("btnReset").onclick = async () => {
  const confirmed = await askConfirm("Apagar todas as notas?");
  if (!confirmed) return;
  const notes = await getNotes(auth.currentUser.uid);
  for (const note of notes) {
    await deleteNote(auth.currentUser.uid, note.id);
  }
  renderNotes();
};

async function renderNotes() {
  const notes = await getNotes(auth.currentUser.uid);
  const notesList = document.getElementById("notesList");
  notesList.innerHTML = "";
  for (const note of notes) {
    const listItem = document.createElement("li");
    listItem.className = "note-item";

    const textSpan = document.createElement("span");
    textSpan.textContent = note.text;

    const editButton = document.createElement("button");
    editButton.textContent = "✎";
    editButton.className = "btn-edit";
    editButton.onclick = () => startEditing(listItem, note);

    const deleteButton = document.createElement("button");
    deleteButton.textContent = "🗑";
    deleteButton.className = "btn-delete";
    deleteButton.onclick = async () => {
      await deleteNote(auth.currentUser.uid, note.id);
      renderNotes();
    };

    listItem.appendChild(textSpan);
    listItem.appendChild(editButton);
    listItem.appendChild(deleteButton);
    notesList.appendChild(listItem);
  }
}

function startEditing(listItem, note) {
  listItem.innerHTML = "";

  const editInput = document.createElement("input");
  editInput.type = "text";
  editInput.value = note.text;

  const saveButton = document.createElement("button");
  saveButton.textContent = "Guardar";
  saveButton.onclick = async () => {
    const newText = editInput.value.trim();
    if (!newText) return;
    await updateNote(auth.currentUser.uid, note.id, newText);
    renderNotes();
  };

  const cancelButton = document.createElement("button");
  cancelButton.textContent = "Cancelar";
  cancelButton.onclick = () => renderNotes();

  listItem.appendChild(editInput);
  listItem.appendChild(saveButton);
  listItem.appendChild(cancelButton);
  editInput.focus();
}

observeAuth(async (user) => {
  if (user) {
    authLogin.hidden = true;
    authRegister.hidden = true;
    appView.hidden = false;

    const userData = await getUserDocument(user.uid);
    document.getElementById("profileEmail").textContent = user.email;
    document.getElementById("profilePhoto").src =
      (userData && userData.photoURL) ||
      "https://www.gravatar.com/avatar/?d=mp&s=200";

    renderNotes();
  } else {
    authLogin.hidden = false;
    authRegister.hidden = true;
    appView.hidden = true;
  }
});

function showInfo(message) {
  const popup = document.getElementById("infoPopup");
  document.getElementById("infoMessage").textContent = message;
  popup.showModal();
  document.getElementById("infoOk").onclick = () => popup.close();
}

function askConfirm(message) {
  const popup = document.getElementById("confirmPopup");
  document.getElementById("confirmMessage").textContent = message;
  popup.showModal();
  return new Promise((resolve) => {
    document.getElementById("confirmOk").onclick = () => popup.close("ok");
    document.getElementById("confirmCancel").onclick = () => popup.close();
    popup.addEventListener(
      "close",
      () => resolve(popup.returnValue === "ok"),
      { once: true }
    );
  });
}
