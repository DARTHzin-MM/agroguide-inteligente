/**
 * AgroGuide Inteligente — script.js
 *
 * Aqui fica toda a lógica do site:
 * - dados das culturas, solos e regiões
 * - cálculo da pontuação de sustentabilidade
 * - geração do resultado no HTML
 * - controles de tema, menu e scroll
 * - animações dos cards ao rolar a página
 *
 * Fontes que usei pra montar os dados:
 * - Embrapa (embrapa.br)
 * - Canal do Produtor (canaldoprodutor.com.br)
 * - SENAR (senar.org.br)
 * - ASA Brasil (asabrasil.org.br)
 */

'use strict';


/* ================================
   BANCO DE DADOS DAS CULTURAS
   
   Cada cultura tem:
   - climas: regiões onde cresce bem
   - solos: tipos de solo ideais
   - tecnica e irrigacao: o que recomendar
   - dicas: 3 dicas sustentáveis
   - pontuacaoBase: nota inicial de 0 a 100
   
   Pra adicionar uma nova cultura,
   é só copiar um bloco e mudar os dados.
================================ */

const CULTURAS = {

  milho: {
    nome: 'Milho',
    icone: '🌽',
    climas: ['Sul', 'Sudeste', 'Centro-Oeste', 'Nordeste'],
    solos: ['humoso', 'misto', 'argiloso'],
    tecnica: 'Plantio direto com cobertura morta de palhada',
    irrigacao: 'Aspersão na fase de crescimento · Gotejamento na fase de formação dos grãos',
    cicloDias: '120 a 150',
    dicas: [
      'Depois do milho, plante soja ou feijão. O milho consome muito nitrogênio do solo, e essas leguminosas devolvem esse nutriente naturalmente no próximo ciclo.',
      'Não queime a palhada depois da colheita. Deixa ela no chão como cobertura — retém umidade e protege contra erosão nas chuvas.',
      'Plantar braquiária nas entrelinhas do milho protege o solo, adiciona matéria orgânica e ainda dificulta o crescimento de plantas invasoras.'
    ],
    rotacao: ['soja', 'feijao'],
    pontuacaoBase: 72,
    descricao: 'O milho precisa de bastante água e nutrientes, mas com plantio direto e rotação correta ele pode ser cultivado de forma bem sustentável, especialmente no Centro-Sul do Brasil.'
  },

  soja: {
    nome: 'Soja',
    icone: '🫘',
    climas: ['Sul', 'Sudeste', 'Centro-Oeste'],
    solos: ['humoso', 'misto', 'argiloso'],
    tecnica: 'Plantio direto com inoculação bacteriana nas sementes',
    irrigacao: 'Aspersão ou pivô central · Evitar excesso de água na fase de formação das vagens',
    cicloDias: '100 a 135',
    dicas: [
      'Antes de plantar, trate as sementes com inoculante (bactérias do tipo Bradyrhizobium). Elas fixam nitrogênio do ar direto na raiz e podem eliminar até 100% da necessidade de adubo nitrogenado.',
      'Depois da soja, plante milho ou sorgo. O solo fica mais rico em nitrogênio e a próxima cultura vai aproveitar isso.',
      'Prefira cultivares com resistência ao percevejo-marrom — você reduz o uso de inseticida e protege as abelhas e outros insetos da área.'
    ],
    rotacao: ['milho', 'arroz'],
    pontuacaoBase: 80,
    descricao: 'A soja tem uma vantagem enorme: ela consegue fixar o próprio nitrogênio pela simbiose com bactérias. Quando usada com inoculante biológico, é uma das culturas com menor necessidade de fertilizante sintético.'
  },

  alface: {
    nome: 'Alface',
    icone: '🥬',
    climas: ['Sul', 'Sudeste'],
    solos: ['humoso', 'misto'],
    tecnica: 'Canteiros elevados com palha na superfície e composto incorporado',
    irrigacao: 'Gotejamento ou micro-aspersão — nunca molhar a folha direto',
    cicloDias: '40 a 65',
    dicas: [
      'Alface sofre com calor acima de 28°C. Em regiões mais quentes, use sombrite e prefira cultivares tipo Crespa ou Americana, que resistem melhor ao calor.',
      'Composto maduro e húmus de minhoca fazem muita diferença. A alface responde rápido à matéria orgânica de boa qualidade — você vê o resultado na velocidade de crescimento.',
      'Plantar cenoura ou cebolinha junto com a alface aproveita melhor o espaço e confunde alguns insetos-praga. É uma prática simples de agroecologia que funciona bem em qualquer horta.'
    ],
    rotacao: ['feijao', 'milho'],
    pontuacaoBase: 88,
    descricao: 'A alface tem ciclo curto e é perfeita pra pequenas propriedades e hortas urbanas. Com manejo simples e baixo custo, dá retorno rápido e frequente.'
  },

  tomate: {
    nome: 'Tomate',
    icone: '🍅',
    climas: ['Sul', 'Sudeste', 'Centro-Oeste'],
    solos: ['humoso', 'misto'],
    tecnica: 'Cultivo com estacas de apoio, poda das brotações laterais e desbaste',
    irrigacao: 'Gotejamento direto no solo, na raiz — nunca molhar as folhas',
    cicloDias: '90 a 130',
    dicas: [
      'A mancha preta na base do fruto é falta de cálcio. Corrija com calcário e boro antes de plantar — é mais barato prevenir do que perder metade da produção depois.',
      'Nunca molhe as folhas do tomate. A água nas folhas abre caminho pra fungos e bactérias. O gotejamento no solo é o jeito certo de irrigar.',
      'Plantar manjericão ou calêndula perto do tomateiro afasta moscas-brancas e pulgões de forma natural. E o manjericão ainda vai pra cozinha depois!'
    ],
    rotacao: ['milho', 'feijao'],
    pontuacaoBase: 68,
    descricao: 'O tomate exige cuidado técnico, mas o retorno é alto. Com irrigação controlada e controle integrado de pragas, dá pra produzir com muito menos impacto ambiental.'
  },

  mandioca: {
    nome: 'Mandioca',
    icone: '🌿',
    climas: ['Norte', 'Nordeste', 'Centro-Oeste'],
    solos: ['arenoso', 'misto'],
    tecnica: 'Plantio em fileiras com cobertura morta — adapta bem a solos pobres',
    irrigacao: 'Muito resistente à seca · Captação de chuva já é suficiente na maior parte do tempo',
    cicloDias: '270 a 540',
    dicas: [
      'A mandioca aguenta solo pobre, mas responde bem a composto e esterco curtido. Com matéria orgânica, a raiz engrossa mais rápido e a produção pode dobrar.',
      'Não queime as ramas depois da colheita — são ótimas pra cobertura morta ou pra compostagem. É biomassa gratuita que você estaria jogando fora.',
      'Em terreno inclinado, plante em curvas de nível. As raízes da mandioca não seguram bem o solo sozinhas — em chuva forte, a erosão pode ser séria.'
    ],
    rotacao: ['feijao', 'milho'],
    pontuacaoBase: 85,
    descricao: 'A mandioca é a cultura mais resistente à seca do Brasil. Baixo custo, alto valor nutricional e adaptada às regiões mais difíceis — é a base alimentar de milhões de famílias.'
  },

  feijao: {
    nome: 'Feijão',
    icone: '🫛',
    climas: ['Sul', 'Sudeste', 'Nordeste', 'Centro-Oeste'],
    solos: ['humoso', 'misto', 'arenoso'],
    tecnica: 'Plantio em sulcos com inoculante nas sementes — solo bem drenado é essencial',
    irrigacao: 'Aspersão moderada · Encharcamento causa podridão na raiz',
    cicloDias: '60 a 90',
    dicas: [
      'Inoculante de bactérias (Rhizobium) nas sementes aumenta a produção e elimina a necessidade de adubo nitrogenado. Custa pouco e faz diferença real.',
      'O feijão deixa o solo mais rico em nitrogênio pra quem plantar depois. Use ele antes de culturas exigentes como milho ou alface.',
      'Se o solo já encharcou antes ou for muito pesado, plante em camalhões (leiras elevadas). A podridão da raiz é a principal causa de perda no feijão.'
    ],
    rotacao: ['milho', 'alface'],
    pontuacaoBase: 82,
    descricao: 'O feijão é essencial na alimentação brasileira e ótimo pra rotação de culturas. Ciclo médio, fixa nitrogênio no solo e melhora a estrutura da terra pra quem vem depois.'
  },

  arroz: {
    nome: 'Arroz',
    icone: '🌾',
    climas: ['Norte', 'Nordeste', 'Centro-Oeste', 'Sul'],
    solos: ['argiloso', 'humoso'],
    tecnica: 'Sistema de Intensificação do Arroz (SRI) — menos sementes, mais espaço, menos água',
    irrigacao: 'Irrigação alternada (molha e deixa secar) — economiza até 30% de água',
    cicloDias: '100 a 150',
    dicas: [
      'O sistema SRI planta menos sementes com mais espaço entre elas e usa irrigação alternada. O resultado é até 20% a mais de produção usando bem menos água.',
      'Deixar o solo secar entre uma irrigação e outra reduz a emissão de metano pelo solo alagado — e metano é um gás de efeito estufa bem mais forte que o CO2.',
      'Incorpore a palha ao solo depois da colheita. É fonte gratuita de matéria orgânica e silício, que o arroz precisa pra resistir a fungos e doenças.'
    ],
    rotacao: ['soja', 'milho'],
    pontuacaoBase: 70,
    descricao: 'O arroz alimenta mais da metade da população mundial. O sistema SRI é uma revolução silenciosa: menos água, menos semente e mais produção ao mesmo tempo.'
  }
};


