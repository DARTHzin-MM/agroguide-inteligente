/**
 * ================================================================
 * AgroGuide Inteligente — script.js
 * Autor: AgroGuide Team
 *
 * ESTRUTURA DO ARQUIVO:
 *  1. Banco de dados (culturas, solos, regiões)
 *  2. Lógica de pontuação sustentável
 *  3. Motor de recomendação (cruzamento dos dados)
 *  4. Geração de HTML dos resultados (DOM)
 *  5. Controles de UI (tema, menu mobile, scroll, formulário)
 *  6. Animações de entrada por scroll (Intersection Observer)
 *  7. Inicialização
 * ================================================================
 */

'use strict'; // Ativa modo estrito: previne erros silenciosos


/* ================================================================
   1. BANCO DE DADOS DO SISTEMA
   Aqui ficam TODAS as informações usadas para gerar recomendações.
   Para adicionar dados: basta adicionar chaves aos objetos abaixo.
   ================================================================ */

/**
 * CULTURAS — informações técnicas de cada cultura disponível.
 *
 * Cada entrada possui:
 *  - nome:        nome amigável para exibição
 *  - icone:       emoji representativo
 *  - climas:      regiões onde essa cultura se desenvolve bem
 *  - solos:       tipos de solo ideais para ela
 *  - tecnica:     técnica de cultivo recomendada
 *  - irrigacao:   método de irrigação adequado
 *  - cicloDias:   duração aproximada do ciclo em dias
 *  - dicas:       array de dicas sustentáveis específicas
 *  - rotacao:     culturas recomendadas para rotação após essa
 *  - pontuacaoBase: pontuação sustentável base (0-100)
 *  - descricao:   explicação educativa resumida
 */
