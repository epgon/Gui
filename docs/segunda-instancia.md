# Criar um segundo Gui (ex.: para a empresa), com banco separado

Este guia sobe **outro Gui, totalmente separado** do seu Gui pessoal: outro banco de dados, outro endereço na
Vercel, outro login. Os dados de um **nunca** aparecem no outro. O código é o mesmo (este repositório), então
toda melhoria que entrar no Gui chega nos dois sozinha.

Não é preciso programar nem mexer no Gui pessoal. Leva uns 15 minutos.

## Como funciona (em uma frase)

Cada Gui é a soma de **um projeto na Vercel** + **um banco no Neon** + **as variáveis de ambiente** que ligam um ao outro.
Para ter dois, basta criar um segundo projeto na Vercel e um segundo banco no Neon, a partir do mesmo repositório.

```
Gui pessoal  ->  projeto Vercel "gui"          ->  banco Neon "gui"          (não muda nada)
Gui empresa  ->  projeto Vercel "gui-empresa"  ->  banco Neon "gui-empresa"  (novo)
```

## Antes de começar: o que você vai precisar

- A mesma conta da **Vercel** e do **Neon** que você já usa (dá para usar outras contas, se preferir).
- Um **e-mail** e uma **senha** para entrar no Gui da empresa (podem ser diferentes dos do Gui pessoal).

> **Atenção ao plano gratuito da Vercel.** O plano Hobby (gratuito) é para uso pessoal e não comercial.
> Se o Gui da empresa for cuidar do dinheiro **da empresa**, leia a
> [política de uso justo da Vercel](https://vercel.com/docs/limits/fair-use-guidelines); pode ser preciso o plano Pro.
> Se for só para as suas finanças pessoais usadas no trabalho, o Hobby serve.
>
> Veja também se a empresa tem regras sobre guardar os dados dela em serviços externos (Vercel e Neon).

## Passo 1: criar o banco novo no Neon

1. Entre em <https://console.neon.tech>.
2. Clique em **New Project** (novo projeto, **não** um banco dentro do projeto do Gui pessoal).
   - **Name**: `gui-empresa` (ou o nome que quiser).
   - **Region**: a mesma do Gui pessoal (ex.: São Paulo, se houver; senão a mais próxima).
   - Clique em **Create**.
3. Na tela do projeto novo, clique em **Connect**, deixe ligado **Connection pooling** e **copie** o texto que começa
   com `postgresql://`. Guarde num lugar seguro: é o `DATABASE_URL` do Gui da empresa.

> Confira que você copiou o endereço do projeto **novo**. Se colar o do Gui pessoal, os dois Guis vão ler e gravar
> no mesmo banco.

## Passo 2: criar o projeto novo na Vercel

1. Entre em <https://vercel.com> e clique em **Add New… > Project**.
2. Encontre o repositório **Gui** na lista e clique em **Import** (sim, o mesmo repositório do Gui pessoal; pode
   importar de novo).
3. Em **Project Name**, troque para `gui-empresa`. Esse nome vira o endereço (ex.: `gui-empresa.vercel.app`).
4. Abra **Environment Variables** e cadastre (todas **novas**, não copie as do Gui pessoal, exceto se quiser a mesma chave de IA):

   | Nome | O que colocar |
   |---|---|
   | `DATABASE_URL` | O endereço do banco **novo** que você copiou no Passo 1. |
   | `AUTH_SECRET` | Um texto aleatório **novo**. Abra <https://generate-secret.vercel.app/32> e copie o que aparecer. |
   | `GUI_EMAIL` | O e-mail para entrar no Gui da empresa. |
   | `GUI_SENHA` | A senha do primeiro acesso (mínimo 8 caracteres). |
   | `GUI_NOME` | Seu nome, como quer ser chamado na tela (opcional). |
   | `GUI_IA_CHAVE` | Só se for usar o Consultor com IA (opcional). Veja o aviso de privacidade no README. |

5. Clique em **Deploy**. Durante a publicação, o Gui cria sozinho todas as tabelas no banco novo, com a carga
   padrão (categorias, formas de pagamento, feriados e bancos). O banco começa **vazio de lançamentos**.

## Passo 3: primeiro acesso

1. Abra o endereço novo (ex.: `https://gui-empresa.vercel.app`).
2. Entre com o `GUI_EMAIL` e a `GUI_SENHA` do Passo 2. No primeiro acesso o usuário é criado no banco novo.
3. Volte na Vercel, no projeto **gui-empresa**: **Settings > Environment Variables**, apague a `GUI_SENHA`
   (ela não é mais usada).

## Passo 4: deixar fácil de saber em qual Gui você está

No Gui da empresa, vá em **Configurações > Parâmetros > Parâmetros Gerais** e troque o **Título do sistema**
(ex.: "Gui Empresa"). Também ajuda salvar os dois endereços nos favoritos do navegador com nomes diferentes.

Depois é só seguir os primeiros passos da Visão Geral: cadastrar as contas, cartões etc. da empresa.

## Perguntas comuns

- **Os dados do Gui pessoal vão aparecer no da empresa?** Não. Cada Gui só enxerga o banco do seu `DATABASE_URL`.
- **Posso usar o mesmo e-mail e a mesma senha nos dois?** Pode. São usuários diferentes, em bancos diferentes.
- **Quando o Gui ganhar uma melhoria, preciso fazer algo?** Não. Os dois projetos da Vercel publicam sozinhos a cada
  mudança no repositório, e cada um atualiza as tabelas do seu próprio banco.
- **E se eu quiser parar de usar o Gui da empresa?** Apague o projeto `gui-empresa` na Vercel e o projeto
  `gui-empresa` no Neon. O Gui pessoal não é afetado. (Apagar o banco apaga os dados para sempre.)
- **Esqueci a senha do Gui da empresa.** No computador, rode `npm run configurar` colando o `DATABASE_URL` **do banco
  da empresa** e depois `npm run criar-usuario` com o mesmo e-mail. Cuidado para não usar o endereço do banco pessoal.

## Se algo der errado

Os mesmos casos da seção "Se algo der errado" do [README](../README.md#se-algo-der-errado) valem aqui. O erro mais comum
é ter colado o `DATABASE_URL` do Gui pessoal: se, ao entrar, você vir os seus lançamentos pessoais, troque o
`DATABASE_URL` do projeto `gui-empresa` pelo do banco novo e faça **Redeploy** (*Deployments > ⋯ > Redeploy*).