/* ================================
   DADOS DOS TIPOS DE SOLO
   Fonte: Embrapa Solos (embrapa.br)
================================ */
const SOLOS = {

  arenoso: {
    nome: 'Arenoso',
    icone: '🏜️',
    caracteristicas: [
      'Drena muito rápido — a água passa e vai embora fácil',
      'Perde nutrientes junto com a água',
      'Aquece rápido, fácil de trabalhar'
    ],
    cuidados: 'Adicione composto e esterco curtido regularmente pra segurar mais água e nutrientes. Regue com mais frequência em menos quantidade — uma rega longa desperdiça mais do que várias curtas.',
    mod: -5,
    alerta: 'Solo arenoso perde nutrientes e água com facilidade. Sem matéria orgânica, qualquer cultura vai ter rendimento baixo.'
  },

  argiloso: {
    nome: 'Argiloso',
    icone: '🧱',
    caracteristicas: [
      'Segura bem água e nutrientes',
      'Compacta quando úmido — dificulta raízes',
      'Drena devagar, risco de encharcar'
    ],
    cuidados: 'Não passe máquinas pesadas quando o solo estiver molhado — compacta e leva anos pra recuperar. Misture areia grossa e composto pra melhorar a drenagem.',
    mod: 5,
    alerta: 'Solo argiloso pode encharcar em chuvas fortes. Se o terreno for plano, pense em drenagem antes de plantar.'
  },

  humoso: {
    nome: 'Humoso',
    icone: '🌱',
    caracteristicas: [
      'Rico em matéria orgânica e micróbios',
      'Segura bem umidade e nutrientes',
      'Estrutura leve, raízes crescem bem'
    ],
    cuidados: 'Mantenha sempre com adubação orgânica. Nunca deixe o solo descoberto ao sol — o calor destrói o húmus. Cubra sempre com palha ou plante cobertura.',
    mod: 10,
    alerta: null
  },

  misto: {
    nome: 'Misto (Franco)',
    icone: '🟤',
    caracteristicas: [
      'Equilíbrio de areia, argila e silte',
      'Drena bem sem perder toda a umidade',
      'Funciona pra quase todas as culturas'
    ],
    cuidados: 'Solo franco é o ideal. Mantenha com compostagem regular e rotação de culturas pra preservar a fertilidade no longo prazo.',
    mod: 8,
    alerta: null
  },

  calcario: {
    nome: 'Calcário',
    icone: '⛰️',
    caracteristicas: [
      'pH alto (alcalino) — bloqueia alguns nutrientes',
      'Ferro, manganês e zinco ficam indisponíveis pro solo alcalino',
      'Boa estrutura física, mas precisa de correção de pH'
    ],
    cuidados: 'Faça análise de pH primeiro. Solo calcário geralmente precisa de enxofre pra acidificar. Use adubos ácidos e muita matéria orgânica.',
    mod: -3,
    alerta: 'pH alcalino bloqueia ferro, manganês e zinco — as plantas ficam amareladas mesmo com adubo. Corrija o pH antes de plantar.'
  }
};