const CULTURAS = {
  milho: {
    nome: 'Milho',
    icone: '🌽',
    climas: ['Sul', 'Sudeste', 'Centro-Oeste', 'Nordeste'],
    solos: ['humoso', 'misto', 'argiloso'],
    tecnica: 'Plantio direto com cobertura morta',
    irrigacao: 'Aspersão ou sulcos (fase vegetativa) · Gotejamento (fase reprodutiva)',
    cicloDias: '120 a 150',
    dicas: [
      'Realize rotação com soja ou feijão no ciclo seguinte — o milho consome muito nitrogênio e essas leguminosas devolvem esse nutriente ao solo.',
      'Utilize palha do milho como cobertura morta após a colheita para manter a umidade e reduzir o uso de água.',
      'Consórcio com braquiária na entrelinha protege o solo, adiciona matéria orgânica e suprime invasoras naturalmente.'
    ],
    rotacao: ['soja', 'feijao'],
    pontuacaoBase: 72,
    descricao: 'Cultura de grande demanda energética e hídrica. Com manejo adequado, pode ser altamente sustentável, especialmente no sistema de plantio direto.'
  },

  soja: {
    nome: 'Soja',
    icone: '🫘',
    climas: ['Sul', 'Sudeste', 'Centro-Oeste'],
    solos: ['humoso', 'misto', 'argiloso'],
    tecnica: 'Plantio direto com inoculação de Bradyrhizobium',
    irrigacao: 'Pivô central ou aspersão · Evitar excesso hídrico nas fases R1–R6',
    cicloDias: '100 a 135',
    dicas: [
      'Inocule as sementes com bactérias Bradyrhizobium japonicum antes do plantio — elas fixam nitrogênio do ar e podem eliminar 100% do adubo nitrogenado necessário.',
      'Após a soja, plante milho ou sorgo. A soja enriquece o solo com nitrogênio, beneficiando a cultura seguinte.',
      'Utilize cultivares resistentes ao percevejo para reduzir a necessidade de inseticidas na fase reprodutiva.'
    ],
    rotacao: ['milho', 'arroz'],
    pontuacaoBase: 80,
    descricao: 'Leguminosa que fixa nitrogênio atmosférico. Quando manejada com inoculação biológica, reduz drasticamente o uso de fertilizantes sintéticos.'
  },

  alface: {
    nome: 'Alface',
    icone: '🥬',
    climas: ['Sul', 'Sudeste'],
    solos: ['humoso', 'misto'],
    tecnica: 'Cultivo em canteiros elevados com cobertura de palha',
    irrigacao: 'Gotejamento subsuperficial ou micro-aspersão',
    cicloDias: '40 a 65',
    dicas: [
      'A alface é sensível ao calor excessivo — em regiões quentes, prefira cultivares resistentes ao florescimento (bolting) e instale sombrite de 30%.',
      'Compostagem é fundamental: a alface responde muito bem ao húmus, que melhora a textura do solo e a absorção de nutrientes.',
      'Cultivo em consórcio com cenoura ou cebolinha aproveita melhor o espaço e reduz incidência de pragas — é agroecologia na prática.'
    ],
    rotacao: ['feijao', 'milho'],
    pontuacaoBase: 88,
    descricao: 'Hortaliça de ciclo curto, ideal para pequenas propriedades e hortas urbanas. Exige pouca área e gera retorno rápido com manejo sustentável simples.'
  },

  tomate: {
    nome: 'Tomate',
    icone: '🍅',
    climas: ['Sul', 'Sudeste', 'Centro-Oeste'],
    solos: ['humoso', 'misto'],
    tecnica: 'Cultivo tutelado (tutorado) com poda lateral controlada',
    irrigacao: 'Gotejamento direto na zona das raízes (obrigatório)',
    cicloDias: '90 a 130',
    dicas: [
      'O tomate é exigente em cálcio e boro — a deficiência causa podridão apical. Aplique calcário e bórax no preparo do solo para prevenir.',
      'Gotejamento é mandatório: folhagem úmida favorece requeima e outras doenças fúngicas. Molhe somente o solo, nunca a planta.',
      'Cultive manjericão ou calêndula nas entrelinhas — repelem afídeos e moscas-brancas de forma natural, reduzindo necessidade de defensivos.'
    ],
    rotacao: ['milho', 'feijao'],
    pontuacaoBase: 68,
    descricao: 'Alta exigência nutricional e hídrica. Exige manejo técnico cuidadoso. O retorno financeiro é elevado quando o manejo sustentável é aplicado corretamente.'
  },

  mandioca: {
    nome: 'Mandioca',
    icone: '🌿',
    climas: ['Norte', 'Nordeste', 'Centro-Oeste'],
    solos: ['arenoso', 'misto'],
    tecnica: 'Plantio em fileiras com cobertura morta do solo',
    irrigacao: 'Tolerante à seca · Captação de água da chuva quando disponível',
    cicloDias: '270 a 540',
    dicas: [
      'A mandioca tolera solos pobres, mas responde bem à adição de matéria orgânica — composto ou esterco curtido aumenta significativamente a produção de raízes.',
      'Nunca queime os restos culturais. As ramas da mandioca são excelente material para cobertura morta ou compostagem.',
      'Plante em curvas de nível em terrenos com declividade para evitar erosão — a mandioca possui raízes superficiais que sozinhas não prendem bem o solo.'
    ],
    rotacao: ['feijao', 'milho'],
    pontuacaoBase: 85,
    descricao: 'Cultura altamente adaptada ao semiárido brasileiro. Resistente à seca, de baixo custo de produção e com alto valor nutricional e econômico.'
  },

  feijao: {
    nome: 'Feijão',
    icone: '🫛',
    climas: ['Sul', 'Sudeste', 'Nordeste', 'Centro-Oeste'],
    solos: ['humoso', 'misto', 'arenoso'],
    tecnica: 'Plantio em sulcos com inoculação de Rhizobium',
    irrigacao: 'Aspersão moderada · Evitar solo encharcado (causa podridão radicular)',
    cicloDias: '60 a 90',
    dicas: [
      'Inocule as sementes com Rhizobium phaseoli — aumenta a produção e elimina a necessidade de nitrogênio sintético, tornando o cultivo mais barato e limpo.',
      'O feijão é ótimo predecessor: enriquece o solo para a cultura seguinte. Use-o estrategicamente na rotação antes de culturas exigentes em nitrogênio.',
      'Evite solos encharcados a todo custo — a podridão radicular é a principal causa de perdas. Prefira plantio em camalhões em solos pesados.'
    ],
    rotacao: ['milho', 'alface'],
    pontuacaoBase: 82,
    descricao: 'Leguminosa de ciclo médio-curto, base da alimentação brasileira. Fixa nitrogênio e melhora estrutura do solo para as culturas seguintes.'
  },

  arroz: {
    nome: 'Arroz',
    icone: '🌾',
    climas: ['Norte', 'Nordeste', 'Centro-Oeste', 'Sul'],
    solos: ['argiloso', 'humoso'],
    tecnica: 'Sistema de Intensificação do Arroz (SRI) — menor uso de água',
    irrigacao: 'Irrigação intermitente (molha-seca) · Reduz consumo de água em até 30%',
    cicloDias: '100 a 150',
    dicas: [
      'O sistema SRI (Sistema de Intensificação do Arroz) planta menos sementes com mais espaçamento e usa irrigação intermitente — produz mais arroz com muito menos água.',
      'Maneje o nível d\'água de forma cuidadosa: o encharcamento constante emite metano, um gás de efeito estufa. A irrigação intermitente reduz até 50% dessas emissões.',
      'Incorpore a palhada do arroz ao solo após a colheita para adicionar silício e matéria orgânica naturalmente.'
    ],
    rotacao: ['soja', 'milho'],
    pontuacaoBase: 70,
    descricao: 'Cereal fundamental para a alimentação brasileira. O sistema SRI representa uma revolução em sustentabilidade hídrica nessa cultura.'
  }
};


