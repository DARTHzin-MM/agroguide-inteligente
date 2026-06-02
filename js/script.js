/**
 * AgroGuide Inteligente — script.js
 *
 * Esse arquivo cuida de toda a lógica do site:
 *  - banco de dados das culturas, solos e regiões
 *  - cálculo da pontuação sustentável
 *  - motor de recomendação (cruza os dados)
 *  - geração do HTML de resultado no DOM
 *  - controles de UI: tema, menu mobile, scroll do header
 *  - animações ao entrar na viewport
 */

'use strict';


/* ================================================================
   BANCO DE DADOS
   Objeto principal com todas as culturas disponíveis.
   
   Estrutura de cada cultura:
     nome, icone, climas[], solos[], tecnica, irrigacao,
     cicloDias, dicas[], rotacao[], pontuacaoBase, descricao
   
   Pra adicionar uma nova cultura: copia uma entrada e muda os dados.
   ================================================================ */

const CULTURAS = {

  milho: {
    nome: 'Milho',
    icone: '🌽',
    // Climas onde o milho cresce bem — a Amazônia não entra porque a acidez do solo é um desafio
    climas: ['Sul', 'Sudeste', 'Centro-Oeste', 'Nordeste'],
    solos: ['humoso', 'misto', 'argiloso'],
    tecnica: 'Plantio direto com cobertura morta de palhada',
    irrigacao: 'Aspersão na fase vegetativa · Gotejamento na fase reprodutiva (mais eficiente)',
    cicloDias: '120 a 150',
    dicas: [
      'Faça rotação com soja ou feijão no próximo ciclo — o milho consome muito nitrogênio, e as leguminosas devolvem esse nutriente pro solo naturalmente.',
      'Não queime a palhada depois da colheita. Use ela como cobertura morta na entrelinha — retém umidade e reduz erosão nas chuvas fortes.',
      'Consórcio com braquiária na entrelinha funciona muito bem: a gramínea protege o solo, adiciona matéria orgânica e ainda dificulta a entrada de invasoras.'
    ],
    rotacao: ['soja', 'feijao'],
    pontuacaoBase: 72,
    descricao: 'Cultura de grande demanda energética e hídrica. Com plantio direto e rotação adequada, o milho pode ser cultivado de forma altamente sustentável, especialmente no Centro-Sul do Brasil.'
  },

  soja: {
    nome: 'Soja',
    icone: '🫘',
    climas: ['Sul', 'Sudeste', 'Centro-Oeste'],
    solos: ['humoso', 'misto', 'argiloso'],
    tecnica: 'Plantio direto com inoculação de Bradyrhizobium japonicum',
    irrigacao: 'Pivô central ou aspersão · Evitar excesso hídrico entre os estágios R1 e R6',
    cicloDias: '100 a 135',
    dicas: [
      'Inocule as sementes com Bradyrhizobium antes de plantar — essas bactérias fixam nitrogênio do ar e podem eliminar até 100% da necessidade de adubo nitrogenado. Economiza muito.',
      'Depois da soja, plante milho ou sorgo. O solo fica enriquecido em nitrogênio e a cultura seguinte vai aproveitar direto.',
      'Use cultivares com resistência ao percevejo-marrom — reduz inseticidas na fase reprodutiva e protege os polinizadores da área.'
    ],
    rotacao: ['milho', 'arroz'],
    pontuacaoBase: 80,
    descricao: 'Leguminosa que fixa nitrogênio atmosférico via simbiose bacteriana. Quando manejada com inoculante biológico, é uma das culturas com menor impacto em fertilizantes sintéticos.'
  },

  alface: {
    nome: 'Alface',
    icone: '🥬',
    climas: ['Sul', 'Sudeste'],
    solos: ['humoso', 'misto'],
    tecnica: 'Canteiros elevados com cobertura de palha e compostagem incorporada',
    irrigacao: 'Gotejamento subsuperficial ou micro-aspersão (nunca aspersão que molha a folha)',
    cicloDias: '40 a 65',
    dicas: [
      'Alface sofre muito com calor acima de 28°C — em regiões quentes, use sombrite de 30% e prefira cultivares tipo "Crespa" ou "Americana", que resistem melhor ao florescimento precoce.',
      'Composto maduro e húmus de minhoca fazem diferença enorme. A alface responde rápido à matéria orgânica de qualidade — colheita mais rápida e folhas mais firmes.',
      'Consórcio com cenoura ou cebolinha aproveita melhor o espaço e cria confusão olfativa que afasta alguns insetos-praga. É agroecologia simples que funciona em qualquer quintal.'
    ],
    rotacao: ['feijao', 'milho'],
    pontuacaoBase: 88,
    descricao: 'Hortaliça de ciclo curto, ideal pra pequenas propriedades, hortas urbanas e periurbanas. Com manejo simples e baixo custo, gera retorno rápido e frequente.'
  },

  tomate: {
    nome: 'Tomate',
    icone: '🍅',
    climas: ['Sul', 'Sudeste', 'Centro-Oeste'],
    solos: ['humoso', 'misto'],
    tecnica: 'Cultivo tutorado (estaqueado) com poda lateral e desbaste',
    irrigacao: 'Gotejamento direto na zona radicular — obrigatório pra evitar doenças fúngicas',
    cicloDias: '90 a 130',
    dicas: [
      'Deficiência de cálcio causa podridão apical (aquela mancha preta na base do fruto). Corrija com calcário e boro no preparo do solo — é mais barato prevenir do que perder metade da produção.',
      'Nunca molhe a folhagem do tomate. O gotejamento no solo é obrigatório — folhas úmidas são caminho livre pra requeima e murcha-bacteriana.',
      'Plante manjericão ou calêndula nas entrelinhas. Repelem moscas-brancas e afídeos naturalmente, sem precisar de inseticida. Bônus: o manjericão vai pra cozinha depois.'
    ],
    rotacao: ['milho', 'feijao'],
    pontuacaoBase: 68,
    descricao: 'Exige manejo técnico rigoroso, mas o retorno é alto. Com irrigação controlada e manejo integrado de pragas, o tomate pode ser produzido com impacto reduzido.'
  },

  mandioca: {
    nome: 'Mandioca',
    icone: '🌿',
    climas: ['Norte', 'Nordeste', 'Centro-Oeste'],
    solos: ['arenoso', 'misto'],
    tecnica: 'Plantio em fileiras com cobertura morta — adapta bem a solos pobres',
    irrigacao: 'Muito tolerante à seca · Captação de chuva quando disponível é suficiente',
    cicloDias: '270 a 540',
    dicas: [
      'A mandioca aguenta solo pobre, mas responde muito bem a composto e esterco curtido. Com matéria orgânica, a raiz engrossa mais rápido e a produção pode dobrar.',
      'Não queime as ramas depois da colheita — são ótimas pra cobertura morta ou pra jogar na composteira. É biomassa de graça.',
      'Em terreno com inclinação, plante em curvas de nível. As raízes da mandioca são rasas e não seguram bem o solo sozinhas — em chuva forte, a erosão pode ser séria.'
    ],
    rotacao: ['feijao', 'milho'],
    pontuacaoBase: 85,
    descricao: 'Cultura símbolo da resistência no semiárido brasileiro. Altamente adaptada à seca, de baixo custo e com alto valor nutricional. Base alimentar de milhões de famílias.'
  },

  feijao: {
    nome: 'Feijão',
    icone: '🫛',
    climas: ['Sul', 'Sudeste', 'Nordeste', 'Centro-Oeste'],
    solos: ['humoso', 'misto', 'arenoso'],
    tecnica: 'Plantio em sulcos com inoculação de Rhizobium — evitar solo compactado',
    irrigacao: 'Aspersão moderada · Solo encharcado é inimigo — causa podridão radicular',
    cicloDias: '60 a 90',
    dicas: [
      'Inoculante de Rhizobium phaseoli nas sementes aumenta produção e elimina a necessidade de nitrogênio sintético. Custa pouco e faz diferença real.',
      'O feijão deixa o solo rico pra quem vier depois. Use ele estrategicamente antes de culturas exigentes em nitrogênio, como milho ou alface.',
      'Se o solo for pesado ou tiver histórico de encharcamento, plante em camalhões (leiras elevadas). A podridão radicular é a causa número um de perda no feijão.'
    ],
    rotacao: ['milho', 'alface'],
    pontuacaoBase: 82,
    descricao: 'Leguminosa fundamental da alimentação brasileira. Ciclo médio-curto, fixa nitrogênio e melhora a estrutura do solo — perfeito como cultura intermediária na rotação.'
  },

  arroz: {
    nome: 'Arroz',
    icone: '🌾',
    climas: ['Norte', 'Nordeste', 'Centro-Oeste', 'Sul'],
    solos: ['argiloso', 'humoso'],
    tecnica: 'Sistema de Intensificação do Arroz (SRI) — menos água, mais espaçamento',
    irrigacao: 'Irrigação intermitente (molha-seca) · Reduz consumo hídrico em até 30%',
    cicloDias: '100 a 150',
    dicas: [
      'O sistema SRI planta menos sementes, com espaçamento maior e usa irrigação intermitente. Resultado: até 20% a mais de produção usando muito menos água. Vale a pena aprender.',
      'O encharcamento constante libera metano — um gás de efeito estufa bem mais potente que o CO2. A irrigação intermitente (molha e seca alternados) reduz essas emissões em até 50%.',
      'Incorpore a palhada ao solo depois da colheita. É fonte gratuita de silício e matéria orgânica — o arroz precisa muito de silício pra resistir a doenças fúngicas.'
    ],
    rotacao: ['soja', 'milho'],
    pontuacaoBase: 70,
    descricao: 'Cereal base da dieta de mais de metade da população mundial. O sistema SRI representa uma revolução silenciosa em eficiência hídrica nessa cultura.'
  }
};