/* ================================
   DADOS DAS REGIÕES
   Fonte: IBGE, Embrapa regional
================================ */
const REGIOES = {
  'Sul': {
    nome: 'Sul',
    clima: 'Subtropical — 4 estações, invernos frios, boa chuva durante o ano',
    icone: '🌲',
    bonus: 8,
    dica: 'O frio do inverno elimina naturalmente muitos insetos e reduz pragas. Aproveite pra descansar o solo com plantas de cobertura de inverno, como aveia-preta.'
  },
  'Sudeste': {
    nome: 'Sudeste',
    clima: 'Tropical de altitude — seca e chuva bem definidas',
    icone: '🏙️',
    bonus: 5,
    dica: 'As estações seca e chuvosa são previsíveis. Planeje o plantio pro início das chuvas e a colheita antes da próxima seca.'
  },
  'Norte': {
    nome: 'Norte',
    clima: 'Equatorial — calor e umidade o ano todo, muita chuva',
    icone: '🌳',
    bonus: 3,
    dica: 'Umidade alta favorece fungos. Use espaçamentos maiores entre as plantas pra o ar circular melhor e considere consórcio com árvores nativas.'
  },
  'Nordeste': {
    nome: 'Nordeste',
    clima: 'Semiárido a tropical — seca intensa no interior',
    icone: '☀️',
    bonus: 0,
    dica: 'Invista em cisternas de captação de chuva e use cobertura morta no solo pra reter umidade. Técnicas de agroecologia têm transformado o semiárido em região produtiva.'
  },
  'Centro-Oeste': {
    nome: 'Centro-Oeste',
    clima: 'Tropical — seca longa (5 a 6 meses), chuvas no verão',
    icone: '🌵',
    bonus: 6,
    dica: 'O solo do Cerrado é ácido por natureza. Faça análise e corrija o pH com calcário antes de plantar. Preserve as matas ao redor dos córregos — elas garantem a água do solo.'
  }
};