/**
 * SOLOS — características e cuidados específicos por tipo de solo.
 *
 * Cada entrada possui:
 *  - nome:        nome amigável
 *  - icone:       emoji
 *  - caracteristicas: array com 3 características principais
 *  - cuidados:    o que deve ser feito para melhorar esse solo
 *  - pontuacao:   modificador de pontuação sustentável (-10 a +10)
 *  - alerta:      mensagem de alerta específica (ou null)
 */
const SOLOS = {
  arenoso: {
    nome: 'Arenoso',
    icone: '🏜️',
    caracteristicas: [
      'Alta permeabilidade — água passa rapidamente',
      'Baixa retenção de nutrientes',
      'Aquece rapidamente; boa aeração'
    ],
    cuidados: 'Adicione matéria orgânica (composto ou esterco) regularmente para aumentar a retenção de água e nutrientes. Irrigação frequente e em menor volume é mais eficiente do que irrigações longas e espaçadas.',
    pontuacao: -5,
    alerta: 'Solo arenoso perde nutrientes e água com facilidade. A incorporação contínua de matéria orgânica é fundamental para viabilizar uma boa produção sustentável.'
  },

  argiloso: {
    nome: 'Argiloso',
    icone: '🧱',
    caracteristicas: [
      'Alta retenção de água e nutrientes',
      'Compactação fácil quando úmido',
      'Lenta drenagem; risco de encharcamento'
    ],
    cuidados: 'Evite trafegar com máquinas pesadas quando o solo estiver úmido para não compactar. Adicione areia grossa e composto orgânico para melhorar a estrutura. Plantio direto ajuda muito a preservar os agregados do solo.',
    pontuacao: 5,
    alerta: 'Solo argiloso pode compactar e encharcará em chuvas intensas. Implante sistema de drenagem se o lote for plano e cuide para não manejar o solo encharcado.'
  },

  humoso: {
    nome: 'Humoso',
    icone: '🌱',
    caracteristicas: [
      'Rico em matéria orgânica e vida microbiana',
      'Excelente retenção de umidade e nutrientes',
      'Estrutura friável, fácil de trabalhar'
    ],
    cuidados: 'Mantenha a matéria orgânica com adubações regulares e não deixe o solo exposto. Cubra sempre com palha ou plantas de cobertura para proteger o húmus da evaporação e do sol.',
    pontuacao: 10,
    alerta: null
  },

  misto: {
    nome: 'Misto (Franco)',
    icone: '🟤',
    caracteristicas: [
      'Equilíbrio entre areia, argila e silte',
      'Boa drenagem com retenção adequada',
      'Versátil e produtivo para a maioria das culturas'
    ],
    cuidados: 'Solo franco é o ideal para agricultura. Mantenha a matéria orgânica em níveis altos com compostagem regular e use rotação de culturas para preservar a fertilidade ao longo dos anos.',
    pontuacao: 8,
    alerta: null
  },

  calcario: {
    nome: 'Calcário',
    icone: '⛰️',
    caracteristicas: [
      'pH elevado (alcalino) — pode bloquear nutrientes',
      'Baixa acidez; pode faltar ferro, manganês e zinco',
      'Boa estrutura física mas pH exige correção'
    ],
    cuidados: 'Faça análise de pH antes de plantar. Solo calcário geralmente precisa de enxofre para acidificar levemente. Use adubos ácidos (sulfato de amônio) e matéria orgânica para equilibrar a disponibilidade de micronutrientes.',
    pontuacao: -3,
    alerta: 'pH alcalino bloqueia ferro, manganês e zinco. Realize análise de solo e corrija antes do plantio para evitar deficiências nutricionais graves.'
  }
};


/**
 * REGIÕES — características climáticas e bônus de pontuação por região.
 *
 * Cada entrada possui:
 *  - nome:      nome completo da região
 *  - clima:     descrição sintética do clima
 *  - icone:     emoji
 *  - bonus:     modificador de pontuação (+ ou -)
 *  - dica:      dica regional específica
 */
