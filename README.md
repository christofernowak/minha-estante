# Minha Estante (PWA)

App instalável para acompanhar livros, filmes, séries e jogos: o que você quer começar e o que já finalizou, com nota e capa.

- Quatro listas por aba: **Quero começar**, **Iniciados** (com % de progresso), **Finalizados** (com nota) e **Larguei** (com o motivo).
- **Sortear o próximo** escolhe ao acaso um item da fila (respeita o filtro de etiqueta).
- **Etiquetas** (plataforma, streaming, gênero) com filtro por aba.
- **Reler / rever / jogar de novo**: guarda o histórico de cada finalização e mostra quantas vezes (2×, 3×…).
- **Tempo para terminar**: dias entre "comecei" e "finalizei", com média por lista.
- **Progresso em unidades reais**: páginas (livros), temporada e episódio (séries, com a lista de episódios do TVmaze), minutos (filmes) e horas (jogos). O total é preenchido sozinho quando a fonte informa; os botões **Atualizar** e **+1 ep** avançam rápido.
- **Escanear ISBN** (aba Livros): lê o código de barras pela câmera no Chrome do Android e preenche título, autor, ano, páginas e capa. Em navegadores sem leitor, dá para digitar o ISBN.
- **Lembretes**: aviso dentro do app quando um item iniciado fica parado ou quando uma meta está atrasada. Com o app instalado no Android, também manda notificação com o app fechado (o sistema confere cerca de uma vez por dia).
- **Sincronização** entre aparelhos com login Google (Firebase). O app continua funcionando offline e envia as mudanças quando a conexão volta. Veja "Ligar a sincronização" abaixo.
- **Agenda das séries**: episódios novos e próximos episódios (TVmaze), selo no card, aviso de temporada nova de séries já terminadas.
- **Histórico com sequência**: cada atualização vira um registro; mostra dias seguidos, recorde, mapa de calor das últimas 20 semanas, números da semana e atividade recente.
- **Metas do ano** por categoria, com anel de progresso e aviso de ritmo.
- **Retrospectiva**: imagem 1080×1920 do ano (totais, nota média, tempo médio, favoritos) para compartilhar ou baixar.
- Capa automática: ao digitar o título, o app busca capas (Open Library e Google Books para livros, iTunes e Wikipedia para filmes, TVmaze e Wikipedia para séries, Wikipedia para jogos). O botão **Buscar capas** completa as que faltam.
- Funciona offline depois do primeiro acesso. A busca de capas precisa de internet.
- Os dados ficam salvos no próprio celular (IndexedDB). Use **Fazer backup** de vez em quando e guarde o arquivo `.json`.
- **Importar** aceita o backup deste app e o da versão "Minha Estante" do claude.ai.

## Publicar no GitHub Pages

1. No GitHub, crie um repositório público chamado `minha-estante`.
2. Envie todos os arquivos desta pasta para a raiz do repositório, incluindo a pasta `icons`. Pelo site: **Add file → Upload files**.
3. Vá em **Settings → Pages**. Em *Source*, escolha **Deploy from a branch**, depois a branch `main` e a pasta `/ (root)`, e clique em **Save**.
4. Em cerca de 1 minuto o app estará em `https://SEU-USUARIO.github.io/minha-estante/`.

## Instalar no celular

- **Android (Chrome):** abra o endereço e toque em **Instalar app**, ou use o menu **⋮ → Instalar app**.
- **iPhone (Safari):** abra o endereço e toque em **Compartilhar → Adicionar à Tela de Início**.

## Ligar a sincronização (uma vez)

1. Em [console.firebase.google.com](https://console.firebase.google.com), crie um projeto.
2. **Authentication → Sign-in method**: ative **Google**.
3. **Authentication → Settings → Authorized domains**: adicione `christofernowak.github.io`.
4. **Firestore Database**: crie o banco (modo produção) e, na aba **Regras**, cole o conteúdo de `firestore.rules` e publique.
5. **Configurações do projeto → Seus apps**: adicione um app Web e copie o `firebaseConfig`.
6. Cole o `firebaseConfig` em `firebase-config.js` (vale para todos os aparelhos) ou no próprio app, em **Mais → Sincronizar**.

Os valores do `firebaseConfig` não são segredo: quem protege os dados são as regras do Firestore (cada conta só acessa `users/{seu-uid}`) e a lista de domínios autorizados.

## Atualizar o app

Depois de alterar qualquer arquivo, aumente a versão em `sw.js` (por exemplo, `estante-v1` → `estante-v2`). Assim o celular baixa a nova versão.

## Arquivos

| Arquivo | Para que serve |
|---|---|
| `index.html` | O app inteiro (tela, estilos e código) |
| `manifest.webmanifest` | Nome, cores e ícones para a instalação |
| `sw.js` | Service worker que permite usar offline |
| `icons/` | Ícones do app (Android, iPhone e versão adaptável) |
