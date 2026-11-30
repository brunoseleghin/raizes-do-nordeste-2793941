# Raízes do Nordeste — Interface multicanal (App, Web, Totem e Cozinha)

Protótipo front-end da **Rede Raízes do Nordeste**, desenvolvido para o Projeto Multidisciplinar (Trilha Front-End) do curso de Análise e Desenvolvimento de Sistemas da UNINTER.

Uma única aplicação React, **mobile-first**, atende quatro canais: app no celular, site no computador, totem de autoatendimento e painel da cozinha. O pedido segue o mesmo fluxo em todos eles.

**🔗 Aplicação publicada:** https://raizes-do-nordeste-2793941.vercel.app

---

## Como testar rapidamente

| O que ver | Link |
|---|---|
| App / Web | https://raizes-do-nordeste-2793941.vercel.app |
| Totem (unidade Boa Viagem) | https://raizes-do-nordeste-2793941.vercel.app/totem?loja=REC01 |
| Painel da cozinha (Boa Viagem) | https://raizes-do-nordeste-2793941.vercel.app/cozinha?loja=REC01 |
| Cardápio em data junina (itens sazonais) | https://raizes-do-nordeste-2793941.vercel.app/cardapio?data=06-15 |
| Central de Privacidade | https://raizes-do-nordeste-2793941.vercel.app/privacidade |

**Fluxo completo entre canais:** abra o app e o painel da cozinha em duas janelas do mesmo navegador. Faça um pedido na unidade Boa Viagem e pague; ele aparece na cozinha. Cada avanço de status na cozinha atualiza a tela do cliente sem recarregar a página.

**Pagamento:** é simulado. Na tela de pagamento, o painel **"Simulação do gateway"** permite escolher a resposta do serviço externo (aprovar, recusar ou falha de comunicação). O Pix sempre passa pelo estado pendente (QR Code → "Já paguei").

---

## Funcionalidades

- **Seleção de unidade** por busca ou localização, com formato da cozinha, horário e distância.
- **Cardápio por unidade:** abas por momento do dia, itens sazonais com selo, itens indisponíveis (em falta ou cozinha reduzida) sinalizados.
- **Produto:** variação obrigatória, adicionais com limite e observações para a cozinha.
- **Sacola** separada por unidade.
- **Checkout** com coleta mínima de dados (só o primeiro nome) e escolha de consumo e pagamento.
- **Pagamento externo simulado:** aprovado, pendente (Pix), recusado e falha de comunicação, com registro de cada tentativa.
- **Acompanhamento do pedido** em tempo real: Recebido → Em preparo → Pronto → Retirado.
- **Histórico de pedidos.**
- **Totem de autoatendimento:** anônimo, com botões grandes, que volta ao início após 90 s sem toque.
- **Painel da cozinha:** fila por unidade, tempo de espera e canal de origem (App ou Totem).
- **Cadastro e login** com senha guardada como hash.
- **Programa de fidelidade Xodó:** 1 ponto por real pago, só com consentimento; resgate de recompensas com cupom.
- **LGPD na interface:**
  - aviso de cookies com "aceitar" e "recusar" do mesmo tamanho;
  - consentimentos separados por finalidade;
  - Central de Privacidade para ver, exportar (JSON), revogar e apagar.

---

## Tecnologias

- [React](https://react.dev) + [Vite](https://vitejs.dev) + [TypeScript](https://www.typescriptlang.org)
- [React Router](https://reactrouter.com), com telas carregadas sob demanda (lazy loading)
- [Tailwind CSS v4](https://tailwindcss.com) + [shadcn/ui](https://ui.shadcn.com) (Base UI)
- [Vitest](https://vitest.dev) + jsdom para os testes unitários
- Publicação contínua na [Vercel](https://vercel.com)

> Não há back-end nesta etapa. Unidades e produtos ficam em `src/data`, e pedidos, contas e consentimentos ficam no `localStorage` do navegador, simulando a API. Os tipos em `src/types` documentam o contrato esperado do back-end.

---

## Como rodar localmente

Pré-requisito: [Node.js](https://nodejs.org) 20 ou superior.

```bash
git clone https://github.com/brunoseleghin/raizes-do-nordeste-2793941.git
cd raizes-do-nordeste-2793941
npm install
npm run dev
```

Acesse http://localhost:5173.

| Comando | O que faz |
|---|---|
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Verificação de tipos e build de produção |
| `npm run preview` | Serve o build de produção localmente |
| `npm test` | Roda os testes unitários |
| `npm run lint` | Verifica o código com o ESLint |

---

## Testes

```bash
npx vitest run --reporter=verbose
```

São 20 testes unitários, que cobrem as regras de negócio:

- **cardápio:** sazonalidade, inclusive período que vira o ano, cozinha reduzida, item em falta e aba inicial pelo horário;
- **gateway de pagamento:** os quatro retornos;
- **pedidos:** status após pagamento e registro das tentativas;
- **Xodó:** pontos só com consentimento, sem crédito em dobro, e resgate.

Auditoria Lighthouse (mobile): **Performance 98 / Acessibilidade 96** na página inicial e **94 / 95** no cardápio.

---

## Estrutura

```
src/
├── assets/products/   # fotos dos produtos
├── components/        # brand, layout, menu, privacy e ui (shadcn)
├── context/           # unidade selecionada e sacola
├── data/              # unidades e produtos (mock)
├── hooks/             # conta e consentimento de cookies
├── lib/               # regras: cardápio, pedidos, pagamento, fidelidade, conta
├── pages/             # uma tela por rota
├── types/             # contratos de dados
└── router.tsx         # rotas (app, totem e cozinha)
```

---

## Créditos e observações

- As fotografias dos produtos são de autoria de terceiros, obtidas por meio do Pinterest, e foram usadas apenas para fins ilustrativos e acadêmicos, sem finalidade comercial.
- Unidades, produtos, preços e o e-mail do encarregado de dados são fictícios.

---

**Autor:** Bruno Daniel Seleghin Gilla — RU 2793941
CST em Análise e Desenvolvimento de Sistemas — Centro Universitário Internacional UNINTER, 2026
