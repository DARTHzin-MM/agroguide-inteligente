# 🌿 AgroGuide Inteligente

Sistema interativo de orientação para cultivo sustentável desenvolvido com HTML, CSS e JavaScript.

---

## 📋 Sobre o Projeto

O **AgroGuide Inteligente** é um site criado para ajudar pessoas interessadas em agricultura sustentável. O usuário escolhe a região, o tipo de solo e a cultura desejada, e o sistema mostra recomendações personalizadas para melhorar o cultivo de forma mais sustentável e eficiente.

O projeto foi desenvolvido para o Concurso Agrinho com foco em:
- interatividade
- organização do código
- responsividade
- experiência do usuário

Tudo foi feito utilizando apenas HTML, CSS e JavaScript puro.

---

## 🎯 Objetivo

- Incentivar práticas sustentáveis no campo
- Mostrar como a tecnologia pode ajudar na agricultura
- Criar uma experiência interativa e educativa
- Desenvolver um projeto front-end completo e organizado

---

## 🛠️ Tecnologias Utilizadas

| Tecnologia | Função |
|---|---|
| HTML5 | Estrutura do site |
| CSS3 | Estilização, layout e responsividade |
| JavaScript | Interações e lógica do sistema |

Sem frameworks ou bibliotecas JavaScript externas.

---

## 📁 Estrutura do Projeto

```bash
agroguide-inteligente/
│
├── index.html
├── README.md
│
├── css/
│   └── style.css
│
├── js/
│   └── script.js
│
├── assets/
│   ├── img/
│   └── icons/
```

---

## 🚀 Como Usar

### Abrir localmente

1. Baixe ou clone o repositório
2. Abra o arquivo `index.html` no navegador

O projeto funciona sem precisar instalar nada.

---

## 🧩 Funcionalidades

- Sistema de recomendações personalizadas
- Formulário interativo
- Pontuação de sustentabilidade
- Dicas de cultivo sustentável
- Alertas de compatibilidade
- Modo escuro e modo claro
- Layout responsivo
- Navegação adaptada para celular
- Efeitos visuais e animações suaves

---

## 🧠 Como Funciona

O sistema utiliza JavaScript para analisar:
- a região escolhida
- o tipo de solo
- a cultura selecionada

Com base nessas informações, o site mostra:
- técnicas recomendadas
- dicas sustentáveis
- possíveis cuidados
- uma pontuação de sustentabilidade

As informações ficam organizadas em objetos JavaScript para facilitar futuras melhorias e manter o código organizado.

---

## ✏️ Personalização

### Adicionar uma nova cultura

No arquivo `script.js`, adicione uma nova cultura dentro do objeto principal:

```javascript
morango: {
    nome: "Morango",
    soloIdeal: "humoso",
    regioes: ["Sul", "Sudeste"],
    tecnica: "Plantio em canteiros elevados",
    irrigacao: "Gotejamento",
    sustentabilidade: 85
}
```

Depois adicione a opção no HTML:

```html
<option value="morango">Morango</option>
```

---

### Alterar as cores do site

No arquivo `style.css`, altere as variáveis principais:

```css
:root {
    --verde-principal: #2e7d32;
    --verde-secundario: #4caf50;
    --cor-fundo: #0f1720;
}
```

---

## 🌱 Ideias para Melhorias Futuras

- Calendário de plantio
- Mais culturas agrícolas
- Sistema de clima em tempo real
- Exportar recomendações em PDF
- Área educativa com dicas sobre sustentabilidade
- Sistema de favoritos para salvar recomendações

---

## 📄 Licença

Projeto desenvolvido para fins educativos e para participação no Concurso Agrinho.

---

Feito com dedicação, criatividade e muito aprendizado. 💚

**AgroGuide Inteligente • 2026**