/* Dados dos tipos de solo */
const SOLOS = {

  arenoso: {
    nome: 'Arenoso',
    icone: '🏜️',
    caracteristicas: [
      'Alta permeabilidade — água passa rápido e vai embora',
      'Baixa retenção de nutrientes (são carregados com a água)',
      'Aquece rápido, boa aeração, fácil de trabalhar'
    ],
    cuidados: 'Adicione matéria orgânica regularmente (composto, esterco curtido) pra aumentar a retenção de água e nutrientes. Prefira irrigação frequente em volume menor — uma irrigação longa desperdiça mais do que 3 curtas.',
    mod: -5, // modificador de pontuação
    alerta: 'Solo arenoso perde nutrientes e água com facilidade. A incorporação contínua de matéria orgânica é fundamental — sem ela, qualquer cultura vai ter rendimento baixo.'
  },

  argiloso: {
    nome: 'Argiloso',
    icone: '🧱',
    caracteristicas: [
      'Alta retenção de água e nutrientes',
      'Compacta quando úmido — dificulta raízes e drenagem',
      'Lenta drenagem, risco de encharcamento em chuvas'
    ],
    cuidados: 'Nunca trafegue com máquinas pesadas quando úmido — compacta o solo e demora anos pra recuperar. Adicione areia grossa e composto orgânico pra melhorar a estrutura e a drenagem.',
    mod: 5,
    alerta: 'Solo argiloso pode compactar e encharcar em chuvas intensas. Se o terreno for plano, considere um sistema de drenagem antes de plantar.'
  },

  humoso: {
    nome: 'Humoso',
    icone: '🌱',
    caracteristicas: [
      'Rico em matéria orgânica e vida microbiana',
      'Excelente retenção de umidade e nutrientes',
      'Estrutura leve, friável — raízes crescem bem'
    ],
    cuidados: 'Mantenha o nível de matéria orgânica com adubações regulares. Nunca deixe o solo exposto ao sol — o calor oxida o húmus rapidamente. Cubra sempre com palha ou plantas de cobertura.',
    mod: 10,
    alerta: null // sem alerta pra esse solo, é o ideal
  },

  misto: {
    nome: 'Misto (Franco)',
    icone: '🟤',
    caracteristicas: [
      'Equilíbrio entre areia, argila e silte',
      'Boa drenagem com retenção adequada de umidade',
      'Versátil — funciona bem com a maioria das culturas'
    ],
    cuidados: 'Solo franco é o ideal pra agricultura. Mantenha a matéria orgânica em níveis altos com compostagem regular. Use rotação de culturas pra preservar a fertilidade no longo prazo.',
    mod: 8,
    alerta: null
  },

  calcario: {
    nome: 'Calcário',
    icone: '⛰️',
    caracteristicas: [
      'pH elevado (alcalino) — pode bloquear micronutrientes',
      'Baixa acidez: ferro, manganês e zinco ficam indisponíveis',
      'Boa estrutura física, mas pH precisa de correção'
    ],
    cuidados: 'Faça análise de pH antes de qualquer coisa. Solo calcário geralmente precisa de enxofre pra acidificar. Use adubos ácidos (sulfato de amônio) e muita matéria orgânica.',
    mod: -3,
    alerta: 'pH alcalino bloqueia ferro, manganês e zinco — as plantas ficam amareladas mesmo com adubo. Corrija o pH antes de plantar ou vai perder tempo e dinheiro.'
  }
};