const REGIOES = {
  'Sul': {
    nome: 'Sul',
    clima: 'Subtropical — 4 estações definidas, invernos frios, boa pluviosidade',
    icone: '🌲',
    bonus: 8,
    dica: 'O frio do inverno reduz pragas naturalmente. Aproveite os meses de baixa temperatura para descanso do solo e plantio de adubos verdes de inverno como aveia e trigo mourisco.'
  },
  'Sudeste': {
    nome: 'Sudeste',
    clima: 'Tropical de altitude — estação seca e chuvosa bem definidas',
    icone: '🏙️',
    bonus: 5,
    dica: 'As estações seca e chuvosa são previsíveis. Planeje o calendário agrícola em torno delas: plantio no início das chuvas e colheita antes da próxima estação seca.'
  },
  'Norte': {
    nome: 'Norte',
    clima: 'Equatorial — calor e umidade elevados, chuvas abundantes',
    icone: '🌳',
    bonus: 3,
    dica: 'Alta umidade favorece doenças fúngicas. Prefira espaçamentos maiores para circulação do ar e cultive espécies adaptadas ao sombreamento em consórcio com árvores nativas.'
  },
  'Nordeste': {
    nome: 'Nordeste',
    clima: 'Semiárido a tropical — grandes variações; seca intensa no interior',
    icone: '☀️',
    bonus: 0,
    dica: 'Implante cisternas de captação de água da chuva e use técnicas de mulching (cobertura morta) para reter umidade no solo. A agroecologia tem transformado o semiárido em oportunidade.'
  },
  'Centro-Oeste': {
    nome: 'Centro-Oeste',
    clima: 'Tropical — estação seca longa, chuvas concentradas no verão',
    icone: '🌵',
    bonus: 6,
    dica: 'O Cerrado possui solo naturalmente ácido. Faça análise e corrija o pH com calcário antes do plantio. A preservação das matas de galeria é essencial para manter as fontes de água da região.'
  }
};


/* ================================================================
   2. LÓGICA DE PONTUAÇÃO SUSTENTÁVEL
   ================================================================ */

/**
 * Calcula a pontuação sustentável de 0 a 100 baseada nas escolhas.
 *
 * A pontuação é composta por:
 *  - Pontuação base da cultura escolhida
 *  - Bônus/penalidade do solo
 *  - Bônus da região
 *  - Bônus de compatibilidade (se solo e região são ideais para a cultura)
 *
 * @param {string} cultura  - chave da cultura escolhida
 * @param {string} solo     - chave do solo escolhido
 * @param {string} regiao   - nome da região escolhida
 * @returns {number}        - pontuação final (0–100)
 */
function calcularPontuacao(cultura, solo, regiao) {
  const dadosCultura = CULTURAS[cultura];
  const dadosSolo    = SOLOS[solo];
  const dadosRegiao  = REGIOES[regiao];

  // Pontuação base da cultura
  let pontuacao = dadosCultura.pontuacaoBase;

  // Modificador do solo
  pontuacao += dadosSolo.pontuacao;

  // Bônus da região
  pontuacao += dadosRegiao.bonus;

  // Bônus de compatibilidade de solo (+8 se o solo é ideal para essa cultura)
  if (dadosCultura.solos.includes(solo)) {
    pontuacao += 8;
  }

  // Bônus de compatibilidade de região (+7 se região é ideal)
  if (dadosCultura.climas.includes(regiao)) {
    pontuacao += 7;
  }

  // Garante que o valor fique entre 0 e 100
  return Math.min(100, Math.max(0, Math.round(pontuacao)));
}


/**
 * Retorna metadados da pontuação: classe CSS, badge e mensagem de feedback.
 *
 * @param {number} pontuacao - pontuação calculada
 * @returns {Object} - { classe, badge, mensagem, classeMsg }
 */
function metadatasPontuacao(pontuacao) {
  if (pontuacao >= 85) {
    return {
      classe:    'score--excellent',
      badge:     '🏆 Excelente',
      mensagem:  '🎉 Boa escolha! Essa combinação é altamente sustentável para a sua região.',
      classeMsg: 'result__message--positive'
    };
  } else if (pontuacao >= 70) {
    return {
      classe:    'score--good',
      badge:     '✅ Boa escolha',
      mensagem:  '👍 Ótima seleção! Com algumas adaptações, sua produção será muito eficiente.',
      classeMsg: 'result__message--positive'
    };
  } else if (pontuacao >= 55) {
    return {
      classe:    'score--average',
      badge:     '⚠️ Moderado',
      mensagem:  '🤔 Essa combinação é viável, mas exigirá cuidados adicionais para ser sustentável.',
      classeMsg: 'result__message--neutral'
    };
  } else {
    return {
      classe:    'score--low',
      badge:     '🔴 Cuidado',
      mensagem:  '⚠️ Cuidado! Essa combinação não é ideal. Considere ajustar a cultura ou investir em correção do solo.',
      classeMsg: 'result__message--negative'
    };
  }
}


/* ================================================================
   3. MOTOR DE RECOMENDAÇÃO
   ================================================================ */

/**
 * Verifica se a combinação escolhida tem incompatibilidades.
 * Retorna um array de alertas para exibir ao usuário.
 *
 * @param {string} cultura - chave da cultura
 * @param {string} solo    - chave do solo
 * @param {string} regiao  - nome da região
 * @returns {string[]}     - array de strings de alerta
 */
