# Mini Projeto Firebase

Aplicação web com autenticação Firebase e CRUD de notas.

## Como correr

1. Instalar dependências:
   ```
   npm install
   ```

2. Preencher a configuração do Firebase em `src/firebase.js` com as credenciais do projeto:
   ```js
   const firebaseConfig = {
     apiKey: "...",
     authDomain: "...",
     projectId: "...",
     storageBucket: "...",
     messagingSenderId: "...",
     appId: "..."
   };
   ```

3. Iniciar o servidor de desenvolvimento:
   ```
   npm run dev
   ```

## Regras do Firestore

No Firebase Console → Firestore Database → Rules:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{uid} {
      allow read, write: if request.auth != null && request.auth.uid == uid;

      match /notes/{noteId} {
        allow read, write: if request.auth != null && request.auth.uid == uid;
      }
    }
  }
}
```

## Estrutura

```
index.html           página principal
src/
  firebase.js        ligação ao Firebase
  auth.js            login / registo / logout
  firestore.js       CRUD das notas e perfil
  main.js            lógica da interface
  style.css          estilos
```

## Funcionalidades

- Registo e login com email/password
- Foto de perfil via URL
- Criar, listar, editar e apagar notas
- Notas ordenadas pelas mais recentes
- Cada utilizador vê apenas as suas próprias notas
- Botão para apagar todas as notas