/* ================================
   CÁLCULO DA PONTUAÇÃO
   
   A nota vai de 0 a 100 e leva em conta:
   - pontuação base da cultura
   - modificador do tipo de solo
   - bônus da região
   - bônus extra se o solo for ideal pra essa cultura
   - bônus extra se a região for ideal pra essa cultura
================================ */
function calcularPontuacao(culturaNome, soloNome, regiaoNome) {
  var c = CULTURAS[culturaNome];
  var s = SOLOS[soloNome];
  var r = REGIOES[regiaoNome];

  var pontos = c.pontuacaoBase + s.mod + r.bonus;

  if (c.solos.includes(soloNome)) {
    pontos += 8;
  }

  if (c.climas.includes(regiaoNome)) {
    pontos += 7;
  }

  return Math.min(100, Math.max(0, Math.round(pontos)));
}


function classificarPontuacao(pts) {
  if (pts >= 85) return { classe: 'pontuacao--excelente', badge: '🏆 Excelente',   msgClasse: 'resultado__msg--positiva',  texto: '🎉 Ótima escolha! Essa combinação é muito favorável pra produção sustentável.' };
  if (pts >= 70) return { classe: 'pontuacao--boa',       badge: '✅ Boa escolha',  msgClasse: 'resultado__msg--positiva',  texto: '👍 Boa seleção! Com as técnicas certas, sua produção vai ser eficiente e sustentável.' };
  if (pts >= 55) return { classe: 'pontuacao--media',     badge: '⚠️ Moderado',     msgClasse: 'resultado__msg--neutra',    texto: '🤔 Combinação viável, mas vai exigir cuidados adicionais.' };
  return            { classe: 'pontuacao--baixa',     badge: '🔴 Difícil',      msgClasse: 'resultado__msg--negativa', texto: '⚠️ Essa combinação não é ideal. Considere ajustar a cultura ou melhorar o solo.' };
}


