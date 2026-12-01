import type { Novidade } from "./tipos";

/**
 * Registro das Novidades do Sistema. Cada PR que muda algo que o usuário vê acrescenta
 * um item NO TOPO desta lista (a tela ordena por data, mais recentes primeiro).
 *
 * Como escrever:
 * - Linguagem de quem usa, não de quem programa: diga o que a pessoa vê e onde, sem nomes de código.
 * - `tipo`: "novo" (tela ou função que não existia), "melhoria" (algo que já existia ficou melhor)
 *   ou "correcao" (algo que estava errado).
 * - `id` estável no formato "AAAA-MM-DD-assunto" e `data` do dia do merge (horário de Brasília).
 * - `texto`: 1 a 4 parágrafos curtos; **negrito** para nomes de telas, botões e campos.
 * O teste `registro.test.ts` confere ids repetidos, datas e campos vazios.
 */
export const NOVIDADES: Novidade[] = [
  {
    id: "2026-12-01-categoria-sugerida-pelo-historico",
    data: "2026-12-01",
    tipo: "melhoria",
    titulo: "Importação já sugere a categoria que você usou da última vez",
    resumo: "Na revisão da importação, compras que você já categorizou antes vêm com a categoria preenchida.",
    texto: [
      "Na **Revisão e conciliação** da importação (extrato ou fatura do cartão), quando a descrição de uma linha é igual ou bem parecida com um lançamento que você já categorizou, a **Categoria** já vem preenchida com a última que você usou, com o selo **Sugerida pelo histórico**. Exemplo: categorizou **BAR DO LINO ATIBAIA** como Restaurantes e Padaria uma vez, e na próxima fatura ele já vem assim.",
      "O Gui reconhece a mesma compra mesmo com pequenas diferenças: maiúsculas e acentos, **PARC 02/06**, códigos que mudam a cada compra e prefixos de pagamento como IFD, MP ou 99Food antes do nome da loja. Se a cidade mudar (mesma farmácia em outra cidade), ele também sugere.",
      "Ao escolher a categoria de uma linha, as outras linhas com a mesma descrição na mesma importação recebem a mesma categoria. Você pode trocar a qualquer momento: o que você escolhe nunca é substituído, e as **regras** continuam valendo antes do histórico.",
      "Quer que valha sempre? Clique no selo **Sugerida pelo histórico** para criar uma **regra** permanente com essa categoria.",
    ],
    onde: { rotulo: "Importações", href: "/financeiro/importacoes" },
  },
  {
    id: "2026-12-01-parcelas-na-importacao-da-fatura",
    data: "2026-12-01",
    tipo: "melhoria",
    titulo: "Compras parceladas na importação da fatura",
    resumo: "Ao importar a fatura do cartão, uma parcela como \"PARC 02/06\" já cria as parcelas seguintes nas próximas faturas.",
    texto: [
      "Na revisão da **Importação** de uma fatura de cartão, as compras parceladas agora mostram o selo **Parcela 2/6** (por exemplo).",
      "Ao clicar em **Adicionar** (ou em **Concluir importação**), a compra vira um lançamento parcelado: a parcela desta fatura entra normalmente e as seguintes (3 a 6) já ficam previstas nas próximas faturas, com o mesmo valor. Assim elas aparecem nas faturas futuras e no fluxo de caixa.",
      "Quando você importar a fatura do mês seguinte, a parcela 3/6 é **Encontrada** e conciliada com a que já estava lá, sem criar outra. Se você já tinha cadastrado a compra parcelada à mão, nada muda: a parcela é conciliada como antes.",
      "**Desfazer** na linha apaga também as parcelas seguintes criadas por ela.",
    ],
    onde: { rotulo: "Importações", href: "/financeiro/importacoes" },
  },
  {
    id: "2026-12-01-cursor-de-mao-nos-botoes",
    data: "2026-12-01",
    tipo: "correcao",
    titulo: "Mãozinha do mouse em botões e links",
    resumo: "Ao passar o mouse por um botão, a seta agora vira a mãozinha, em todas as telas.",
    texto: [
      "Em vários botões, como **Enviar e continuar** na **Nova Importação**, a seta do mouse não mudava para a mãozinha ao passar por cima, e parecia que o botão não era clicável.",
      "Agora botões, links, caixas de marcar, listas de seleção e itens de menu mostram a mãozinha em todo o sistema. Botões desativados continuam com o sinal de bloqueado.",
    ],
    onde: { rotulo: "Importações", href: "/financeiro/importacoes" },
  },
  {
    id: "2026-12-01-novidades-do-sistema",
    data: "2026-12-01",
    tipo: "novo",
    titulo: "Tela Novidades do Sistema",
    resumo: "Acompanhe aqui tudo o que muda no Gui, das novidades às correções.",
    texto: [
      "Esta tela nova, em **Administração > Novidades do Sistema**, mostra as mudanças do Gui da mais recente para a mais antiga.",
      "Cada item tem um selo (**Novo**, **Melhoria** ou **Correção**). Clique nele para ler o que mudou e, quando houver, use o link para ir direto à tela.",
      "Os itens que você ainda não abriu aparecem com uma bolinha laranja, e o menu **Administração** mostra quantos faltam ver. Use **Marcar todas como vistas** para limpar de uma vez.",
    ],
    onde: { rotulo: "Novidades do Sistema", href: "/administracao/novidades" },
  },
  {
    id: "2026-12-01-categoria-na-frente-do-modal",
    data: "2026-12-01",
    tipo: "correcao",
    titulo: "Lista de categorias na frente do formulário",
    resumo: "No Novo Lançamento, a lista do campo Categoria não fica mais escondida atrás da janela.",
    texto: [
      "Ao abrir o campo **Categoria** dentro da janela **Novo Lançamento**, a lista de categorias aparecia atrás do formulário e não dava para escolher.",
      "Agora a lista abre por cima da janela, sem ser cortada pela rolagem. Vale para todas as janelas que usam o seletor de categoria: Simples, Detalhado, Transferência, importações e dívidas.",
    ],
    onde: { rotulo: "Lançamentos", href: "/financeiro/lancamentos" },
    pr: 35,
  },
  {
    id: "2026-12-01-data-de-referencia-sugerida",
    data: "2026-12-01",
    tipo: "melhoria",
    titulo: "Data de Referência pode vir com a data de hoje",
    resumo: "Se você quiser, um novo lançamento já vem com a Data de Referência preenchida com hoje.",
    texto: [
      "Em **Configurações > Parâmetros > Lançamentos** há a nova chave **Sugerir data atual na Data de Referência**. Ela aparece logo abaixo da chave **Data de Referência**, só quando esse campo está ligado, e vem **desligada**.",
      "Ligada, um lançamento **novo** já vem com a data de hoje na Data de Referência. Você pode trocá-la normalmente. Lançamentos que já existem e as ocorrências dos recorrentes não mudam, e num lançamento parcelado a mesma data vai para todas as parcelas.",
    ],
    onde: { rotulo: "Parâmetros", href: "/configuracoes/parametros" },
    pr: 36,
  },
  {
    id: "2026-11-27-lancamentos-configuracoes-da-listagem",
    data: "2026-11-27",
    tipo: "melhoria",
    titulo: "Lançamentos com colunas configuráveis e aba Recorrentes",
    resumo: "Escolha as colunas e a ordem das listas, e veja só os recorrentes do mês numa aba própria.",
    texto: [
      "A engrenagem das listas virou um botão no canto do cabeçalho da tabela e abre as **Configurações da Listagem** no painel da direita. Cada mudança grava na hora: colunas, ordenação por vários campos, registros por página, **Destacar Linhas Pares** e **Compactar Linhas**.",
      "Em **Lançamentos**, as colunas passaram a ser configuráveis e o visual ficou mais próximo do Contas Online. A nova aba **Recorrentes** mostra só os lançamentos gerados por recorrência no mês.",
      "O menu de três pontos ganhou **Clonar**, e nos recorrentes também **Realizar Hoje** e **Realizar no Vencimento**. Nos filtros, várias opções ganharam o operador **Igual / Diferente**.",
    ],
    onde: { rotulo: "Lançamentos", href: "/financeiro/lancamentos" },
    pr: 34,
  },
  {
    id: "2026-11-27-categorias-zeradas",
    data: "2026-11-27",
    tipo: "novo",
    titulo: "Categorias Zeradas nos relatórios",
    resumo: "Mostre também as categorias sem valor no período no Fluxo de Caixa e no Saldo Detalhado.",
    texto: [
      "Na engrenagem ao lado de **Imprimir**, em **Incluir as categorias**, há a nova chave **Categorias Zeradas**. Ligada, o relatório mostra também as categorias ativas que não tiveram nenhum valor no período.",
      "Vale no **Fluxo de Caixa** e no **Saldo Detalhado por Categorias**. As escolhas da engrenagem agora ficam salvas para a próxima vez.",
    ],
    onde: { rotulo: "Fluxo de Caixa", href: "/relatorios/fluxo-de-caixa" },
    pr: 33,
  },
  {
    id: "2026-11-27-categorias-clonar",
    data: "2026-11-27",
    tipo: "melhoria",
    titulo: "Clonar categoria e ver seus lançamentos",
    resumo: "O menu de três pontos das Categorias ganhou Clonar e Lançamentos.",
    texto: [
      "Em **Cadastros > Categorias**, o menu de três pontos ficou como no aplicativo original: Editar, **Clonar**, Adicionar Filho, Detalhar, **Lançamentos** e Excluir.",
      "**Clonar** abre o cadastro já preenchido, no mesmo nível. **Lançamentos** leva à lista de lançamentos já filtrada pela categoria.",
    ],
    onde: { rotulo: "Categorias", href: "/cadastros/categorias" },
    pr: 32,
  },
  {
    id: "2026-11-27-central-de-ajuda-por-tela",
    data: "2026-11-27",
    tipo: "melhoria",
    titulo: "Central de Ajuda mostra os artigos da tela",
    resumo: "A ajuda já abre na tela em que você está, com navegação por módulo e tela.",
    texto: [
      "A **Central de Ajuda** do painel da direita começa na tela atual e mostra só os artigos dela.",
      "Pela trilha no topo dá para voltar ao **Início**, escolher um módulo e depois uma tela para ver os artigos de outro lugar do sistema.",
    ],
    pr: 31,
  },
  {
    id: "2026-11-27-painel-lateral-barra",
    data: "2026-11-27",
    tipo: "melhoria",
    titulo: "Painel da direita com barra de Filtros e Ajuda",
    resumo: "Troque entre Filtros e Central de Ajuda no rodapé do painel, e fixe ou solte o painel.",
    texto: [
      "O painel da direita de todas as telas ganhou uma barra no rodapé, como no aplicativo original. Os ícones **Filtros** e **Central de Ajuda** trocam o conteúdo do painel.",
      "O **alfinete** fixa ou solta o painel. Solto, ele vira uma faixa estreita que abre por cima da tela ao clicar. A escolha fica lembrada no navegador.",
    ],
    pr: 30,
  },
  {
    id: "2026-11-27-categoria-tecnologia",
    data: "2026-11-27",
    tipo: "novo",
    titulo: "Categoria Tecnologia",
    resumo: "Nova categoria de despesa com subcategorias para assinaturas, eletrônicos e mais.",
    texto: [
      "Foi criada a categoria de despesa **Tecnologia**, com as subcategorias Assinaturas de Aplicativos, Assinaturas de IA e Desenvolvimento, Eletrônicos e Informática, Periféricos e Acessórios, Domínios e Hospedagem, Softwares e Licenças, Armazenamento em Nuvem e Manutenção e Assistência Técnica.",
      "Nenhuma categoria ou lançamento que você já tinha foi alterado.",
    ],
    onde: { rotulo: "Categorias", href: "/cadastros/categorias" },
    pr: 29,
  },
  {
    id: "2026-11-27-ajuda-gestao-de-dividas",
    data: "2026-11-27",
    tipo: "novo",
    titulo: "Central de Ajuda da Gestão de Dívidas",
    resumo: "38 artigos com passo a passo para cada caso, com busca e acesso em todas as abas.",
    texto: [
      "A Gestão de Dívidas ganhou a sua **Central de Ajuda**, com artigos sobre como começar, como lançar cada tipo de dívida, pagamentos no dia a dia e o que cada tela mostra.",
      "O botão **Ajuda** fica à direita das abas e abre os artigos da aba em que você está, com busca.",
    ],
    onde: { rotulo: "Gestão de Dívidas", href: "/gestao/dividas" },
    pr: 28,
  },
  {
    id: "2026-11-27-seletor-de-categoria",
    data: "2026-11-27",
    tipo: "melhoria",
    titulo: "Escolher categoria com busca e hierarquia",
    resumo: "O campo Categoria mostra as categorias pai e filhas e deixa buscar digitando.",
    texto: [
      "O campo **Categoria** passou a mostrar a árvore: categorias principais em negrito e as filhas recuadas, com a bolinha de cor.",
      "Digite qualquer parte do nome (ou a numeração) para filtrar, sem se preocupar com acentos e maiúsculas. Dá para usar as setas e o Enter.",
    ],
    onde: { rotulo: "Lançamentos", href: "/financeiro/lancamentos" },
    pr: 27,
  },
  {
    id: "2026-11-27-excluir-divida",
    data: "2026-11-27",
    tipo: "melhoria",
    titulo: "Excluir dívida sem pagamentos",
    resumo: "Em Minhas Dívidas, o menu de três pontos ganhou Excluir.",
    texto: [
      "Uma dívida cadastrada por engano pode ser excluída pelo menu de três pontos de **Minhas Dívidas**, com confirmação.",
      "A opção fica cinza, com o motivo, quando a dívida já tem pagamentos, renegociação, negociação ou plano de quitação.",
    ],
    onde: { rotulo: "Minhas Dívidas", href: "/gestao/dividas/minhas" },
    pr: 26,
  },
  {
    id: "2026-11-27-importar-fatura-bb-pdf",
    data: "2026-11-27",
    tipo: "novo",
    titulo: "Importar fatura do cartão do Banco do Brasil em PDF",
    resumo: "Envie o PDF da fatura Ourocard e siga a mesma revisão e conciliação do OFX.",
    texto: [
      "Em **Financeiro > Importações**, além de OFX e CSV, agora dá para enviar o **PDF da fatura do cartão do Banco do Brasil (Ourocard)**.",
      "As compras parceladas caem no mês certo da parcela. PDF escaneado ou com senha mostra um aviso explicando o problema.",
    ],
    onde: { rotulo: "Importações", href: "/financeiro/importacoes" },
    pr: 25,
  },
  {
    id: "2026-11-27-icones-de-ajuda",
    data: "2026-11-27",
    tipo: "correcao",
    titulo: "Ícones de ajuda (?) dos formulários funcionando",
    resumo: "O texto do “?” agora aparece ao passar o mouse, tocar ou usar o teclado.",
    texto: [
      "Os ícones **?** ao lado dos campos demoravam a mostrar a explicação, não funcionavam no celular e sumiam dentro das janelas.",
      "Agora a dica aparece ao passar o mouse, ao tocar ou ao chegar com o Tab, e fecha com Esc ou tocando fora.",
    ],
    pr: 24,
  },
  {
    id: "2026-11-27-valores-com-milhar",
    data: "2026-11-27",
    tipo: "melhoria",
    titulo: "Valores no formato 10.000,00",
    resumo: "Os campos de dinheiro separam os milhares enquanto você digita.",
    texto: [
      "Ao digitar um valor, o Gui já separa os milhares (**10000** vira **10.000**) e completa os centavos ao sair do campo (**10.000,00**).",
      "Vale para lançamentos, recorrentes, contas, cartões, dívidas, orçamentos, parcelas e regras de importação. Os valores já salvos não mudam.",
    ],
    pr: 23,
  },
  {
    id: "2026-11-27-excluir-cartao",
    data: "2026-11-27",
    tipo: "melhoria",
    titulo: "Excluir cartão de crédito sem uso",
    resumo: "Em Cartões de Crédito, o menu de três pontos ganhou Excluir.",
    texto: [
      "Um cartão sem compras, faturas, recorrentes ou regras de importação pode ser excluído pelo menu de três pontos, com confirmação.",
      "Quando não pode, a opção fica cinza e mostra o motivo. Se não for mais usar o cartão, inative-o.",
    ],
    onde: { rotulo: "Cartões de Crédito", href: "/cadastros/cartoes-de-credito" },
    pr: 22,
  },
  {
    id: "2026-11-26-consultor-com-ia",
    data: "2026-11-26",
    tipo: "novo",
    titulo: "Consultor Gui com IA (opcional)",
    resumo: "Converse livremente com o Consultor usando IA, se você ligar o recurso.",
    texto: [
      "O **Consultor Gui** pode responder perguntas livres usando uma IA externa. O recurso nasce **desligado**: ligue em **Configurações > Recursos**, depois de ler o aviso de privacidade.",
      "Só vai para a IA um resumo sem nomes de credores, contas ou documentos. O botão **Ver o que será enviado** mostra exatamente o texto.",
    ],
    onde: { rotulo: "Consultor Gui", href: "/gestao/dividas/consultor" },
    pr: 21,
  },
  {
    id: "2026-11-26-gestao-de-dividas",
    data: "2026-11-26",
    tipo: "novo",
    titulo: "Gestão de Dívidas",
    resumo: "Novo módulo para cadastrar dívidas, negociar, simular e seguir um plano de quitação.",
    texto: [
      "Em **Gestão > Gestão de Dívidas**: **Minhas Dívidas** (cadastro, parcelas, pagamentos e amortizações), **Negociações** (propostas e renegociação em acordo), **Simulador** (Bola de Neve, Avalanche e cenários), **Plano de Quitação** (planejado contra realizado) e **Consultor Gui** (alertas e perguntas prontas).",
      "A **Visão Geral** do módulo mostra o total devido, o que está em atraso, o que vence em 30 dias e a previsão de quitação. O Simulador e o Consultor só calculam: nada real é alterado sem a sua confirmação.",
    ],
    onde: { rotulo: "Gestão de Dívidas", href: "/gestao/dividas" },
    pr: 20,
  },
  {
    id: "2026-11-26-excluir-categoria-e-conta",
    data: "2026-11-26",
    tipo: "melhoria",
    titulo: "Excluir categorias e contas sem uso",
    resumo: "Categorias e Contas Financeiras ganharam Excluir no menu de três pontos.",
    texto: [
      "Em **Cadastros > Categorias** e **Cadastros > Contas Financeiras**, o menu de três pontos ganhou **Excluir**, com confirmação.",
      "Só dá para excluir o que não tem lançamentos nem é usado em recorrentes ou regras de importação. Nos outros casos a opção fica cinza com o motivo, e o caminho é inativar.",
    ],
    onde: { rotulo: "Categorias", href: "/cadastros/categorias" },
    pr: 14,
  },
  {
    id: "2026-11-24-primeira-versao",
    data: "2026-11-24",
    tipo: "novo",
    titulo: "Primeira versão do Gui",
    resumo: "Lançamentos, recorrentes, cartões, importação, relatórios, orçamentos e muito mais.",
    texto: [
      "O Gui chegou com os **Cadastros**, **Lançamentos** (simples, detalhado, parcelado e transferência), **Recorrentes** e **Agenda**, a **Visão Geral** do dia a dia e as **faturas dos cartões**.",
      "Também vieram a **importação de extratos** OFX e CSV, o **pagamento parcial**, os relatórios **Fluxo de Caixa** e **Saldo Detalhado** com PDF e exportação, os **Orçamentos**, a **Auditoria**, as **Notificações** e os **Parâmetros**.",
    ],
    onde: { rotulo: "Visão Geral", href: "/" },
    pr: 12,
  },
];
