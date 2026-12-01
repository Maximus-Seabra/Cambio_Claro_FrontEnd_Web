# Câmbio Claro – Aplicação Web

Interface Web (HTML, CSS e JavaScript puro) do projeto **Câmbio Claro**. Ela consome a mesma API REST Spring Boot usada pelo aplicativo Android, então tudo o que for cadastrado em uma plataforma aparece na outra.

Repositório da API: _colocar o link do repositório Cambio_Claro (API)_

## Integrantes

| Nome | RA |
|------|------------------|
| _Guilherme Souza Dos Santos_ | _172511565_ |
| _Cauã Dolatto Grinfelder_ | _1725110677_ |
| _Caio Luan de Camargo_ | _172514862_ |
| _Maximus Seabra Toledo_ | _1725110650_ |

## Tecnologias

- HTML5, CSS3 e JavaScript (ES2020), sem frameworks e sem dependências
- `fetch` para comunicação HTTP com a API (GET, POST, PUT e DELETE)
- Interface responsiva (a tabela vira lista de cartões no celular) e com foco em acessibilidade

## Como executar

1. **Suba a API** (veja o README do repositório da API): MySQL ligado e `mvn spring-boot:run`. Ela deve responder em `http://localhost:8080`.
2. **Abra a aplicação Web**, de uma destas formas:
   - Dê dois cliques em `index.html`; ou
   - Rode um servidor local na pasta do projeto (recomendado):
     ```
     python -m http.server 5500
     ```
     e acesse `http://localhost:5500`.
3. Se a API estiver em outro endereço, altere `API_BASE_URL` em `js/config.js`.

**Primeiro uso:** cadastre um usuário e ao menos uma cotação por moeda (menu Cotações) antes de fazer simulações.

## Funcionalidades

| Requisito | Onde |
|-----------|------|
| Página inicial / dashboard | Início: totais, cotações mais recentes e últimas simulações |
| Navegação entre funcionalidades | Menu lateral (no celular, botão ☰) |
| Listagens | Uma tela por entidade, com busca |
| Detalhe do registro | Botão **Ver** |
| Cadastro | Botão **Novo cadastro** (formulário em janela) |
| Edição | Botão **Editar** |
| Exclusão | Botão **Excluir**, com confirmação |
| Mensagens de confirmação, sucesso e erro | Janela de confirmação, avisos verdes/vermelhos e erros por campo vindos da API |

Entidades: Usuários, Moedas, Cotações, Simulações, Metas de viagem e Aprenda sobre câmbio (artigos).

## Estrutura

```
index.html
css/style.css        estilos e layout responsivo
js/config.js         endereço da API
js/api.js            requisições HTTP e tratamento de erros
js/entities.js       descrição das entidades (campos, colunas, formatação)
js/ui.js             utilitários: elementos, formatação, toasts, modais
js/app.js            rotas, telas e operações CRUD
```

As telas de lista, detalhe e formulário são geradas a partir de `js/entities.js`; para ajustar um campo, edite apenas lá.

## Usabilidade e acessibilidade

- Mesmo padrão visual em todas as telas e feedback para toda operação.
- Prevenção de erros: confirmação antes de excluir, campos obrigatórios marcados, bloqueio do formulário se faltar cadastro de que ele depende.
- Tratamento de erros: API fora do ar (com botão "Tentar novamente"), validação do servidor exibida junto ao campo.
- Rótulos associados aos campos, navegação por teclado, foco visível, link "Pular para o conteúdo" e `aria-live` nas mensagens.
