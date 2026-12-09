// Configuração do Firebase usada pela sincronização.
//
// Estes valores NÃO são senha: o Firebase foi feito para eles ficarem no app.
// Quem protege os dados são as regras do arquivo firestore.rules (cada conta só
// lê e grava os próprios itens) e a lista de domínios autorizados no Firebase.
//
// Para ligar a sincronização em todos os aparelhos de uma vez, troque null pelo
// objeto firebaseConfig do console, por exemplo:
// window.ESTANTE_FIREBASE = { apiKey: "...", authDomain: "...", projectId: "...", appId: "..." };
window.ESTANTE_FIREBASE = {
  apiKey: "AIzaSyDx1tgMRRUU-oYIRvmwpH_iTn5R0FCWOPo",
  authDomain: "estante-ad46f.firebaseapp.com",
  projectId: "estante-ad46f",
  storageBucket: "estante-ad46f.firebasestorage.app",
  messagingSenderId: "1020659351948",
  appId: "1:1020659351948:web:8a90a380a94e1b4e3d16a9"
};
