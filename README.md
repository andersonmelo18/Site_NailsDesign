# Nails Academy

O Nails Academy é uma aplicação web para apresentar um studio de unhas e facilitar o contato com suas clientes. Pelo site, é possível consultar serviços e valores, conhecer cores e formatos de unhas, ler depoimentos e encontrar o endereço e os horários de atendimento. O agendamento é combinado diretamente pelo WhatsApp.

O projeto foi desenvolvido para a disciplina de **Tecnologia para FrontEnd Avançado**, utilizando React, TypeScript e Vite. A proposta é aplicar os conteúdos da disciplina em uma aplicação funcional, com navegação entre páginas, componentes reutilizáveis e uma interface adaptada para computadores e celulares.

## Integrantes do grupo

- Anderson Melo
- Vitor Rodrigo
- Eduardo Cabral
- Paulo Cesar
- Abraão Eber

## Finalidades do projeto

- Reunir as informações do studio em um lugar de fácil acesso.
- Ajudar as clientes a escolher serviços, cores e formatos antes do atendimento.
- Facilitar o contato pelo WhatsApp e a localização do estabelecimento.
- Exibir as condições atuais do tempo para auxiliar no planejamento da visita.
- Praticar componentização, props, hooks, rotas, consumo de APIs e tratamento de carregamento e erros.

Além das páginas públicas, a aplicação possui um painel para administrar o catálogo. Os dados são fornecidos por uma API própria, construída com Express e SQLite. A integração com a Open-Meteo fornece as informações de clima, e os componentes do MUI são utilizados nos modais e cartões de previsão do tempo.

## Executar

Ambiente usado no desenvolvimento: Node.js 24 e Google Chrome.

```sh
npm install
npm start
```

O comando inicia o frontend e a API. Abra o endereço informado no terminal, normalmente `http://localhost:5173`. A API usa a porta 3001. Na primeira execução, o banco SQLite é criado com o catálogo inicial. Encerre com Ctrl+C.

Para executar separadamente: `npm run server:dev` e `npm run dev:frontend`, em terminais diferentes.

## Comandos

| Comando                | Função                                                                |
| ---------------------- | --------------------------------------------------------------------- |
| `npm run dev`          | Inicia frontend e API, como `npm start`                               |
| `npm run build`        | Verifica TypeScript e gera `dist/`                                    |
| `npm run preview`      | Serve o frontend compilado; a API precisa estar em execução           |
| `npm run lint`         | Verifica regras de código                                             |
| `npm run format`       | Formata os arquivos com Prettier                                      |
| `npm run format:check` | Confere a formatação                                                  |
| `npm test`             | Executa os testes no Chrome em desktop e celular emulado              |
| `npm run db:seed`      | Preenche tabelas de catálogo vazias, preservando registros existentes |

## Páginas

| Rota           | Arquivo em `src/pages` |
| -------------- | ---------------------- |
| `/`            | `Inicio.tsx`           |
| `/sobre`       | `Sobre.tsx`            |
| `/servicos`    | `Servicos.tsx`         |
| `/cores`       | `Cores.tsx`            |
| `/estilos`     | `Estilos.tsx`          |
| `/depoimentos` | `Depoimentos.tsx`      |
| `/localizacao` | `Localizacao.tsx`      |
| `/agendamento` | `Agendamento.tsx`      |

Endereços desconhecidos mostram `PaginaNaoEncontrada.tsx`. Links antigos com `.html` redirecionam para as páginas atuais.

O painel começa em `/admin/login` e permite editar o catálogo e consultar os registros de contatos e agendamentos. Essas duas listas recebem dados da API; o site público atualmente direciona o atendimento para o WhatsApp.

## Estrutura

- `src/pages`: páginas públicas.
- `src/components`: componentes compartilhados.
- `src/hooks`: carregamento de dados e clima.
- `src/services/weather.ts`: consulta e validação da Open-Meteo.
- `src/api`: cliente HTTP, tipos e adaptação dos dados.
- `src/admin`: páginas e formulários do painel.
- `src/data`: informações do studio e catálogo inicial/de reserva.
- `src/styles`: estilos compartilhados e por página.
- `server`: API Express e banco SQLite.
- `tests`: testes de navegação, clima e integração.
- `public/images`: imagens do site. As quatro imagens de tons adicionadas por geração de imagens estão documentadas em `DEV/color-image-prompts.json`.

## Dados e manutenção

Endereço, WhatsApp, horários e coordenadas ficam em `src/data/site.ts`. O catálogo inicial fica em `src/data/catalog.ts`; após a criação do banco, o catálogo em uso é editado pelo painel. O banco local fica em `server/data/nails.db` e não é enviado ao Git.

`WeatherCard` é usado em Agendamento e Localização. O hook `useWeather` consulta a Open-Meteo, controla carregamento e erro e cancela a requisição ao sair da página. O serviço valida os campos numéricos e limita a espera a 10 segundos. O cartão mostra o clima atual, não a previsão para um agendamento futuro.

O clima, as fontes e as imagens do mapa precisam de internet. Se a API do catálogo falhar, as páginas mostram uma mensagem e utilizam os dados locais de reserva.

Os testes usam uma API real com SQLite em memória, sem alterar o banco local. As respostas de clima são simuladas para testar sucesso, falhas de rede, erro HTTP e dados inválidos.

## Publicação

Execute `npm run build`. Publique `dist/` e hospede a API com armazenamento persistente para o SQLite. Configure `/api` para encaminhar as requisições ao backend e as demais rotas do site para `index.html`.

`public/_redirects` contém o fallback para hospedagens compatíveis. Para hospedar em uma subpasta, configure `base` no Vite.

Configure `ADMIN_TOKEN` no ambiente do servidor antes de publicar. As variáveis são lidas do processo; `.env` não é carregado automaticamente. Mais detalhes em [server/README.md](server/README.md).