function gerarAlertas(cultura, solo, regiao) {
  const alertas = [];
  const dadosCultura = CULTURAS[cultura];
  const dadosSolo    = SOLOS[solo];

  // Alerta: solo não é ideal para essa cultura
  if (!dadosCultura.solos.includes(solo)) {
    alertas.push(
      `O solo ${dadosSolo.nome} não é o ideal para ${dadosCultura.nome}. ` +
      `Recomendamos investir em correção com composto orgânico antes do plantio.`
    );
  }

  // Alerta: clima/região não é ideal para essa cultura
  if (!dadosCultura.climas.includes(regiao)) {
    alertas.push(
      `A região ${regiao} apresenta desafios climáticos para o cultivo de ${dadosCultura.nome}. ` +
      `Avalie cultivares adaptadas ao clima local antes de investir.`
    );
  }

  // Alerta específico do solo (se existir)
  if (dadosSolo.alerta) {
    alertas.push(dadosSolo.alerta);
  }

  return alertas;
}


/**
 * Função principal: processa todas as entradas e retorna o objeto
 * completo de recomendação.
 *
 * @param {string} cultura - chave da cultura
 * @param {string} solo    - chave do solo
 * @param {string} regiao  - nome da região
 * @returns {Object}       - objeto com todos os dados para renderizar
 */
function gerarRecomendacao(cultura, solo, regiao) {
  const dadosCultura = CULTURAS[cultura];
  const dadosSolo    = SOLOS[solo];
  const dadosRegiao  = REGIOES[regiao];

  // Calcula pontuação e seus metadados
  const pontuacao    = calcularPontuacao(cultura, solo, regiao);
  const metadados    = metadatasPontuacao(pontuacao);

  // Gera alertas de incompatibilidade
  const alertas      = gerarAlertas(cultura, solo, regiao);

  // Monta e retorna o objeto completo de resultado
  return {
    cultura:    dadosCultura,
    solo:       dadosSolo,
    regiao:     dadosRegiao,
    pontuacao,
    metadados,
    alertas
  };
}


/* ================================================================
   4. GERAÇÃO DE HTML DOS RESULTADOS (DOM)
   ================================================================ */

/**
 * Gera o SVG do anel de pontuação dinamicamente.
 * Usamos um círculo SVG com stroke-dashoffset para animar o preenchimento.
 *
 * @param {number} pontuacao - valor de 0 a 100
 * @param {string} classe    - classe CSS de cor (score--excellent, etc.)
 * @returns {string}         - HTML do widget de pontuação
 */
function gerarScoreWidget(pontuacao, classe, badge) {
  // Circunferência do círculo: 2π × r (r=30)
  const circunferencia = 188.5;

  // dashoffset = circunferência × (1 - pontuação/100)
  // Quanto menor o offset, mais preenchido o círculo
  const offset = circunferencia * (1 - pontuacao / 100);

  return `
    <div class="score-widget ${classe}">
      <div class="score-widget__ring" aria-label="Pontuação sustentável: ${pontuacao} de 100">
        <svg class="score-widget__svg" viewBox="0 0 72 72" xmlns="http://www.w3.org/2000/svg">
          <circle class="score-widget__track" cx="36" cy="36" r="30" />
          <circle
            class="score-widget__fill"
            cx="36" cy="36" r="30"
            style="stroke-dashoffset: ${offset}"
          />
        </svg>
        <span class="score-widget__number" aria-hidden="true">${pontuacao}</span>
      </div>
      <span class="score-widget__label">Sustentabilidade</span>
      <span class="score-widget__badge">${badge}</span>
    </div>
  `;
}


/**
 * Gera os itens de uma lista HTML a partir de um array de strings.
 * Cada item terá um ícone e o texto passado.
 *
 * @param {string[]} itens - textos dos itens
 * @param {string}   icone - emoji do ícone
 * @returns {string}       - HTML dos itens
 */
function gerarListaHTML(itens, icone) {
  return itens.map(item => `
    <div class="result__list-item">
      <span class="result__list-icon" aria-hidden="true">${icone}</span>
      <span>${item}</span>
    </div>
  `).join('');
}


/**
 * Monta o HTML completo dos resultados e o injeta no DOM.
 * Esta é a função que "escreve" o resultado na tela.
 *
 * @param {Object} resultado - objeto retornado por gerarRecomendacao()
 */