/* gera lista de alertas pra incompatibilidades */
function gerarAlertas(culturaNome, soloNome, regiaoNome) {
  var alertas = [];
  var c = CULTURAS[culturaNome];
  var s = SOLOS[soloNome];

  if (!c.solos.includes(soloNome)) {
    alertas.push(
      'O solo ' + s.nome + ' não é o ideal pra ' + c.nome + '. '
      + 'Vale a pena melhorar o solo com composto orgânico antes de plantar.'
    );
  }

  if (!c.climas.includes(regiaoNome)) {
    alertas.push(
      'A região ' + regiaoNome + ' traz desafios climáticos pra ' + c.nome + '. '
      + 'Pesquise cultivares adaptadas ao seu clima antes de investir.'
    );
  }

  if (s.alerta) {
    alertas.push(s.alerta);
  }

  return alertas;
}


/* ================================
   GERAÇÃO DO RESULTADO NO HTML
================================ */

function gerarAnelPontuacao(pts, classe, badge) {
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

function mostrarResultado(culturaNome, soloNome, regiaoNome, nomeProdutor) {
  var c       = CULTURAS[culturaNome];
  var s       = SOLOS[soloNome];
  var r       = REGIOES[regiaoNome];
  var pts     = calcularPontuacao(culturaNome, soloNome, regiaoNome);
  var classi  = classificarPontuacao(pts);
  var alertas = gerarAlertas(culturaNome, soloNome, regiaoNome);

  var rotacaoNomes = c.rotacao
    .map(function(nome) { return CULTURAS[nome] ? CULTURAS[nome].icone + ' ' + CULTURAS[nome].nome : nome; })
    .join(' · ');

  var saudacao = nomeProdutor.trim()
    ? '<p class="resultado__saudacao">Olá, ' + nomeProdutor.trim() + '! Aqui estão suas recomendações.</p>'
    : '';

  var alertasHtml = alertas.length > 0
    ? listaHtml(alertas, '⚠️')
    : '<div class="resultado__item"><span class="resultado__item-icone">✅</span><span>Sem alertas! Ótima combinação.</span></div>';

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

  var conteudo = document.getElementById('conteudoResultado');
  if (conteudo) {
    conteudo.innerHTML = html;
  }

  var placeholder = document.getElementById('placeholder');
  var painel      = document.getElementById('painelResultados');

  if (placeholder) placeholder.classList.add('escondido');
  if (conteudo)    conteudo.classList.add('visivel');
  if (painel)      painel.classList.add('tem-resultado');

  requestAnimationFrame(function() {
    var fill = conteudo.querySelector('.pontuacao-widget__fill');
    if (!fill) return;

    var offsetFinal = fill.style.strokeDashoffset;
    fill.style.strokeDashoffset = '188.5';

    requestAnimationFrame(function() {
      fill.style.strokeDashoffset = offsetFinal;
    });
  });
}


/* ================================
   FORMULÁRIO — validação
================================ */
function inicializarFormulario() {
  var form        = document.getElementById('formAssistente');
  var btnAnalisar = document.getElementById('btnAnalisar');

  if (!form) return;

  form.addEventListener('submit', function(e) {
    e.preventDefault();

    var regiao  = document.getElementById('selectRegiao').value;
    var solo    = document.getElementById('selectSolo').value;
    var cultura = document.getElementById('selectCultura').value;
    var nome    = document.getElementById('inputNome').value;

    limparErros();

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
      var erroGeral = document.getElementById('erroGeral');
      if (erroGeral) {
        erroGeral.textContent = 'Preencha todos os campos obrigatórios para continuar.';
        erroGeral.classList.add('visivel');
      }
      return;
    }

    btnAnalisar.classList.add('btn--carregando');
    btnAnalisar.disabled = true;

    setTimeout(function() {
      mostrarResultado(cultura, solo, regiao, nome);

      btnAnalisar.classList.remove('btn--carregando');
      btnAnalisar.disabled = false;

      if (window.innerWidth <= 900) {
        var conteudoResultado = document.getElementById('conteudoResultado');
        if (conteudoResultado) {
          conteudoResultado.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    }, 600);
  });
}

function inicializarScrollModal() {
  window.addEventListener('hashchange', function() {
    var hashAtual = window.location.hash;
    var modalAberto = hashAtual && document.querySelector(hashAtual + '.detalhe-painel');
    document.body.style.overflow = modalAberto ? 'hidden' : '';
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
  document.querySelectorAll('.form__erro').forEach(function(el) {
    el.textContent = '';
    el.classList.remove('visivel');
  });

  var erroGeral = document.getElementById('erroGeral');
  if (erroGeral) {
    erroGeral.textContent = '';
    erroGeral.classList.remove('visivel');
  }
}


/* ================================
   TEMA ESCURO / CLARO
   Salva a preferência no navegador
================================ */
function inicializarTema() {
  var html  = document.documentElement;
  var btn   = document.getElementById('btnTema');
  var icone = document.getElementById('icone-tema');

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


/* ================================
   HEADER — fica com fundo ao rolar
================================ */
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

  if (window.scrollY > 20) {
    header.classList.add('header--rolado');
  }
}


/* ================================
   MENU MOBILE
================================ */
function inicializarMenuMobile() {
  var btn   = document.getElementById('btnMobile');
  var links = document.getElementById('navLinks');

  if (!btn || !links) return;

  btn.addEventListener('click', function() {
    var aberto = links.classList.toggle('aberto');
    btn.classList.toggle('aberto', aberto);
    btn.setAttribute('aria-expanded', String(aberto));
    btn.setAttribute('aria-label', aberto ? 'Fechar menu' : 'Abrir menu de navegação');
  });

  links.querySelectorAll('.nav__link').forEach(function(link) {
    link.addEventListener('click', function() {
      fecharMenu();
    });
  });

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


/* ================================
   MODAIS DE TÉCNICAS — fechar com ESC
   O CSS já abre/fecha via :target,
   mas o ESC é importante pra acessibilidade
================================ */
function inicializarPaineisTarget() {
  document.addEventListener('keydown', function(e) {
    if (e.key !== 'Escape') return;
    document.querySelectorAll('.detalhe-painel').forEach(function(painel) {
      if (painel.id && window.location.hash === '#' + painel.id) {
        var fechar = painel.querySelector('.detalhe-painel__fechar');
        if (fechar) fechar.click();
      }
    });
  });

  document.querySelectorAll('.detalhe-painel').forEach(function(painel) {
    painel.addEventListener('click', function(e) {
      if (e.target === painel) {
        var fechar = painel.querySelector('.detalhe-painel__fechar');
        if (fechar) fechar.click();
      }
    });
  });
}


/* ================================
   ANIMAÇÕES DOS CARDS
   Uso IntersectionObserver pra detectar
   quando o card entra na tela e só então
   adicionar a animação — é mais eficiente
   do que ficar verificando no scroll
================================ */
function inicializarAnimacoes() {
  if (!('IntersectionObserver' in window)) return;

  var observer = new IntersectionObserver(function(entries) {
    entries.forEach(function(entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('animar-entrada');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.sobre__card, .tecnica__card').forEach(function(el) {
    observer.observe(el);
  });
}


/* ================================
   NAVEGAÇÃO SUAVE
================================ */
function inicializarNavegacao() {
  document.querySelectorAll('a[href^="#"]').forEach(function(link) {
    link.addEventListener('click', function(e) {
      var href = link.getAttribute('href');

      if (href.startsWith('#detalhe-')) return;
      if (link.classList.contains('detalhe-painel__fechar')) return;

      var destino = document.querySelector(href);
      if (destino) {
        e.preventDefault();
        destino.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
}


/* ================================
   INICIALIZAÇÃO
   Roda tudo quando o HTML terminar
   de carregar
================================ */
document.addEventListener('DOMContentLoaded', function() {
  inicializarTema();
  inicializarHeader();
  inicializarMenuMobile();
  inicializarFormulario();
  inicializarScrollModal();
  var hashInicial = window.location.hash;
  if (hashInicial && document.querySelector(hashInicial + '.detalhe-painel')) {
    document.body.style.overflow = 'hidden';
  }
  inicializarPaineisTarget();
  inicializarAnimacoes();
  inicializarNavegacao();

  console.log('%c🌿 AgroGuide Inteligente', 'color: #7bc67e; font-size: 15px; font-weight: bold;');
  console.log('%cProjeto Agrinho 2026', 'color: #9abf9c; font-size: 12px;');
});