/* Dados das regiões */
const REGIOES = {
  'Sul': {
    nome: 'Sul',
    clima: 'Subtropical — 4 estações definidas, invernos com frio, boa pluviosidade anual',
    icone: '🌲',
    bonus: 8,
    dica: 'O frio do inverno mata naturalmente muitos insetos e reduz pragas. Aproveite os meses frios pra descanso do solo com adubos verdes de inverno — aveia preta e trigo mourisco são ótimos.'
  },
  'Sudeste': {
    nome: 'Sudeste',
    clima: 'Tropical de altitude — estação seca e chuvosa bem definidas',
    icone: '🏙️',
    bonus: 5,
    dica: 'As estações seca e chuvosa são bastante previsíveis. Planeje o calendário agrícola em torno delas: plante no início das chuvas e colha antes da próxima seca prolongada.'
  },
  'Norte': {
    nome: 'Norte',
    clima: 'Equatorial — calor o ano todo, umidade alta, chuvas abundantes',
    icone: '🌳',
    bonus: 3,
    dica: 'Umidade alta favorece doenças fúngicas. Prefira espaçamentos maiores pra circulação do ar e considere cultivares adaptadas ao sombreamento em consórcio com árvores nativas da região.'
  },
  'Nordeste': {
    nome: 'Nordeste',
    clima: 'Semiárido a tropical — variações grandes, seca intensa no interior',
    icone: '☀️',
    bonus: 0,
    dica: 'Invista em cisternas de captação de chuva e use cobertura morta (mulching) pra reter umidade no solo o máximo possível. Técnicas de agroecologia têm transformado o semiárido em região produtiva.'
  },
  'Centro-Oeste': {
    nome: 'Centro-Oeste',
    clima: 'Tropical — seca longa (5 a 6 meses), chuvas concentradas no verão',
    icone: '🌵',
    bonus: 6,
    dica: 'O solo do Cerrado é naturalmente ácido. Faça análise e corrija o pH com calcário antes de plantar. E preserve as matas de galeria ao redor dos córregos — elas garantem a água do lençol freático.'
  }
};


