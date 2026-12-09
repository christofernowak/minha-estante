// Configuração do Firebase usada pela sincronização.
//
// Estes valores NÃO são senha: o Firebase foi feito para eles ficarem no app.
// Quem protege os dados são as regras do arquivo firestore.rules (cada conta só
// lê e grava os próprios itens) e a lista de domínios autorizados no Firebase.
//
// Para ligar a sincronização em todos os aparelhos de uma vez, troque null pelo
// objeto firebaseConfig do console, por exemplo:
// window.ESTANTE_FIREBASE = { apiKey: "...", authDomain: "...", projectId: "...", appId: "..." };
// Enquanto estiver null, dá para colar a configuração no próprio app (Mais → Sincronizar).
window.ESTANTE_FIREBASE = null;