function renderizarResultados(resultado) {
  const { cultura, solo, regiao, pontuacao, metadados, alertas } = resultado;

  // Monta a lista de culturas recomendadas para rotação
  const culturasRotacao = cultura.rotacao
    .map(c => CULTURAS[c] ? `${CULTURAS[c].icone} ${CULTURAS[c].nome}` : c)
    .join(' · ');

  // Monta as dicas específicas da cultura
  const dicasHTML = gerarListaHTML(cultura.dicas, '💧');

  // Monta as características do solo
  const caracteristicasSoloHTML = gerarListaHTML(solo.caracteristicas, '🔍');

  // Monta os alertas (se houver)
  const alertasHTML = alertas.length > 0
    ? gerarListaHTML(alertas, '⚠️')
    : '<div class="result__list-item"><span class="result__list-icon">✅</span><span>Nenhum alerta! Essa é uma ótima combinação para sua situação.</span></div>';

  // HTML do widget de pontuação
  const scoreHTML = gerarScoreWidget(pontuacao, metadados.classe, metadados.badge);

  // Monta o HTML completo do resultado
  const html = `
    <!-- Mensagem de feedback dinâmico -->
    <div class="result__message ${metadados.classeMsg}" role="status">
      <span>${metadados.mensagem}</span>
    </div>

    <!-- Cabeçalho com título e pontuação -->
    <div class="result__header">
      <div>
        <h3 class="result__title">
          ${cultura.icone} ${cultura.nome} · ${solo.icone} Solo ${solo.nome} · ${regiao.icone} ${regiao.nome}
        </h3>
        <p class="result__subtitle">
          Ciclo: ${cultura.cicloDias} dias · ${regiao.clima}
        </p>
      </div>
      ${scoreHTML}
    </div>

    <!-- Seções de conteúdo -->
    <div class="result__sections">

      <!-- Recomendação principal -->
      <div class="result__section result__section--recommend">
        <div class="result__section-header">
          <span aria-hidden="true">🌾</span>
          Técnica de Cultivo Recomendada
        </div>
        <div class="result__section-body">
          <p class="result__text">
            <strong>Técnica:</strong> ${cultura.tecnica}
          </p>
          <p class="result__text" style="margin-top: 0.5rem;">
            <strong>Irrigação:</strong> ${cultura.irrigacao}
          </p>
          <p class="result__text" style="margin-top: 0.5rem;">
            <strong>Rotação recomendada:</strong> ${culturasRotacao}
          </p>
        </div>
      </div>

      <!-- Dicas sustentáveis -->
      <div class="result__section result__section--tips">
        <div class="result__section-header">
          <span aria-hidden="true">💡</span>
          Dicas Sustentáveis
        </div>
        <div class="result__section-body">
          <div class="result__list">
            ${dicasHTML}
          </div>
        </div>
      </div>

      <!-- Solo e Região -->
      <div class="result__section result__section--why">
        <div class="result__section-header">
          <span aria-hidden="true">🔬</span>
          Análise do Solo · ${solo.nome}
        </div>
        <div class="result__section-body">
          <div class="result__list">
            ${caracteristicasSoloHTML}
          </div>
          <p class="result__text" style="margin-top: 1rem; padding-top: 1rem; border-top: 1px solid var(--clr-border);">
            <strong>Cuidados necessários:</strong> ${solo.cuidados}
          </p>
          <p class="result__text" style="margin-top: 0.75rem;">
            <strong>Dica regional:</strong> ${regiao.dica}
          </p>
        </div>
      </div>

      <!-- Alertas -->
      <div class="result__section result__section--alert">
        <div class="result__section-header">
          <span aria-hidden="true">⚠️</span>
          Alertas e Pontos de Atenção
        </div>
        <div class="result__section-body">
          <div class="result__list">
            ${alertasHTML}
          </div>
        </div>
      </div>

      <!-- Por que esta recomendação -->
      <div class="result__section result__section--why">
        <div class="result__section-header">
          <span aria-hidden="true">📖</span>
          Por que essa recomendação?
        </div>
        <div class="result__section-body">
          <p class="result__text">${cultura.descricao}</p>
        </div>
      </div>

    </div>
  `;

  // Injeta o HTML gerado no painel de resultados
  const conteudo = document.getElementById('resultsContent');
  if (conteudo) {
    conteudo.innerHTML = html;
  }
}


/* ================================================================
   5. CONTROLES DE UI
   ================================================================ */

/**
 * TEMA (Modo Escuro / Claro)
 * Lê o tema salvo no localStorage e aplica ao carregar a página.
 * Alterna o tema ao clicar no botão.
 */
function inicializarTema() {
  const html      = document.documentElement;
  const btnTema   = document.getElementById('themeToggle');
  const iconeTema = document.getElementById('themeIcon');

  // Lê o tema salvo ou usa o padrão (dark)
  const temaSalvo = localStorage.getItem('agroguide-theme') || 'dark';
  aplicarTema(temaSalvo);

  // Alterna tema ao clicar
  if (btnTema) {
    btnTema.addEventListener('click', function() {
      const temaAtual = html.getAttribute('data-theme');
      const novoTema  = temaAtual === 'dark' ? 'light' : 'dark';
      aplicarTema(novoTema);
    });
  }

  /**
   * Aplica o tema ao documento e salva no localStorage.
   * @param {string} tema - 'dark' ou 'light'
   */
  function aplicarTema(tema) {
    html.setAttribute('data-theme', tema);
    localStorage.setItem('agroguide-theme', tema);

    if (iconeTema) {
      // Atualiza o ícone do botão conforme o tema
      iconeTema.textContent = tema === 'dark' ? '🌙' : '☀️';
      btnTema.setAttribute(
        'aria-label',
        tema === 'dark' ? 'Mudar para tema claro' : 'Mudar para tema escuro'
      );
    }
  }
}