/* ================================================================
   CÁLCULO DA PONTUAÇÃO SUSTENTÁVEL

   A nota final vai de 0 a 100 e é composta por:
   - pontuação base da cultura
   - bônus/penalidade do tipo de solo
   - bônus da região
   - bônus de compatibilidade (solo ideal pra essa cultura +8)
   - bônus de compatibilidade (região ideal pra essa cultura +7)
   ================================================================ */
function calcularPontuacao(culturaNome, soloNome, regiaoNome) {
  var c = CULTURAS[culturaNome];
  var s = SOLOS[soloNome];
  var r = REGIOES[regiaoNome];

  var pontos = c.pontuacaoBase + s.mod + r.bonus;

  // bônus se o solo escolhido for ideal pra essa cultura
  if (c.solos.includes(soloNome)) {
    pontos += 8;
  }

  // bônus se a região for ideal pra essa cultura
  if (c.climas.includes(regiaoNome)) {
    pontos += 7;
  }

  // garante que fica entre 0 e 100
  return Math.min(100, Math.max(0, Math.round(pontos)));
}


/* Retorna classe CSS e texto de badge de acordo com a pontuação */
function classificarPontuacao(pts) {
  if (pts >= 85) return { classe: 'pontuacao--excelente', badge: '🏆 Excelente',    msgClasse: 'resultado__msg--positiva',  texto: '🎉 Ótima escolha! Essa combinação é muito favorável pra produção sustentável.' };
  if (pts >= 70) return { classe: 'pontuacao--boa',       badge: '✅ Boa escolha',   msgClasse: 'resultado__msg--positiva',  texto: '👍 Boa seleção! Com as técnicas certas, sua produção vai ser eficiente e sustentável.' };
  if (pts >= 55) return { classe: 'pontuacao--media',     badge: '⚠️ Moderado',      msgClasse: 'resultado__msg--neutra',    texto: '🤔 Combinação viável, mas vai exigir cuidados adicionais pra ser realmente sustentável.' };
  return            { classe: 'pontuacao--baixa',     badge: '🔴 Difícil',       msgClasse: 'resultado__msg--negativa', texto: '⚠️ Essa combinação não é ideal. Considere ajustar a cultura ou investir na correção do solo.' };
}


