# Palavra Proibida

Jogo presencial para amigos e família. O organizador controla a rodada no navegador. A aplicação inclui 19 categorias e 386 entradas. Não usa microfone, contas, serviços remotos ou placar.

## Instalação no Windows

Use o Node.js LTS 22.12 ou superior com npm e um navegador atualizado, como Chrome ou Edge. Se recebeu um ZIP, extraia a pasta inteira primeiro.

Abra o Prompt de Comando na pasta que contém `package.json`. Com acesso à internet, instale as dependências uma vez.

```sh
npm install
```

Para jogar, execute

```sh
npm run dev
```

Abra [Palavra Proibida](http://127.0.0.1:5180/) e mantenha o terminal aberto durante a brincadeira. Para desligar o servidor, pressione Ctrl+C. Se a política do PowerShell bloquear o npm, use o Prompt de Comando ou substitua `npm` por `npm.cmd`.

### Atalho

Dê dois cliques em **iniciar-jogo.bat**. O arquivo instala as dependências na primeira execução, se necessário, e abre o jogo no navegador padrão. Depois da instalação, tudo funciona sem internet, inclusive as fontes, as ilustrações e o som. Preserve a pasta `node_modules`.

O servidor atende somente o próprio computador, na porta 5180. Se outro programa estiver usando essa porta, feche-o antes de iniciar o jogo. Para usar uma TV ou projetor, conecte a tela ao computador ou espelhe a janela. O layout também se adapta a navegadores móveis.

## Como jogar

1. Selecione um cartão ou clique em **Sortear categoria**. Uma palavra é sorteada e fica escondida.
2. Só o organizador deve ver a tela ao consultar a palavra. Oculte a projeção ou interrompa o espelhamento antes de consultar. Segure **Ver palavra** com o mouse, o dedo ou a tecla Espaço com o botão em foco. Solte para esconder.
3. Mostre a categoria ao grupo. Cada pessoa diz uma palavra da categoria, na sua vez. O organizador decide se a resposta corresponde à palavra proibida.
4. Quem disser a palavra proibida perde a rodada. Clique em **Perdeu!** para revelar com animação e som. O botão de alto-falante liga ou desliga o som. Use **Revelar palavra** para encerrar sem indicar derrota.
5. **Próxima rodada** sorteia outra palavra da categoria escolhida. Se a categoria inicial foi sorteada, a próxima também será aleatória. **Trocar categoria** volta aos cartões.

O ícone de quatro cantos ativa a tela cheia nos navegadores compatíveis. Pressione Esc para sair. Em navegadores que bloqueiam a tela cheia, o botão reduz o cabeçalho para aproveitar melhor a tela.

## Categorias e histórico

- Clique em **Nova categoria** e informe o nome e as palavras. Separe-as por vírgula, ponto e vírgula ou linha. Use até 36 caracteres no nome e 50 por palavra. Acentos, espaços extras e diferenças entre maiúsculas e minúsculas não criam duplicatas.
- Para editar ou excluir, abra **Nova categoria** e escolha um item em **Minhas categorias**. Os cartões personalizados aparecem no começo da lista.
- As categorias personalizadas e a preferência de som ficam no `localStorage` desse navegador e endereço. Limpar os dados do site apaga essas configurações.
- A cada sorteio, o jogo registra a palavra no `sessionStorage` da aba, inclusive se você trocar de categoria antes de revelar. Recarregar a página volta à escolha de categoria e preserva o histórico. Fechar a aba encerra a sessão.
- Cada categoria usa todas as suas palavras antes de reiniciar o ciclo. Quando há mais de uma opção, a última palavra não se repete na virada de ciclo. Uma categoria com uma palavra sempre sorteia essa mesma palavra.

## Desenvolvimento

React, Vite, CSS, Lucide React e fontes locais do Fontsource. Os dados iniciais ficam em `src/categories.js`, a lógica dos sorteios em `src/game.js` e os recursos visuais e sonoros em `public/`.

- `npm test` executa os testes dos dados e sorteios.
- `npm run build` gera a versão de produção em `dist/`.
- `npm run preview` serve essa versão localmente em outro endereço. Para usar as categorias cadastradas no modo de desenvolvimento, continue usando o endereço da porta 5180.
