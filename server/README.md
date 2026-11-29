# API do Nails Academy

API REST com Express, TypeScript e SQLite (`better-sqlite3`).

## Execução

```sh
npm run server
```

Para reiniciar ao editar o backend, use `npm run server:dev`. Para iniciar o site junto com a API, use `npm start` na raiz do projeto.

O banco `server/data/nails.db` é criado e preenchido na primeira execução. `npm run db:seed` preenche apenas tabelas de catálogo vazias; não apaga contatos, agendamentos ou alterações existentes.

## Configuração

| Variável        | Uso                                                      |
| --------------- | -------------------------------------------------------- |
| `PORT`          | Porta da API; padrão 3001                                |
| `ADMIN_TOKEN`   | Token Bearer de acesso ao painel                         |
| `NAILS_DB_PATH` | Caminho alternativo do SQLite; os testes usam `:memory:` |

As variáveis vêm do processo. O arquivo `.env.example` mostra exemplos, mas `.env` não é carregado automaticamente. No PowerShell:

```powershell
$env:ADMIN_TOKEN = 'seu-token'
npm start
```

Existe um token de desenvolvimento em `server/auth.ts`. Substitua-o por configuração de ambiente antes de publicar.

## Rotas

Todas usam o prefixo `/api` e retornam JSON, exceto exclusões bem-sucedidas (`204`).

| Método e caminho                                                | Autenticação | Uso                               |
| --------------------------------------------------------------- | ------------ | --------------------------------- |
| `GET /health`                                                   | Pública      | Estado e versão da API            |
| `GET /services`                                                 | Pública      | Serviços                          |
| `GET /colors`                                                   | Pública      | Cores                             |
| `GET /styles`                                                   | Pública      | Formatos de unhas                 |
| `GET /testimonials`                                             | Pública      | Depoimentos                       |
| `POST /bookings`                                                | Pública      | Registra um pedido de agendamento |
| `POST /contacts`                                                | Pública      | Registra uma mensagem             |
| `GET /admin/bookings`                                           | Bearer       | Lista agendamentos                |
| `PATCH /admin/bookings/:id`                                     | Bearer       | Atualiza o status                 |
| `GET /admin/contacts`                                           | Bearer       | Lista mensagens                   |
| `GET/POST /admin/{services,colors,styles,testimonials}`         | Bearer       | Lista ou cria conteúdo            |
| `PATCH/DELETE /admin/{services,colors,styles,testimonials}/:id` | Bearer       | Atualiza ou exclui conteúdo       |

O site público usa WhatsApp para atendimento; os endpoints de criação de contatos e agendamentos continuam disponíveis para integrações.

## Validação

- Agendamento: nome, telefone e serviço preenchidos; data no formato `YYYY-MM-DD`; hora `HH:MM`; observações opcionais.
- Contato: nome, telefone e mensagem preenchidos.
- Serviço: nome, descrição e preço preenchidos; duração inteira positiva.
- Cor: nome e descrição preenchidos; hexadecimal `#RRGGBB`; imagem como texto ou `null`.
- Formato: nome e descrição preenchidos; imagem como texto ou `null`.
- Depoimento: autor e texto preenchidos; nota inteira de 1 a 5.
- Status de agendamento: `pending`, `confirmed`, `cancelled` ou `completed`.

Erros seguem `{ "error": "mensagem" }`, com status `400`, `401`, `404` ou `500`.

## Testes

`npm test` inicia a API em uma porta disponível, com SQLite em memória e token exclusivo de teste. Os dados locais não são alterados. `npm run build` verifica os tipos do frontend e do backend.