/* Gera lista de alertas baseados nas incompatibilidades */
function gerarAlertas(culturaNome, soloNome, regiaoNome) {
  var alertas = [];
  var c = CULTURAS[culturaNome];
  var s = SOLOS[soloNome];

  if (!c.solos.includes(soloNome)) {
    alertas.push(
      'O solo ' + s.nome + ' não é o ideal pra ' + c.nome + '. '
      + 'Recomendamos investir na correção do solo com composto orgânico antes de plantar.'
    );
  }

  if (!c.climas.includes(regiaoNome)) {
    alertas.push(
      'A região ' + regiaoNome + ' traz desafios climáticos pra ' + c.nome + '. '
      + 'Avalie cultivares adaptadas ao clima local antes de investir na cultura.'
    );
  }

  if (s.alerta) {
    alertas.push(s.alerta);
  }

  return alertas;
}


/* ================================================================
   GERAÇÃO DO HTML DE RESULTADO
   
   Toda a parte de montar e injetar o HTML no DOM fica aqui.
   Separado da lógica de dados pra facilitar modificações futuras.
   ================================================================ */

/* Monta o SVG do anel de pontuação */
function gerarAnelPontuacao(pts, classe, badge) {
  // circunferência = 2π × 30 (raio do círculo no SVG)
  var circ = 188.5;
  var offset = circ * (1 - pts / 100);

  return `
    <div class="pontuacao-widget ${classe}">
      <div class="pontuacao-widget__anel" aria-label="Pontuação sustentável: ${pts} de 100">
        <svg class="pontuacao-widget__svg" viewBox="0 0 72 72" xmlns="http://www.w3.org/2000/svg">
          <circle class="pontuacao-widget__trilha" cx="36" cy="36" r="30" />
          <circle
            class="pontuacao-widget__fill"
            cx="36" cy="36" r="30"
            style="stroke-dashoffset: ${offset}"
          />
        </svg>
        <span class="pontuacao-widget__numero" aria-hidden="true">${pts}</span>
      </div>
      <span class="pontuacao-widget__label">Sustentabilidade</span>
      <span class="pontuacao-widget__badge">${badge}</span>
    </div>
  `;
}

/* Transforma um array de strings em itens de lista HTML */
function listaHtml(itens, icone) {
  return itens.map(function(item) {
    return `
      <div class="resultado__item">
        <span class="resultado__item-icone" aria-hidden="true">${icone}</span>
        <span>${item}</span>
      </div>
    `;
  }).join('');
}

