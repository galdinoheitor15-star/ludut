/* Catálogo da Ludut. Para mudar um preço, troque o número em "preco" (use ponto: 199.99).
   preco: null aparece como "Preço sob consulta".
   Só há preço onde a própria loja publicou no Instagram (até 15/12/2026).
   proprio: true = o modelo tem nome de pessoa e entra na lista de nomes.
   fotos = quantas existem em img/produtos/<id>-1.webp, -2... (a versão -p é a miniatura). */
export const TIPOS = [
  { id: 'tamancos', nome: 'Tamancos' },
  { id: 'sandalias', nome: 'Sandálias' },
  { id: 'fechados', nome: 'Slingbacks e mules' },
  { id: 'rasteiras', nome: 'Rasteiras e flats' },
  { id: 'acessorios', nome: 'Bolsas e presentes' }
];

export const PRODUTOS = [
  { id: 'julya', nome: 'Julya', proprio: true, tipo: 'tamancos', rotulo: 'Tamanco', preco: 199.99, fotos: 2, forma: 'grande', cores: [], notaCor: 'Sete cores. Diga a que você quer e a loja confirma.', texto: 'O clássico de dedinho com salto. Versátil, moderno e descomplicado.' },
  { id: 'renatha', nome: 'Renatha', proprio: true, tipo: 'tamancos', rotulo: 'Tamanco', preco: null, fotos: 3, cores: ['Dourado', 'Branco', 'Preto', 'Marrom'], texto: 'Salto escultural com detalhe vazado, para noites de festa e jantares.' },
  { id: 'kelly', nome: 'Kelly', proprio: true, tipo: 'rasteiras', rotulo: 'Rasteira', preco: 99.99, fotos: 2, cores: ['Off', 'Preta', 'Caramelo', 'Marrom'], texto: 'Tira larga, enfeite dourado no dedo e rebites na palmilha.' },
  { id: 'ladislene', nome: 'Ladislene', proprio: true, tipo: 'fechados', rotulo: 'Mule', preco: null, fotos: 3, cores: ['Off', 'Nude', 'Preto', 'Marsala'], texto: 'Bico fino com salto anabela: elegância com conforto.' },
  { id: 'francielly', nome: 'Francielly', proprio: true, tipo: 'rasteiras', rotulo: 'Sandália rasteira', preco: 99.99, fotos: 3, cores: ['Off', 'Prata', 'Caramelo', 'Marrom', 'Dourada'], texto: 'Tiras finas e rebites na palmilha. Brilha sem precisar de salto.' },
  { id: 'sabrynna', nome: 'Sabrynna', proprio: true, tipo: 'tamancos', rotulo: 'Tamanco', preco: 219.99, fotos: 3, forma: 'grande', cores: ['Off', 'Vermelho', 'Nude', 'Preto'], texto: 'Bico folha com ponteira cromada dourada e salto médio.' },
  { id: 'jessica', nome: 'Jessica', proprio: true, tipo: 'fechados', rotulo: 'Slingback', preco: null, fotos: 2, cores: [], notaCor: 'Três cores. Diga a que você quer e a loja confirma.', texto: 'Bico fino superalongado, enfeite dourado no cabedal e salto cromado.' },
  { id: 'juliana', nome: 'Juliana', proprio: true, tipo: 'rasteiras', rotulo: 'Rasteira', preco: 79.99, fotos: 1, cores: [], notaCor: 'Quatro cores. Diga a que você quer e a loja confirma.', texto: 'Cabedal com brilho, para unir conforto e festa. Da Linha Presentear.' },
  { id: 'thamires', nome: 'Thamires', proprio: true, tipo: 'tamancos', rotulo: 'Tamanco', preco: 189.99, fotos: 2, cores: [], notaCor: 'Cinco cores. Diga a que você quer e a loja confirma.', texto: 'Bico quadrado, cabedal limpo e salto de design diferenciado.' },
  { id: 'alana', nome: 'Alana', proprio: true, tipo: 'fechados', rotulo: 'Slingback', preco: null, fotos: 2, cores: ['Vermelho'], notaCor: 'Também nas cores de linha. Pergunte à loja.', texto: 'Um dos mais vendidos da casa, agora também no vermelho.' },
  { id: 'rayssa', nome: 'Rayssa', proprio: true, tipo: 'tamancos', rotulo: 'Tamanco', preco: null, fotos: 2, cores: ['Off white', 'Dourado'], texto: 'Salto escultural vazado, para quem foge do óbvio.' },
  { id: 'carol', nome: 'Carol', proprio: true, tipo: 'rasteiras', rotulo: 'Rasteira', preco: null, fotos: 3, cores: [], notaCor: 'Quatro cores. Diga a que você quer e a loja confirma.', texto: 'Coringa, versátil e atemporal. Presente sem erro.' },
  { id: 'livia', nome: 'Livia', proprio: true, tipo: 'tamancos', rotulo: 'Tamanco', preco: null, fotos: 2, forma: 'grande', cores: [], texto: 'Transparência do vinil, brilho das pedrarias e salto ampulheta.' },
  { id: 'mikaelly', nome: 'Mikaelly', proprio: true, tipo: 'tamancos', rotulo: 'Tamanco', preco: null, fotos: 1, cores: [], texto: 'Bico folha, biqueira metalizada dourada, duas tiras e salto de 7 cm.' },
  { id: 'dayana', nome: 'Dayana', proprio: true, tipo: 'tamancos', rotulo: 'Tamanco', preco: null, fotos: 1, cores: [], texto: 'Salto fino e textura metalizada dourada.' },
  { id: 'sandalia-escultural', nome: 'Sandália de salto escultural', tipo: 'sandalias', rotulo: 'Sandália', preco: null, fotos: 2, cores: ['Prata', 'Off white', 'Dourada'], texto: 'Salto com acabamento metalizado e tiras delicadas.' },
  { id: 'salto-cromado', nome: 'Sandália de tiras finas', tipo: 'sandalias', rotulo: 'Sandália', preco: null, fotos: 2, cores: ['Off', 'Preta', 'Dourada', 'Prata', 'Caramelo'], texto: 'Minimalista, com tiras finas e salto cromado.' },
  { id: 'escultural', nome: 'Tamanco de dedinho escultural', tipo: 'tamancos', rotulo: 'Tamanco', preco: 279.99, fotos: 3, cores: ['Off', 'Dourado'], texto: 'Cabedal de dedinho com salto vazado e cromado.' },
  { id: 'tiras', nome: 'Tamanco de tiras com fivela', tipo: 'tamancos', rotulo: 'Tamanco', preco: null, fotos: 3, cores: [], texto: 'Tiras finas, detalhe metalizado e salto de design diferenciado.' },
  { id: 'laco', nome: 'Tamanco de laço', tipo: 'tamancos', rotulo: 'Tamanco', preco: 219.99, fotos: 1, cores: [], texto: 'Bico folha, laço no cabedal e salto dourado.' },
  { id: 'vinil', nome: 'Tamanco de vinil', tipo: 'tamancos', rotulo: 'Tamanco', preco: 199.99, fotos: 2, cores: [], texto: 'Transparência do vinil com tiras metalizadas e salto cromado.' },
  { id: 'slingback-longo', nome: 'Slingback de bico longo', tipo: 'fechados', rotulo: 'Slingback', preco: null, fotos: 1, cores: ['Off', 'Nude', 'Preto', 'Marsala'], texto: 'Bico superalongado que muda até a produção mais básica.' },
  { id: 'sling-rasteiro', nome: 'Sling rasteiro', tipo: 'fechados', rotulo: 'Slingback', preco: null, fotos: 1, cores: [], texto: 'Ponteira metalizada dourada e lacinho com pingente.' },
  { id: 'fio', nome: 'Rasteira fio', tipo: 'rasteiras', rotulo: 'Rasteira', preco: 79.99, fotos: 3, cores: ['Off', 'Dourado', 'Preto', 'Marrom', 'Caramelo'], texto: 'Calce fácil, ajuste no cabedal e enfeite dourado.' },
  { id: 'croco', nome: 'Rasteira croco de rebites', tipo: 'rasteiras', rotulo: 'Rasteira', preco: 99.99, fotos: 1, forma: 'grande', cores: ['Off', 'Preta', 'Caramelo', 'Marrom'], texto: 'Cabedal com textura croco e rebites dourados na palmilha.' },
  { id: 'brilho', nome: 'Rasteira de brilho', tipo: 'rasteiras', rotulo: 'Rasteira', preco: 79.99, fotos: 3, cores: [], texto: 'Cabedal em brilho e palmilha anatômica.' },
  { id: 'manta', nome: 'Rasteira de dedo com brilho', tipo: 'rasteiras', rotulo: 'Rasteira', preco: 79.99, fotos: 2, cores: ['Off', 'Prata', 'Preta', 'Dourada', 'Marrom'], texto: 'Manta de brilho na tira, delicada e confortável.' },
  { id: 'flat-palha', nome: 'Flat de palha', tipo: 'rasteiras', rotulo: 'Flat', preco: null, fotos: 1, cores: [], texto: 'Plataforma trançada e cabedal liso, para usar com tudo.' },
  { id: 'papete-palha', nome: 'Papete de palha', tipo: 'rasteiras', rotulo: 'Papete', preco: null, fotos: 1, cores: [], texto: 'Duas tiras trançadas e muito conforto.' },
  { id: 'kit-tela', nome: 'Kit nécessaire e porta-óculos', tipo: 'acessorios', rotulo: 'Kit em tela', preco: 79.99, fotos: 2, cores: [], texto: 'Duo exclusivo Ludut, em tela com detalhes caramelo.' },
  { id: 'max', nome: 'Nécessaire Max', tipo: 'acessorios', rotulo: 'Nécessaire', preco: null, fotos: 1, cores: [], texto: 'Espaço para maquiagem, chapinha, babyliss e secador.' },
  { id: 'soraya', nome: 'Soraya', proprio: true, tipo: 'acessorios', rotulo: 'Bolsa', preco: null, fotos: 1, cores: [], texto: 'Bag pequena de alça de mão, para acompanhar o slingback.' },
  { id: 'gift-card', nome: 'Gift Card', tipo: 'acessorios', rotulo: 'Cartão presente', preco: 50, fotos: 1, cores: [], valores: [50, 100], texto: 'Na dúvida, deixe a escolha com quem você ama.' }
];
/* Calçado pede número; acessório não */
PRODUTOS.forEach((p) => { p.calca = p.tipo !== 'acessorios'; });
export const achar = (id) => PRODUTOS.find((p) => p.id === id);
