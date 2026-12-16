/* Dados públicos da Ludut. Fonte de cada um ao lado. */
export const LOJAS = [
  {
    id: 'vitoria', nome: 'Vitória de Santo Antão', curto: 'Vitória',
    endereco: 'Rua 15 de Novembro, 232', bairro: 'Livramento, Vitória de Santo Antão, PE',     // Google Maps e post de horários
    whatsapp: '5581991690494', fone: '(81) 99169-0494',                                        // página de links da loja
    mapa: 'https://www.google.com/maps/search/?api=1&query=LUDUT%20Rua%2015%20de%20Novembro%20232%20Vit%C3%B3ria%20de%20Santo%20Ant%C3%A3o&query_place_id=ChIJ98-WzaVUqgcRMOYYXshS1KQ',
    foto: 'img/campanha/vitoria.webp', alt: 'Mulher sentada na loja de Vitória, com as prateleiras de calçados e bolsas ao fundo',
    // [abre, fecha] por dia, 0 = domingo. Horário de dezembro publicado em 04/12/2026.
    dezembro: { 1: [8, 18], 2: [8, 18], 3: [8, 18], 4: [8, 18], 5: [8, 18], 6: [8, 16], domingos: { '2026-12-06': [9, 13], '2026-12-13': [9, 13], '2026-12-20': [9, 13], '2026-12-27': [9, 13] } },
    textoDezembro: [['Segunda a sexta', '8h às 18h'], ['Sábado', '8h às 16h'], ['Domingos 20 e 27', '9h às 13h']],
    normal: null, textoNormal: null                                                             // a loja não publicou o horário fora de dezembro
  },
  {
    id: 'recife', nome: 'Recife', curto: 'Recife',
    endereco: 'Rua Dep. Pedro Pires Ferreira, Galeria Crystal Center, 1º andar, loja 107', bairro: 'Jaqueira, Recife, PE',
    whatsapp: '5581993021969', fone: '(81) 99302-1969',                                        // página de links da loja; o Google mostra 99302-1696
    mapa: 'https://maps.app.goo.gl/zAUkz1rfbCtALVcL7',
    foto: 'img/campanha/recife.webp', alt: 'Fachada da Galeria Crystal Center, onde fica a loja de Recife',
    dezembro: { 1: [9, 19], 2: [9, 19], 3: [9, 19], 4: [9, 19], 5: [9, 19], 6: [9, 19], domingos: { '2026-12-06': [10, 16], '2026-12-13': [10, 16], '2026-12-20': [10, 16] } },
    textoDezembro: [['Segunda a sábado', '9h às 19h'], ['Domingo 20', '10h às 16h']],
    normal: { 1: [9, 18], 2: [9, 18], 3: [9, 18], 4: [9, 18], 5: [9, 18], 6: [9, 18] }, textoNormal: [['Segunda a sábado', '9h às 18h'], ['Domingo', 'Fechada']]   // Google Maps
  }
];
/* Dias em que o horário pode mudar: o site não afirma que está aberto */
export const FERIADOS = ['12-24', '12-25', '12-31', '01-01'];

export const ATACADO = 'https://wa.me/558192364410';                       // número da página de links da loja
export const GRUPO = 'https://chat.whatsapp.com/CkloY7RcUeRD0kU4afwR0M';
export const INSTAGRAM = 'https://www.instagram.com/lojaludut/';

/* Avaliações reais do Google, copiadas em 15/12/2026. Média 5,0 (3 em Vitória, 11 em Recife). */
export const AVALIACOES = [
  { t: 'Fui em busca de um presente. Amei a qualidade dos produtos e a variedade de modelos. Uma peça mais linda que a outra!', n: 'Samuel M.', l: 'Recife' },
  { t: 'Uma loja que une beleza, qualidade e sofisticação! Difícil escolher só uma coisa. Super recomendo!', n: 'Ludmile B.', l: 'Recife' },
  { t: 'As bolsas são perfeitas e os calçados ainda mais lindos pessoalmente! Já quero voltar para comprar mais', n: 'Ateliê Encantella', l: 'Recife' },
  { t: 'A numero 01 em calçados femininos!!!', n: 'Willams M.', l: 'Vitória' },
  { t: 'Calçados super confortáveis, diversos modelos, bolsas lindas e modernas com cores variadas ao seu dispor. Vale muito a pena você conferir.', n: 'Lucinelma N.', l: 'Recife' },
  { t: 'Ótimo atendimento, sapatos de ótima qualidade, comprarei mais vezes.', n: 'Vitoria S.', l: 'Recife' }
];

/* Números que a cliente pode pedir; a loja confirma a disponibilidade no WhatsApp */
export const NUMEROS = [33, 34, 35, 36, 37, 38, 39, 40];