/* Função principal: gera e injeta o HTML completo do resultado */
function mostrarResultado(culturaNome, soloNome, regiaoNome, nomeProdutor) {
  var c      = CULTURAS[culturaNome];
  var s      = SOLOS[soloNome];
  var r      = REGIOES[regiaoNome];
  var pts    = calcularPontuacao(culturaNome, soloNome, regiaoNome);
  var classi = classificarPontuacao(pts);
  var alertas = gerarAlertas(culturaNome, soloNome, regiaoNome);

  // Monta os nomes de cultura pra rotação
  var rotacaoNomes = c.rotacao
    .map(function(nome) { return CULTURAS[nome] ? CULTURAS[nome].icone + ' ' + CULTURAS[nome].nome : nome; })
    .join(' · ');

  // Saudação personalizada com o nome do produtor (se informou)
  var saudacao = nomeProdutor.trim()
    ? '<p class="resultado__saudacao">Olá, ' + nomeProdutor.trim() + '! Aqui estão suas recomendações personalizadas.</p>'
    : '';

  // Alertas — se não tiver nenhum, mostra mensagem positiva
  var alertasHtml = alertas.length > 0
    ? listaHtml(alertas, '⚠️')
    : '<div class="resultado__item"><span class="resultado__item-icone">✅</span><span>Sem alertas! Essa é uma ótima combinação.</span></div>';

  // Monta o HTML completo
  var html = `
    ${saudacao}

    <div class="resultado__msg ${classi.msgClasse}" role="status">
      ${classi.texto}
    </div>

    <div class="resultado__cabecalho">
      <div>
        <h3 class="resultado__titulo">
          ${c.icone} ${c.nome} · ${s.icone} ${s.nome} · ${r.icone} ${r.nome}
        </h3>
        <p class="resultado__subtitulo">
          Ciclo: ${c.cicloDias} dias · ${r.clima}
        </p>
      </div>
      ${gerarAnelPontuacao(pts, classi.classe, classi.badge)}
    </div>

    <div class="resultado__secoes">

      <div class="resultado__secao resultado__secao--rec">
        <div class="resultado__secao-cabecalho">
          <span aria-hidden="true">🌾</span> Técnica e irrigação recomendadas
        </div>
        <div class="resultado__secao-corpo">
          <p class="resultado__texto"><strong>Técnica:</strong> ${c.tecnica}</p>
          <p class="resultado__texto" style="margin-top:0.5rem"><strong>Irrigação:</strong> ${c.irrigacao}</p>
          <p class="resultado__texto" style="margin-top:0.5rem"><strong>Rotação indicada:</strong> ${rotacaoNomes}</p>
        </div>
      </div>

      <div class="resultado__secao resultado__secao--dicas">
        <div class="resultado__secao-cabecalho">
          <span aria-hidden="true">💡</span> Dicas sustentáveis pra essa cultura
        </div>
        <div class="resultado__secao-corpo">
          <div class="resultado__lista">
            ${listaHtml(c.dicas, '🌱')}
          </div>
        </div>
      </div>

      <div class="resultado__secao resultado__secao--analise">
        <div class="resultado__secao-cabecalho">
          <span aria-hidden="true">🔬</span> Análise do solo · ${s.nome}
        </div>
        <div class="resultado__secao-corpo">
          <div class="resultado__lista">
            ${listaHtml(s.caracteristicas, '🔍')}
          </div>
          <p class="resultado__texto" style="margin-top:1rem;padding-top:1rem;border-top:1px solid var(--borda)">
            <strong>Cuidados:</strong> ${s.cuidados}
          </p>
          <p class="resultado__texto" style="margin-top:0.75rem">
            <strong>Dica regional (${r.nome}):</strong> ${r.dica}
          </p>
        </div>
      </div>

      <div class="resultado__secao resultado__secao--alerta">
        <div class="resultado__secao-cabecalho">
          <span aria-hidden="true">⚠️</span> Alertas e pontos de atenção
        </div>
        <div class="resultado__secao-corpo">
          <div class="resultado__lista">${alertasHtml}</div>
        </div>
      </div>

      <div class="resultado__secao resultado__secao--analise">
        <div class="resultado__secao-cabecalho">
          <span aria-hidden="true">📖</span> Por que essa recomendação?
        </div>
        <div class="resultado__secao-corpo">
          <p class="resultado__texto">${c.descricao}</p>
        </div>
      </div>

    </div>
  `;

  // Injeta o HTML no painel
  var conteudo = document.getElementById('conteudoResultado');
  if (conteudo) {
    conteudo.innerHTML = html;
  }

  // Exibe o painel com animação
  var placeholder = document.getElementById('placeholder');
  var painel      = document.getElementById('painelResultados');

  if (placeholder) placeholder.classList.add('escondido');
  if (conteudo)    conteudo.classList.add('visivel');
  if (painel)      painel.classList.add('tem-resultado');

  // Anima o anel SVG (precisa de requestAnimationFrame pra funcionar certo)
  requestAnimationFrame(function() {
    var fill = document.querySelector('.pontuacao-widget__fill');
    if (!fill) return;

    // guarda o valor final
    var offsetFinal = fill.style.strokeDashoffset;

    // reseta pro início
    fill.style.strokeDashoffset = '188.5';

    // no próximo frame, aplica o valor final — dispara a animação CSS
    requestAnimationFrame(function() {
      fill.style.strokeDashoffset = offsetFinal;
    });
  });
}