/**
 * HEADER COM SCROLL
 * Adiciona a classe "scrolled" ao header quando o usuário rola a página,
 * deixando-o opaco e com blur.
 */
function inicializarHeader() {
  const header = document.getElementById('header');
  if (!header) return;

  // Usa requestAnimationFrame para melhor performance no scroll
  let esperandoFrame = false;

  function verificarScroll() {
    if (window.scrollY > 20) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
    esperandoFrame = false;
  }

  window.addEventListener('scroll', function() {
    if (!esperandoFrame) {
      esperandoFrame = true;
      requestAnimationFrame(verificarScroll);
    }
  }, { passive: true });

  // Verifica posição inicial (caso a página carregue já rolada)
  verificarScroll();
}


/**
 * MENU MOBILE
 * Controla a abertura e fechamento do menu de navegação em dispositivos móveis.
 */
function inicializarMenuMobile() {
  const btnMenu  = document.getElementById('mobileMenuBtn');
  const navLinks = document.getElementById('navLinks');
  if (!btnMenu || !navLinks) return;

  // Alterna o estado do menu ao clicar no botão hambúrguer
  btnMenu.addEventListener('click', function() {
    const estaAberto = navLinks.classList.toggle('open');
    btnMenu.classList.toggle('open', estaAberto);
    btnMenu.setAttribute('aria-expanded', String(estaAberto));
    btnMenu.setAttribute('aria-label', estaAberto ? 'Fechar menu' : 'Abrir menu');
  });

  // Fecha o menu ao clicar em qualquer link de navegação
  navLinks.querySelectorAll('.nav__link').forEach(function(link) {
    link.addEventListener('click', function() {
      navLinks.classList.remove('open');
      btnMenu.classList.remove('open');
      btnMenu.setAttribute('aria-expanded', 'false');
      btnMenu.setAttribute('aria-label', 'Abrir menu');
    });
  });

  // Fecha o menu ao clicar fora dele
  document.addEventListener('click', function(evento) {
    const clicouFora = !btnMenu.contains(evento.target) &&
                       !navLinks.contains(evento.target);
    if (clicouFora && navLinks.classList.contains('open')) {
      navLinks.classList.remove('open');
      btnMenu.classList.remove('open');
      btnMenu.setAttribute('aria-expanded', 'false');
    }
  });
}


/**
 * FORMULÁRIO DO ASSISTENTE
 * Captura o submit, valida os campos, processa e exibe os resultados.
 */
function inicializarFormulario() {
  const form        = document.getElementById('assistantForm');
  const btnAnalisar = document.getElementById('analyzeBtn');
  const erroEl      = document.getElementById('formError');

  if (!form) return;

  form.addEventListener('submit', function(evento) {
    // Previne o comportamento padrão do formulário (recarregar a página)
    evento.preventDefault();

    // Pega os valores dos selects
    const regiao  = document.getElementById('selectRegion').value;
    const solo    = document.getElementById('selectSoil').value;
    const cultura = document.getElementById('selectCulture').value;

    // --- VALIDAÇÃO ---
    if (!regiao || !solo || !cultura) {
      mostrarErro('Por favor, selecione todos os campos antes de analisar.');
      return;
    }

    // Limpa erro anterior
    esconderErro();

    // Ativa estado de loading no botão
    ativarLoadingBotao(btnAnalisar, true);

    // Simula um pequeno delay de processamento (para dar feedback visual)
    // Em um sistema real, aqui viria uma requisição para uma API
    setTimeout(function() {
      // Processa e gera a recomendação
      const resultado = gerarRecomendacao(cultura, solo, regiao);

      // Renderiza os resultados no DOM
      renderizarResultados(resultado);

      // Exibe o painel de resultados com animação
      exibirResultados();

      // Desativa o loading
      ativarLoadingBotao(btnAnalisar, false);

      // Rolagem suave para os resultados (em mobile)
      if (window.innerWidth <= 900) {
        document.getElementById('resultsPanel').scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
      }
    }, 600); // 600ms de delay para dar feedback visual do loading
  });


  /**
   * Exibe uma mensagem de erro no formulário.
   * @param {string} mensagem - texto do erro
   */
  function mostrarErro(mensagem) {
    if (!erroEl) return;
    erroEl.textContent  = mensagem;
    erroEl.classList.add('visible');
  }

  /** Esconde a mensagem de erro */
  function esconderErro() {
    if (!erroEl) return;
    erroEl.textContent = '';
    erroEl.classList.remove('visible');
  }

  /**
   * Ativa ou desativa o estado de loading visual no botão.
   * @param {HTMLElement} botao   - elemento do botão
   * @param {boolean}     ativar  - true para ativar, false para desativar
   */
  function ativarLoadingBotao(botao, ativar) {
    if (!botao) return;
    if (ativar) {
      botao.classList.add('btn--loading');
      botao.disabled = true;
    } else {
      botao.classList.remove('btn--loading');
      botao.disabled = false;
    }
  }


  /**
   * Transição entre o placeholder e o conteúdo de resultados.
   * Esconde o placeholder e exibe o conteúdo gerado.
   */
  function exibirResultados() {
    const placeholder = document.getElementById('resultsPlaceholder');
    const conteudo    = document.getElementById('resultsContent');
    const painel      = document.getElementById('resultsPanel');

    if (placeholder) placeholder.classList.add('hidden');
    if (conteudo)    conteudo.classList.add('visible');
    if (painel)      painel.classList.add('has-results');

    // Anima o anel de pontuação após o HTML ser inserido
    // (precisa de um microtask para o DOM estar atualizado)
    requestAnimationFrame(function() {
      const fill = document.querySelector('.score-widget__fill');
      if (fill) {
        // Remove o inline style temporariamente para "religar" a animação CSS
        const offset = fill.style.strokeDashoffset;
        fill.style.strokeDashoffset = '188.5'; // Começa zerado

        requestAnimationFrame(function() {
          fill.style.strokeDashoffset = offset; // Anima para o valor correto
        });
      }
    });
  }
}


/* ================================================================
   6. ANIMAÇÕES DE ENTRADA POR SCROLL (Intersection Observer)
   Elementos ganham a classe "animate-in" quando entram na viewport.
   ================================================================ */

/**
 * Configura o observador de interseção para animar cards
 * quando eles entram na área visível da tela.
 */
function inicializarAnimacoesScroll() {
  // Verifica suporte ao Intersection Observer (todos os navegadores modernos)
  if (!('IntersectionObserver' in window)) return;

  // Seletores dos elementos que serão animados
  const seletores = [
    '.about__card',
    '.technique__card'
  ];

  // Opções do observador:
  // threshold: 0.1 = o elemento precisa estar 10% visível para ativar
  const opcoes = {
    threshold: 0.1,
    rootMargin: '0px 0px -40px 0px'
  };

  const observador = new IntersectionObserver(function(entradas) {
    entradas.forEach(function(entrada) {
      if (entrada.isIntersecting) {
        // Adiciona a classe de animação quando o elemento fica visível
        entrada.target.classList.add('animate-in');

        // Para de observar após a primeira vez (animação não repete)
        observador.unobserve(entrada.target);
      }
    });
  }, opcoes);

  // Observa todos os elementos dos seletores definidos
  seletores.forEach(function(seletor) {
    document.querySelectorAll(seletor).forEach(function(elemento) {
      observador.observe(elemento);
    });
  });
}


/* ================================================================
   7. NAVEGAÇÃO SUAVE (Links âncora)
   ================================================================ */

/**
 * Garante que todos os links âncora internos façam scroll suave,
 * considerando o offset do header fixo.
 */
function inicializarNavegacaoSuave() {
  document.querySelectorAll('a[href^="#"]').forEach(function(link) {
    link.addEventListener('click', function(evento) {
      const destino = document.querySelector(link.getAttribute('href'));
      if (!destino) return;

      evento.preventDefault();
      destino.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
}


/* ================================================================
   8. INICIALIZAÇÃO PRINCIPAL
   Chamada única ao carregar a página — inicializa todos os módulos.
   ================================================================ */

/**
 * Função principal de inicialização.
 * É chamada quando o DOM está completamente carregado.
 */
function inicializar() {
  inicializarTema();           // Tema escuro/claro
  inicializarHeader();         // Header transparente → opaco no scroll
  inicializarMenuMobile();     // Menu hambúrguer para mobile
  inicializarFormulario();     // Formulário e sistema de recomendação
  inicializarAnimacoesScroll(); // Animações ao rolar a página
  inicializarNavegacaoSuave(); // Links âncora com scroll suave

  // Log de boas-vindas no console (útil para desenvolvedores que inspecionam o site)
  console.log(
    '%c🌿 AgroGuide Inteligente',
    'color: #22c55e; font-size: 16px; font-weight: bold;'
  );
  console.log(
    '%cSistema de orientação agrícola sustentável | HTML · CSS · JS Puro',
    'color: #9dbfa9; font-size: 12px;'
  );
}

// Aguarda o DOM estar totalmente carregado antes de inicializar
// (equivale ao $(document).ready() do jQuery, mas em JS puro)
document.addEventListener('DOMContentLoaded', inicializar);