/* ================================================================
   FORMULÁRIO — validação e processamento
   ================================================================ */
function inicializarFormulario() {
  var form        = document.getElementById('formAssistente');
  var btnAnalisar = document.getElementById('btnAnalisar');

  if (!form) return;

  form.addEventListener('submit', function(e) {
    e.preventDefault(); // impede reload da página

    var regiao  = document.getElementById('selectRegiao').value;
    var solo    = document.getElementById('selectSolo').value;
    var cultura = document.getElementById('selectCultura').value;
    var nome    = document.getElementById('inputNome').value;

    // limpa erros anteriores
    limparErros();

    // valida cada campo obrigatório
    var temErro = false;

    if (!regiao) {
      mostrarErroCampo('selectRegiao-erro', 'Selecione a região.');
      temErro = true;
    }

    if (!solo) {
      mostrarErroCampo('selectSolo-erro', 'Selecione o tipo de solo.');
      temErro = true;
    }

    if (!cultura) {
      mostrarErroCampo('selectCultura-erro', 'Selecione a cultura desejada.');
      temErro = true;
    }

    if (temErro) {
      // mostra erro geral e foca no primeiro campo com problema
      var erroGeral = document.getElementById('erroGeral');
      if (erroGeral) {
        erroGeral.textContent = 'Preencha todos os campos obrigatórios para continuar.';
        erroGeral.classList.add('visivel');
      }
      return;
    }

    // ativa loading visual no botão
    btnAnalisar.classList.add('btn--carregando');
    btnAnalisar.disabled = true;

    // delay de 600ms pra dar feedback de "processando"
    setTimeout(function() {
      mostrarResultado(cultura, solo, regiao, nome);

      btnAnalisar.classList.remove('btn--carregando');
      btnAnalisar.disabled = false;

      // em mobile, rola suave pro resultado
      if (window.innerWidth <= 900) {
        var painel = document.getElementById('painelResultados');
        if (painel) {
          painel.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    }, 600);
  });
}

function mostrarErroCampo(id, mensagem) {
  var el = document.getElementById(id);
  if (el) {
    el.textContent = mensagem;
    el.classList.add('visivel');
  }
}

function limparErros() {
  // limpa erros individuais
  var erros = document.querySelectorAll('.form__erro');
  erros.forEach(function(el) {
    el.textContent = '';
    el.classList.remove('visivel');
  });

  // limpa erro geral
  var erroGeral = document.getElementById('erroGeral');
  if (erroGeral) {
    erroGeral.textContent = '';
    erroGeral.classList.remove('visivel');
  }
}


/* ================================================================
   TEMA ESCURO / CLARO
   Salva a preferência no localStorage pra manter entre sessões
   ================================================================ */
function inicializarTema() {
  var html    = document.documentElement;
  var btn     = document.getElementById('btnTema');
  var icone   = document.getElementById('icone-tema');

  // lê o tema salvo, ou usa escuro como padrão
  var temaSalvo = localStorage.getItem('agroguide-tema') || 'dark';
  aplicarTema(temaSalvo);

  if (btn) {
    btn.addEventListener('click', function() {
      var atual = html.getAttribute('data-theme');
      aplicarTema(atual === 'dark' ? 'light' : 'dark');
    });
  }

  function aplicarTema(tema) {
    html.setAttribute('data-theme', tema);
    localStorage.setItem('agroguide-tema', tema);

    if (icone) {
      icone.textContent = tema === 'dark' ? '🌙' : '☀️';
    }

    if (btn) {
      btn.setAttribute('aria-label', tema === 'dark' ? 'Mudar para tema claro' : 'Mudar para tema escuro');
    }
  }
}


/* ================================================================
   HEADER — fica opaco quando rola a página
   ================================================================ */
function inicializarHeader() {
  var header = document.getElementById('header');
  if (!header) return;

  var esperando = false;

  window.addEventListener('scroll', function() {
    if (esperando) return;
    esperando = true;

    requestAnimationFrame(function() {
      if (window.scrollY > 20) {
        header.classList.add('header--rolado');
      } else {
        header.classList.remove('header--rolado');
      }
      esperando = false;
    });
  }, { passive: true });

  // verifica posição inicial (caso a página já carregue com scroll)
  if (window.scrollY > 20) {
    header.classList.add('header--rolado');
  }
}


/* ================================================================
   MENU MOBILE — hambúrguer
   ================================================================ */
function inicializarMenuMobile() {
  var btn    = document.getElementById('btnMobile');
  var links  = document.getElementById('navLinks');

  if (!btn || !links) return;

  btn.addEventListener('click', function() {
    var aberto = links.classList.toggle('aberto');
    btn.classList.toggle('aberto', aberto);
    btn.setAttribute('aria-expanded', String(aberto));
    btn.setAttribute('aria-label', aberto ? 'Fechar menu' : 'Abrir menu de navegação');
  });

  // fecha ao clicar em qualquer link
  links.querySelectorAll('.nav__link').forEach(function(link) {
    link.addEventListener('click', function() {
      fecharMenu();
    });
  });

  // fecha ao clicar fora do menu
  document.addEventListener('click', function(e) {
    var foraDoMenu = !btn.contains(e.target) && !links.contains(e.target);
    if (foraDoMenu && links.classList.contains('aberto')) {
      fecharMenu();
    }
  });

  function fecharMenu() {
    links.classList.remove('aberto');
    btn.classList.remove('aberto');
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-label', 'Abrir menu de navegação');
  }
}


/* ================================================================
   PAINÉIS :TARGET — fecha com a tecla ESC
   
   O CSS já cuida do show/hide via :target, mas o ESC é acessibilidade.
   O :target é limpo redirecionando pro href="#tecnicas".
   ================================================================ */
function inicializarPaineisTarget() {
  document.addEventListener('keydown', function(e) {
    if (e.key !== 'Escape') return;

    // verifica se algum painel está aberto (tem um :target ativo)
    var paineis = document.querySelectorAll('.detalhe-painel');
    paineis.forEach(function(painel) {
      if (painel.id && window.location.hash === '#' + painel.id) {
        // simula clique no link de fechar (vai pra #tecnicas e fecha o painel)
        var fechar = painel.querySelector('.detalhe-painel__fechar');
        if (fechar) fechar.click();
      }
    });
  });
}


/* ================================================================
   ANIMAÇÕES DE ENTRADA — Intersection Observer
   Cards ganham a classe "animar-entrada" quando ficam visíveis
   ================================================================ */
function inicializarAnimacoes() {
  if (!('IntersectionObserver' in window)) return;

  var observer = new IntersectionObserver(function(entries) {
    entries.forEach(function(entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('animar-entrada');
        observer.unobserve(entry.target); // não precisa ficar observando depois
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.sobre__card, .tecnica__card').forEach(function(el) {
    observer.observe(el);
  });
}


/* ================================================================
   NAVEGAÇÃO SUAVE — links de âncora
   ================================================================ */
function inicializarNavegacao() {
  document.querySelectorAll('a[href^="#"]').forEach(function(link) {
    link.addEventListener('click', function(e) {
      var href = link.getAttribute('href');

      // não interfere nos links dos painéis :target (eles têm comportamento especial)
      if (href.startsWith('#detalhe-')) return;

      var destino = document.querySelector(href);
      if (destino) {
        e.preventDefault();
        destino.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
}


/* ================================================================
   INICIALIZAÇÃO — executa tudo quando o DOM tiver pronto
   ================================================================ */
document.addEventListener('DOMContentLoaded', function() {
  inicializarTema();
  inicializarHeader();
  inicializarMenuMobile();
  inicializarFormulario();
  inicializarPaineisTarget();
  inicializarAnimacoes();
  inicializarNavegacao();

  // mensagem no console pra quem inspecionar o código
  console.log('%c🌿 AgroGuide Inteligente', 'color: #7bc67e; font-size: 15px; font-weight: bold;');
  console.log('%cProjeto Agrinho 2026 · HTML, CSS e JavaScript puro', 'color: #9abf9c; font-size: 12px;');
});