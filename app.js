(() => {
  "use strict";

  const STORE_KEY = "tha-academic-record-v1";
  const navigation = [
    ["Início", "⌂"], ["Campus", "⌘"], ["Estudar", "▤"], ["IA", "✧"], ["Perfil", "◉"]
  ];
  const freshState = () => ({
    version: 1,
    profile: { academicName: "Senhorita" },
    progress: {},
    attempts: [],
    books: [],
    projects: [],
    ideas: [],
    reminders: [],
    languageKnown: [],
    attachments: []
  });
  const loadState = () => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORE_KEY) || "null");
      if (!saved || saved.version !== 1) return freshState();
      const base = freshState();
      return { ...base, ...saved, profile: { ...base.profile, ...(saved.profile || {}) } };
    } catch (error) {
      console.warn("Não foi possível ler o registro acadêmico local.", error);
      return freshState();
    }
  };
  let state = loadState();
  let page = { name: "Início" };
  let historyStack = [];
  let quizIndex = 0;
  let quizCorrect = 0;
  let quizSelected = -1;
  let quizAnswered = false;
  let toastTimer;
  const app = document.getElementById("app");

  function persist() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(state));
      return true;
    } catch (error) {
      showToast("Não foi possível salvar. O armazenamento deste dispositivo pode estar cheio.");
      console.error("Falha ao salvar os dados locais.", error);
      return false;
    }
  }
  function esc(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[char]);
  }
  function showToast(message) {
    const region = document.getElementById("toast-region");
    region.innerHTML = `<div class="toast" role="status">${esc(message)}</div>`;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { region.innerHTML = ""; }, 3200);
  }
  function setPage(next, keepHistory = true) {
    if (keepHistory) historyStack.push(page);
    page = next;
    quizIndex = 0;
    quizCorrect = 0;
    quizSelected = -1;
    quizAnswered = false;
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function goBack() {
    page = historyStack.pop() || { name: "Campus" };
    render();
  }
  function facultyById(id) { return ACADEMY_DATA.faculties.find(item => item.id === id); }
  function facultyForSubject(subject) { return ACADEMY_DATA.faculties.find(item => item.subjects.includes(subject)); }
  function progressFor(subject) {
    if (!state.progress[subject]) state.progress[subject] = { known: false, understood: false, retained: false, applied: false, lessonDone: false };
    return state.progress[subject];
  }
  function teacherFor(subject) {
    const name = subject.toLocaleLowerCase("pt-BR");
    const exact = ACADEMY_DATA.teachers.find(item => item.subject.toLocaleLowerCase("pt-BR") === name);
    if (exact) return exact;
    const faculty = facultyForSubject(subject);
    const specialty = ACADEMY_DATA.teachers.find(item => {
      const area = item.subject.toLocaleLowerCase("pt-BR");
      return name.includes(area) || area.includes(name);
    });
    if (specialty) return specialty;
    const facultyTeacher = {
      "fac-01":"doc-11", "fac-02":"doc-6", "fac-03":"doc-9", "fac-04":"doc-1",
      "fac-05":"doc-3", "fac-06":"doc-4", "fac-07":"doc-7", "fac-08":"doc-3",
      "fac-09":"doc-14", "fac-10":"doc-15", "fac-11":"doc-8", "fac-12":"doc-16",
      "fac-13":"doc-17", "fac-14":"doc-18", "fac-15":"doc-19", "fac-16":"doc-19"
    };
    return faculty ? ACADEMY_DATA.teachers.find(item=>item.id===facultyTeacher[faculty.id]) : undefined;
  }
  function statusLabel(attempt) {
    if (attempt.score >= 9) return "Excelente desempenho";
    if (attempt.score >= 7) return "Aprovada";
    if (attempt.score >= 5) return "Recuperação";
    return "Reprovada";
  }
  function greeting() {
    const hour = new Date().getHours();
    return hour < 12 ? "Bom dia" : hour < 18 ? "Boa tarde" : "Boa noite";
  }
  function navMarkup(className) {
    return navigation.map(([name, icon]) => `<button class="nav-item ${page.name === name ? "active" : ""}" data-nav="${esc(name)}" ${page.name === name ? 'aria-current="page"' : ""}><span class="nav-icon" aria-hidden="true">${icon}</span><span>${name}</span></button>`).join("");
  }
  function syncNav() {
    document.getElementById("desktop-nav").innerHTML = `<div class="nav-list">${navMarkup("desktop")}</div>`;
    document.getElementById("mobile-nav").innerHTML = navMarkup("mobile");
  }
  function back() {
    return `<button class="back-button" data-action="back"><span aria-hidden="true">←</span> Voltar</button>`;
  }
  function pageTitle(eyebrow, title, description = "") {
    return `<div class="eyebrow">${esc(eyebrow)}</div><h1>${esc(title)}</h1>${description ? `<p class="muted">${esc(description)}</p>` : ""}`;
  }
  function subjectStatus(subject) {
    const item = progressFor(subject);
    const labels = [["known","Conhecido"],["understood","Compreendido"],["retained","Retido"],["applied","Aplicado"]];
    return `<div class="card"><h3>Domínio do conhecimento</h3><p class="muted small">Quatro indicadores independentes: uma nota não representa domínio permanente.</p><div class="toolbar">${labels.map(([key,label]) => `<button class="button button-small ${item[key] ? "" : "button-outline"}" data-action="mastery" data-subject="${esc(subject)}" data-key="${key}" aria-pressed="${item[key]}">${item[key] ? "✓ " : ""}${label}</button>`).join("")}</div></div>`;
  }
  function homeView() {
    const enrolled = Object.values(state.progress).filter(item => item.lessonDone).length;
    const last = state.lastSubject || "";
    const lastFaculty = facultyForSubject(last);
    const attempts = state.attempts.length;
    return `
      <section class="hero">
        <div class="eyebrow">Uma universidade feita para você</div>
        <h1>${greeting()}, estudante.</h1>
        <p class="hero-quote">O conhecimento que você constrói hoje transforma seu amanhã.</p>
        <div class="hero-actions"><button class="button button-light" data-nav="Campus">Explorar o campus <span aria-hidden="true">→</span></button><button class="button button-outline" data-page="biblioteca">Abrir biblioteca</button></div>
      </section>
      <div class="section-head"><div><div class="eyebrow">Seu percurso</div><h2>Um começo consciente</h2></div></div>
      <section class="grid grid-3">
        <div class="card stat-card"><span class="stat-icon">✦</span><div><span class="stat-value">${enrolled}</span><span class="stat-label">aulas concluídas</span></div></div>
        <div class="card stat-card"><span class="stat-icon">◇</span><div><span class="stat-value">${attempts}</span><span class="stat-label">avaliações realizadas</span></div></div>
        <div class="card stat-card"><span class="stat-icon">⌑</span><div><span class="stat-value">${state.projects.length}</span><span class="stat-label">projetos em seu acervo</span></div></div>
      </section>
      <div class="section-head"><div><div class="eyebrow">Retome de onde parou</div><h2>Continue aprendendo</h2></div></div>
      ${last ? `<section class="card continue-card"><div><span class="pill">${esc(lastFaculty?.shortName || "Campus")}</span><p class="continue-title">${esc(last)}</p><p class="muted small">Sua última aula registrada. O progresso permanece neste dispositivo.</p></div><button class="button button-small" data-subject="${esc(last)}" data-action="open-subject">Retomar aula</button></section>` :
        `<section class="card continue-card"><div><span class="continue-title">Sua primeira aula espera por você</span><p class="muted small">Escolha uma disciplina para explorar seu conteúdo e começar seu histórico acadêmico.</p></div><button class="button button-small" data-nav="Campus">Escolher disciplina</button></section>`}
      <div class="section-head"><div><div class="eyebrow">Espaços da universidade</div><h2>Explore à sua maneira</h2></div></div>
      <section class="grid grid-2">
        <article class="card card-interactive"><span class="pill">Acervo pessoal e acadêmico</span><h3>Biblioteca</h3><p class="muted">Organize leituras, anotações e materiais de acesso aberto em um só lugar.</p><button class="button button-outline button-small" data-page="biblioteca">Visitar biblioteca</button></article>
        <article class="card card-interactive"><span class="pill">Pesquisa e criação</span><h3>Centro de Pesquisas</h3><p class="muted">Transforme perguntas e descobertas em projetos acompanháveis.</p><button class="button button-outline button-small" data-page="pesquisa">Abrir centro de pesquisas</button></article>
      </section>
      <div class="section-head"><div><div class="eyebrow">Agenda pessoal</div><h2>Lembretes de estudo</h2></div></div>
      <section class="grid grid-2"><form class="card form-grid cols-2" id="reminder-form"><label class="field">O que você quer lembrar?<input class="input" name="title" required maxlength="120" placeholder="Ex.: revisar anotações"></label><label class="field">Data<input class="input" name="date" type="date" required></label><button class="button button-small">Adicionar lembrete</button></form><div class="card">${state.reminders.length ? state.reminders.slice().sort((a,b)=>a.date.localeCompare(b.date)).map(item=>`<div class="history-row"><div><strong>${esc(item.title)}</strong><div class="small muted">${new Date(`${item.date}T12:00:00`).toLocaleDateString("pt-BR")}</div></div><button class="button button-danger button-small" data-action="remove-reminder" data-id="${esc(item.id)}">Remover</button></div>`).join("") : `<p class="muted small">Nenhum lembrete criado. Seus compromissos não são presumidos.</p>`}</div></section>
      <p class="footer-note">Seu histórico começa vazio. Nenhuma nota, conquista ou certificado é presumido.</p>`;
  }
  function campusView() {
    return `${pageTitle("Campus virtual", "De onde você quer começar?", "Dezesseis faculdades, centenas de disciplinas e espaço para construir sua própria trilha.")}
      <div class="toolbar"><input id="faculty-search" class="input" type="search" placeholder="Buscar faculdade ou disciplina" aria-label="Buscar faculdade ou disciplina"><button class="button button-small" data-action="search-faculties">Buscar</button></div>
      <div id="faculty-results" class="grid grid-2">${facultyCards(ACADEMY_DATA.faculties)}</div>
      <div class="section-head"><div><div class="eyebrow">Outros espaços</div><h2>Além das salas de aula</h2></div></div>
      <section class="grid grid-3"><article class="card"><h3>Biblioteca acadêmica</h3><p class="muted">Leituras, acervo pessoal e seus arquivos.</p><button class="button button-outline button-small" data-page="biblioteca">Abrir biblioteca</button></article><article class="card"><h3>Centro de Pesquisas</h3><p class="muted">Projetos, referências e laboratório de ideias.</p><button class="button button-outline button-small" data-page="pesquisa">Abrir pesquisas</button></article><article class="card"><h3>Enciclopédia</h3><p class="muted">Artigos introdutórios com fatos, interpretações e incertezas separados.</p><button class="button button-outline button-small" data-page="enciclopedia">Explorar artigos</button></article><article class="card"><h3>Laboratórios</h3><p class="muted">Experiências e simuladores educativos, com limites explicitados.</p><button class="button button-outline button-small" data-page="laboratorios">Abrir laboratório</button></article><article class="card"><h3>Idiomas</h3><p class="muted">Pratique vocabulário e recupere cartões de estudo.</p><button class="button button-outline button-small" data-page="idiomas">Praticar idiomas</button></article><article class="card"><h3>Museu</h3><p class="muted">Pequenas exposições guiadas por objetos e contextos.</p><button class="button button-outline button-small" data-page="museu">Visitar exposição</button></article></section>`;
  }
  function facultyCards(faculties) {
    if (!faculties.length) return `<div class="empty-state">Nenhuma faculdade ou disciplina encontrada. Tente outro termo.</div>`;
    return faculties.map(faculty => `<button class="card card-interactive faculty-card" data-action="open-faculty" data-id="${faculty.id}" style="width:100%;text-align:left;color:inherit">
      <span class="faculty-icon" aria-hidden="true">${faculty.number}</span><span><span class="faculty-number">FACULDADE ${faculty.number}</span><h3>${esc(faculty.name)}</h3><p class="muted small">${esc(faculty.description)}</p><span class="pill">${faculty.subjects.length} disciplinas</span></span></button>`).join("");
  }
  function facultyView(id) {
    const faculty = facultyById(id);
    if (!faculty) return homeView();
    return `${back()}<span class="pill">Faculdade ${faculty.number}</span><h1>${esc(faculty.name)}</h1><p class="muted">${esc(faculty.description)}</p>
      <div class="card"><span class="eyebrow">Departamento</span><h3>${esc(faculty.department)}</h3><p class="muted small">Estrutura acadêmica: universidade → faculdade → departamento → disciplina → curso → módulo → aula. Novos conteúdos podem ser incorporados ao catálogo sem alterar a navegação.</p></div>
      <div class="section-head"><div><div class="eyebrow">Catálogo acadêmico</div><h2>Disciplinas</h2></div><span class="pill">${faculty.subjects.length} opções</span></div>
      <div class="subject-list">${faculty.subjects.map(subject => {
        const status = state.progress[subject];
        const badge = status?.lessonDone ? `<span class="pill">Aula concluída</span>` : "";
        return `<button class="subject-row" data-action="open-subject" data-subject="${esc(subject)}"><span><strong>${esc(subject)}</strong>${badge ? `<br>${badge}` : ""}</span><span class="arrow" aria-hidden="true">›</span></button>`;
      }).join("")}</div>`;
  }
  function contentFor(subject) {
    const key = subject.toLocaleLowerCase("pt-BR");
    if (key === "farmacologia geral" || key === "farmacologia") return {
      title:"Farmacocinética e farmacodinâmica: duas perguntas diferentes",
      intro:"Farmacocinética descreve o que o organismo faz com um fármaco ao longo do tempo; farmacodinâmica descreve os efeitos do fármaco no organismo e seus mecanismos.",
      explanation:"A farmacocinética costuma organizar absorção, distribuição, metabolismo e excreção (ADME). A farmacodinâmica relaciona concentração e efeito, incluindo interação com alvos biológicos. São perspectivas complementares, não sinônimos.",
      example:"Se uma concentração plasmática muda após uma dose, essa observação é farmacocinética. Investigar como a concentração se relaciona à resposta em um receptor é uma questão farmacodinâmica.",
      practice:"Classifique uma pergunta de estudo: “como a substância é eliminada?” ou “qual efeito ocorre ao interagir com seu alvo?”. Depois, explique por que cada uma pertence a uma perspectiva diferente.",
      connections:"Metabolismo conecta farmacologia à bioquímica; resposta clínica envolve fisiologia, variabilidade biológica e avaliação crítica de evidências.",
      exercise:"Qual alternativa diferencia corretamente farmacocinética e farmacodinâmica?",
      options:["Farmacocinética estuda o percurso do fármaco no organismo; farmacodinâmica, seus efeitos e mecanismos.","Farmacocinética estuda apenas efeitos terapêuticos; farmacodinâmica, apenas a eliminação.","Os termos descrevem exatamente o mesmo processo."], answer:0,
      source:"Brunton, L. L. et al. (eds.). Goodman & Gilman's The Pharmacological Basis of Therapeutics. 13.ª ed. McGraw Hill, 2018.",
      note:"Introdução conceitual para estudo. Não substitui orientação de profissional de saúde nem recomenda tratamento."
    };
    if (key === "química orgânica") return {
      title:"Carbono, ligações e estruturas orgânicas",
      intro:"A química orgânica estuda principalmente compostos de carbono. Representações estruturais ajudam a comunicar como os átomos estão conectados.",
      explanation:"O carbono é tetravalente em muitas moléculas orgânicas comuns: pode formar quatro ligações covalentes, em combinações simples, duplas ou triplas. A conectividade e os grupos funcionais influenciam propriedades e reatividade.",
      example:"No metano (CH₄), um carbono forma quatro ligações simples com hidrogênios. Em uma representação estrutural, cada linha indica um par de elétrons compartilhado.",
      practice:"Desenhe a estrutura de Lewis do metano e conte as ligações ao redor do carbono. Compare depois a conectividade com uma molécula que tenha uma ligação dupla.",
      connections:"Ligações e estrutura molecular se conectam a geometria, energia, espectroscopia, bioquímica e propriedades dos materiais.",
      exercise:"No modelo básico de Lewis do metano, quantas ligações covalentes o carbono forma?",
      options:["Duas ligações simples.","Quatro ligações simples.","Uma ligação dupla e uma simples."], answer:1,
      source:"McMurry, J. Organic Chemistry. 9.ª ed. Cengage Learning, 2016; OpenStax, Chemistry 2e, seção 7.4 (ligações covalentes).",
      note:"Representação introdutória; geometria molecular e reatividade exigem conceitos adicionais."
    };
    if (key === "filosofia" || key === "pensamento crítico") return {
      title:"Argumentos: premissas, inferências e conclusões",
      intro:"Um argumento oferece razões (premissas) em apoio a uma afirmação (conclusão). Reconhecer sua estrutura ajuda a avaliar o raciocínio sem confundi-lo com opinião ou persuasão.",
      explanation:"A validade dedutiva diz respeito à relação lógica entre premissas e conclusão; a solidez exige, além da validade, premissas verdadeiras. Argumentos indutivos são avaliados pela força do apoio que as premissas dão à conclusão.",
      example:"Premissa: todos os mamíferos são vertebrados. Premissa: baleias são mamíferos. Conclusão: baleias são vertebrados. A conclusão decorre dedutivamente das premissas.",
      practice:"Escolha uma afirmação cotidiana, identifique as razões oferecidas e escreva a conclusão. Pergunte quais premissas estão implícitas e se há evidências para elas.",
      connections:"Argumentação é central em filosofia, ciência, direito, história e comunicação pública; cada área também possui formas próprias de avaliar evidências.",
      exercise:"Em um argumento, qual é a função de uma premissa?",
      options:["Apresentar uma razão usada para apoiar uma conclusão.","Ser necessariamente a conclusão final.","Substituir a necessidade de avaliar evidências."], answer:0,
      source:"OpenStax. Introduction to Philosophy. Rice University, 2022, capítulo sobre lógica e argumentos. https://openstax.org/details/books/introduction-philosophy",
      note:"Uma forma válida não garante que as premissas sejam verdadeiras; ambas as dimensões devem ser examinadas."
    };
    return ACADEMY_DATA.lesson;
  }
  function subjectView(subject) {
    const faculty = facultyForSubject(subject);
    if (!faculty) return campusView();
    const content = contentFor(subject);
    const teacher = teacherFor(subject);
    const item = progressFor(subject);
    state.lastSubject = subject;
    persist();
    return `${back()}<span class="pill">${esc(faculty.shortName)}</span><h1>${esc(subject)}</h1><p class="muted">Disciplina · ${esc(faculty.department)}</p>
      <section class="grid grid-2">
        <article class="card"><div class="eyebrow">Ementa introdutória</div><h3>Conhecimento, conceitos e aplicações</h3><p class="muted">Apresentar os fundamentos de ${esc(subject)}, desenvolver vocabulário conceitual, interpretar fontes da área e conectar teoria a problemas e exemplos. O programa detalhado poderá ser ampliado com módulos, leituras e avaliações.</p><span class="pill">Pré-requisitos: nenhum nesta unidade introdutória</span></article>
        <article class="card"><div class="eyebrow">Objetivos de aprendizagem</div><ul class="checklist"><li>Identificar conceitos fundamentais e explicá-los com clareza.</li><li>Examinar exemplos e distinguir evidência, interpretação e incerteza.</li><li>Aplicar o que foi estudado em um exercício de recuperação ativa.</li></ul></article>
      </section>
      <div class="section-head"><div><div class="eyebrow">Módulo 1 · Aula 1</div><h2>${esc(content.title)}</h2></div></div>
      <div class="lesson-steps">
        ${[[1,"Introdução ao assunto",content.intro],[2,"Explicação aprofundada",content.explanation],[3,"Exemplos reais",content.example],[4,"Aplicação prática",content.practice],[5,"Conexões interdisciplinares",content.connections],[6,"Exercício e recuperação ativa",content.exercise],[7,"Avaliação de compreensão",`Fonte indicada: ${content.source}`]].map(([num,title,text])=>`<article class="lesson-step"><span class="step-number">${num}</span><div><strong>${title}</strong><p>${esc(text)}</p></div></article>`).join("")}
      </div>
      <p class="small muted">${esc(content.note)}</p>
      ${teacher ? `<div class="section-head"><div><div class="eyebrow">Docente responsável</div><h2>Sala de aula</h2></div></div><article class="card teacher-card"><span class="avatar" aria-hidden="true">${teacher.initials}</span><div><span class="pill">Docente ficcional · parte da experiência</span><h3>${esc(teacher.name)}</h3><p class="muted small">${esc(teacher.style)} ${esc(teacher.method)}</p><button class="button button-outline button-small" data-action="open-teacher" data-id="${teacher.id}">Conhecer docente</button></div></article>` :
      `<div class="notice"><strong>Corpo docente em expansão.</strong> O conteúdo desta disciplina está disponível; a ficha de docente especializado ainda não foi cadastrada.</div>`}
      <div class="section-head"><div><div class="eyebrow">Prática e histórico</div><h2>Verifique sua compreensão</h2></div></div>
      <section class="grid grid-2"><div class="card"><p class="muted">Uma questão objetiva com correção explicada. Tentativas ficam no histórico; você pode refazer a avaliação.</p><button class="button" data-action="start-quiz" data-subject="${esc(subject)}">Iniciar avaliação</button>${item.lessonDone ? `<p class="status">✓ Aula registrada como estudada</p>` : ""}</div>${subjectStatus(subject)}</section>`;
  }
  function quizView(subject) {
    const content = contentFor(subject);
    const questions = [
      { prompt:content.exercise, options:content.options, answer:content.answer, explanation:content.explanation },
      { prompt:"Ao avaliar uma explicação, qual prática ajuda a separar evidência de interpretação?", options:["Registrar o que foi observado e distinguir disso a conclusão proposta.","Escolher a explicação mais familiar sem comparar fontes.","Omitir resultados que pareçam contradizer a hipótese."], answer:0, explanation:"Separar observação e interpretação torna o raciocínio mais claro e permite avaliar se a conclusão realmente decorre dos dados." },
      { prompt:"O que fazer quando a informação disponível ainda não permite uma conclusão segura?", options:["Declarar a incerteza e indicar que evidências adicionais seriam úteis.","Apresentar a hipótese como fato confirmado.","Preencher a lacuna com uma referência que pareça plausível."], answer:0, explanation:"Reconhecer limites e incertezas é parte do rigor acadêmico. Referências e dados nunca devem ser inventados." }
    ];
    if (quizAnswered) {
      const question = questions[quizIndex];
      const correct = quizSelected === question.answer;
      const next = quizIndex < questions.length - 1;
      return `${back()}<span class="pill">Avaliação · questão ${quizIndex+1} de ${questions.length}</span><h1>${correct ? "Resposta correta." : "Vamos revisar este ponto."}</h1><div class="feedback ${correct ? "" : "incorrect"}"><strong>Resposta esperada: ${String.fromCharCode(65+question.answer)}</strong><p>${esc(question.options[question.answer])}</p><p>${esc(question.explanation)}</p></div><div class="card" style="margin-top:14px"><p class="muted small">${next ? "Continue para a próxima questão." : `Você acertou ${quizCorrect} de ${questions.length}. O resultado será calculado e mantido no histórico.`}</p><button class="button" data-action="${next ? "next-question" : "finish-quiz"}" data-subject="${esc(subject)}" data-score="${Math.round(quizCorrect/questions.length*1000)/100}">${next ? "Próxima questão" : "Registrar resultado"}</button></div>`;
    }
    const question = questions[quizIndex];
    return `${back()}<span class="pill">Avaliação introdutória · questão ${quizIndex+1} de ${questions.length}</span><h1>Hora de recuperar o que aprendeu</h1><p class="muted">${esc(subject)} · leia as alternativas e escolha a que melhor responde.</p><article class="card"><span class="eyebrow">Questão ${quizIndex+1}</span><h3>${esc(question.prompt)}</h3>${question.options.map((option,index)=>`<button class="question-option" data-action="answer-quiz" data-index="${index}"><span class="step-number">${String.fromCharCode(65+index)}</span><span>${esc(option)}</span></button>`).join("")}<p class="small muted">O resultado será registrado no histórico e você pode refazer a avaliação.</p></article>`;
  }
  function studyView() {
    const results = [...state.attempts].reverse().slice(0,5);
    return `${pageTitle("Sala de estudos", "Estudar, praticar, revisar", "Aulas, avaliações e histórico acadêmico em um único espaço.")}
      <section class="grid grid-2"><article class="card"><span class="faculty-icon">▤</span><h3>Continuar uma aula</h3><p class="muted">Encontre uma disciplina no campus e avance no seu próprio ritmo.</p><button class="button button-small" data-nav="Campus">Explorar disciplinas</button></article><article class="card"><span class="faculty-icon">↻</span><h3>Revisão ativa</h3><p class="muted">Refaça avaliações a qualquer momento. Tentativas anteriores permanecem no registro.</p><button class="button button-outline button-small" data-action="show-history">Ver histórico</button></article></section>
      <div class="section-head"><div><div class="eyebrow">Registro pessoal</div><h2>Atividade recente</h2></div></div>
      ${results.length ? `<div class="card">${results.map(attemptRow).join("")}</div>` : `<div class="empty-state"><div class="empty-symbol">✦</div><h3>Seu histórico começa com a primeira aula</h3><p>Notas e conquistas só aparecerão depois de você estudar e realizar uma avaliação.</p><button class="button button-small" data-nav="Campus">Escolher disciplina</button></div>`}
      <div class="toolbar"><button class="button button-outline button-small" data-page="biblioteca">Biblioteca</button><button class="button button-outline button-small" data-page="pesquisa">Projetos de pesquisa</button></div>`;
  }
  function attemptRow(attempt) {
    return `<div class="history-row"><div><strong>${esc(attempt.subject)}</strong><div class="small muted">${new Date(attempt.date).toLocaleString("pt-BR")} · tentativa ${attempt.attemptNo}</div><span class="pill">${statusLabel(attempt)}</span></div><span class="grade">${Number(attempt.score).toFixed(1).replace(".",",")}</span></div>`;
  }
  function historyView() {
    const facultiesWithProgress = ACADEMY_DATA.faculties.filter(fac => fac.subjects.some(subject => state.progress[subject]?.lessonDone));
    const average = state.attempts.length ? state.attempts.reduce((sum,item) => sum + item.score,0) / state.attempts.length : null;
    const passed = state.attempts.filter(item => item.score >= 7).length;
    const certificates = [...new Set(state.attempts.filter(item => item.score >= 7).map(item => item.subject))];
    return `${back()}${pageTitle("Perfil acadêmico", "Seu histórico", "Uma trajetória construída por você; notas, projetos e leituras são registros locais deste dispositivo.")}
      <section class="grid grid-3"><div class="card stat-card"><span class="stat-icon">◷</span><div><span class="stat-value">${state.attempts.length}</span><span class="stat-label">avaliações</span></div></div><div class="card stat-card"><span class="stat-icon">✧</span><div><span class="stat-value">${average === null ? "—" : average.toFixed(1).replace(".",",")}</span><span class="stat-label">média registrada</span></div></div><div class="card stat-card"><span class="stat-icon">◇</span><div><span class="stat-value">${facultiesWithProgress.length}</span><span class="stat-label">faculdades exploradas</span></div></div></section>
      <div class="section-head"><div><div class="eyebrow">Desempenho</div><h2>Tentativas e resultados</h2></div></div>
      ${state.attempts.length ? `<div class="card">${[...state.attempts].reverse().map(attemptRow).join("")}</div>` : `<div class="empty-state"><h3>Nenhuma avaliação realizada</h3><p>Seu histórico não contém notas fictícias. As avaliações aparecerão aqui após a primeira tentativa.</p></div>`}
      <div class="section-head"><div><div class="eyebrow">Reconhecimentos internos</div><h2>Certificados</h2></div></div>
      ${certificates.length ? `<div class="grid grid-2">${certificates.map(subject=>{const record=state.attempts.filter(a=>a.subject===subject&&a.score>=7).at(-1);return `<article class="card certificate"><span class="certificate-seal">✦</span><div class="eyebrow">The Human Academy</div><h3>Certificado de conclusão de disciplina</h3><p>Concedido a <strong>${esc(state.profile.academicName || "Senhorita")}</strong> pela conclusão da unidade introdutória de <strong>${esc(subject)}</strong>.</p><p class="small muted">Data: ${new Date(record.date).toLocaleDateString("pt-BR")} · Identificação: THA-${hashCode(`${subject}-${record.date}`)}</p><p class="small">Reconhecimento interno de aprendizagem. Não constitui diploma universitário oficial nem título reconhecido pelo MEC.</p><button class="button button-outline button-small" data-action="print-certificate" data-subject="${esc(subject)}">Imprimir / salvar PDF</button></article>`}).join("")}</div>` : `<div class="empty-state">Certificados internos serão gerados após concluir uma unidade introdutória com nota igual ou superior a 7,0. Não são diplomas oficiais.</div>`}`;
  }
  function hashCode(text) {
    let hash = 0;
    for (let i=0; i<text.length; i++) hash = ((hash << 5) - hash + text.charCodeAt(i)) | 0;
    return Math.abs(hash).toString(36).toUpperCase().padStart(6,"0").slice(0,6);
  }
  function libraryView() {
    return `${back()}${pageTitle("Biblioteca acadêmica", "Um lugar para suas leituras", "Biblioteca da Academia e Minha Biblioteca: organize referências, livros, arquivos, páginas e anotações.")}
      <div class="notice"><strong>Direitos autorais:</strong> use livros de domínio público, materiais de acesso aberto ou arquivos que você tem autorização para armazenar. A Academia não distribui cópias não autorizadas.</div>
      <div class="section-head"><div><div class="eyebrow">Minha biblioteca</div><h2>Adicionar material</h2></div></div>
      <form class="card form-grid cols-2" id="book-form"><label class="field">Título do livro ou material<input required class="input" name="title" maxlength="160" placeholder="Ex.: nome da obra"></label><label class="field">Autoria<input class="input" name="author" maxlength="120" placeholder="Autor(a) ou instituição"></label><label class="field">Disciplina ou coleção<input class="input" name="collection" maxlength="100" placeholder="Uma área de estudo"></label><label class="field">Situação<select class="select" name="status"><option>Desejado</option><option>Lendo</option><option>Concluído</option><option>Abandonado</option></select></label><div class="field"><label for="book-file">Arquivo pessoal (PDF ou documento, até 1 MB)</label><input id="book-file" class="input" type="file" accept=".pdf,.txt,.md,.doc,.docx"><span class="small muted">O arquivo fica salvo localmente e pode ser incluído na exportação dos dados.</span></div><button class="button" type="submit">Adicionar à minha biblioteca</button></form>
      <div class="section-head"><div><div class="eyebrow">Seu acervo</div><h2>Livros e materiais</h2></div><span class="pill">${state.books.length + state.attachments.length} itens</span></div>
      ${state.books.length || state.attachments.length ? `<div class="card">${state.books.map(book=>`<div class="library-row"><div><strong>${esc(book.title)}</strong><div class="small muted">${esc(book.author || "Autoria não informada")} · ${esc(book.collection || "Sem coleção")}</div><label class="small muted">Página lida: <input class="input" style="width:90px;padding:6px" type="number" min="0" value="${Number(book.page)||0}" data-action="book-page" data-id="${book.id}" aria-label="Página lida de ${esc(book.title)}"></label><label class="small muted">Situação: <select class="select" style="width:auto;padding:6px" data-action="book-status" data-id="${book.id}">${["Desejado","Lendo","Concluído","Abandonado"].map(status=>`<option ${book.status===status?"selected":""}>${status}</option>`).join("")}</select></label><textarea class="textarea" data-action="book-note" data-id="${book.id}" placeholder="Anotações e comentários" aria-label="Anotações sobre ${esc(book.title)}">${esc(book.notes||"")}</textarea></div><button class="button button-danger button-small" data-action="remove-book" data-id="${book.id}">Remover</button></div>`).join("")}${state.attachments.map(file=>`<div class="library-row"><div><strong>${esc(file.name)}</strong><div class="small muted">${(file.size/1024).toFixed(0)} KB · arquivo local</div><a class="button button-outline button-small" href="${file.dataUrl}" download="${esc(file.name)}">Abrir / baixar arquivo</a></div><button class="button button-danger button-small" data-action="remove-file" data-id="${file.id}">Remover</button></div>`).join("")}</div>` : `<div class="empty-state"><h3>Seu acervo pessoal começa vazio</h3><p>Adicione um livro, uma referência ou um arquivo autorizado para começar a organizá-lo.</p></div>`}
      <div class="section-head"><div><div class="eyebrow">Biblioteca da Academia</div><h2>Leituras abertas</h2></div></div>
      <div class="grid grid-2"><article class="card"><span class="pill">Domínio público</span><h3>Project Gutenberg</h3><p class="muted">Catálogo de obras em domínio público; verifique os termos aplicáveis à sua localidade.</p><a class="button button-outline button-small" href="https://www.gutenberg.org/" target="_blank" rel="noopener noreferrer">Explorar catálogo ↗</a></article><article class="card"><span class="pill">Acesso aberto</span><h3>DOAJ</h3><p class="muted">Diretório de periódicos científicos de acesso aberto.</p><a class="button button-outline button-small" href="https://doaj.org/" target="_blank" rel="noopener noreferrer">Buscar periódicos ↗</a></article></div>`;
  }
  function researchView() {
    return `${back()}${pageTitle("Centro de Pesquisas", "Perguntas que viram projetos", "Registre hipóteses, referências, etapas e descobertas. Seus projetos são privados neste dispositivo.")}
      <div class="split"><form class="card form-grid" id="project-form"><div class="eyebrow">Novo projeto</div><label class="field">Nome do projeto<input class="input" name="title" required maxlength="140" placeholder="Uma pergunta que você quer investigar"></label><label class="field">Categoria<select class="select" name="category">${["Pesquisa científica","Pesquisa histórica","Projeto tecnológico","Projeto literário","Projeto artístico","Projeto prático","Projeto interdisciplinar"].map(x=>`<option>${x}</option>`).join("")}</select></label><label class="field">Área de conhecimento<input class="input" name="area" maxlength="100" placeholder="Ex.: biologia, história, arte"></label><label class="field">Objetivo e descrição<textarea class="textarea" name="description" maxlength="1000" placeholder="O que você pretende compreender ou construir?"></textarea></label><label class="field">Pergunta ou problema de pesquisa<textarea class="textarea" name="question" maxlength="700" placeholder="Qual pergunta orientará o projeto?"></textarea></label><label class="field">Hipótese (quando aplicável)<textarea class="textarea" name="hypothesis" maxlength="700"></textarea></label><label class="field">Referências bibliográficas<textarea class="textarea" name="references" maxlength="1200" placeholder="Registre fontes que você consultou; não invente referências."></textarea></label><label class="field">Etapas e anotações<textarea class="textarea" name="tasks" maxlength="1200" placeholder="Uma tarefa por linha"></textarea></label><button class="button" type="submit">Criar projeto</button></form>
      <aside><div class="card"><div class="eyebrow">Laboratório de ideias</div><h3>Guarde uma pergunta</h3><form id="idea-form" class="form-grid"><label class="field">Ideia, descoberta ou hipótese<textarea class="textarea" name="idea" required maxlength="700" placeholder="Uma ideia ainda sem formato de projeto"></textarea></label><button class="button button-outline button-small">Registrar ideia</button></form>${state.ideas.length ? `<div class="subject-list">${state.ideas.map(idea=>`<div class="notice">${esc(idea.text)}<div class="small muted">${new Date(idea.date).toLocaleDateString("pt-BR")}</div></div>`).join("")}</div>` : `<p class="small muted">Nenhuma ideia registrada ainda.</p>`}</div><div class="card" style="margin-top:14px"><div class="eyebrow">Próximos passos</div><ul class="checklist"><li>Delimite uma pergunta investigável e respeitosa.</li><li>Registre fontes consultadas e datas de acesso.</li><li>Revise hipóteses à luz de evidências novas.</li></ul></div></aside></div>
      <div class="section-head"><div><div class="eyebrow">Acompanhamento</div><h2>Seus projetos</h2></div><span class="pill">${state.projects.length} projetos</span></div>
      ${state.projects.length ? `<div class="card">${state.projects.map(project=>`<article class="project-row"><div style="flex:1"><span class="pill">${esc(project.category)}</span><h3>${esc(project.title)}</h3><p class="small muted">${esc(project.area || "Área a definir")} · Criado em ${new Date(project.date).toLocaleDateString("pt-BR")}</p>${project.description ? `<p>${esc(project.description)}</p>` : ""}<details><summary>Ver plano, pergunta e referências</summary><p><strong>Pergunta:</strong> ${esc(project.question || "Ainda não definida")}</p><p><strong>Hipótese:</strong> ${esc(project.hypothesis || "Não registrada")}</p><p><strong>Etapas / anotações:</strong><br>${esc(project.tasks || "Nenhuma etapa registrada").replace(/\n/g,"<br>")}</p><p><strong>Referências:</strong><br>${esc(project.references || "Nenhuma fonte registrada").replace(/\n/g,"<br>")}</p><label class="field">Resultados e conclusão<textarea class="textarea" data-action="project-result" data-id="${project.id}" placeholder="Registre resultados e conclusões">${esc(project.results || "")}</textarea></label></details><div class="toolbar"><label class="field">Status<select class="select" style="width:auto" data-action="project-status" data-id="${project.id}">${["Planejamento","Em andamento","Em revisão","Concluído","Pausado"].map(status=>`<option ${project.status===status?"selected":""}>${status}</option>`).join("")}</select></label><label class="field">Prazo<input class="input" type="date" style="width:auto" value="${esc(project.due||"")}" data-action="project-due" data-id="${project.id}"></label></div></div><button class="button button-danger button-small" data-action="remove-project" data-id="${project.id}">Excluir</button></article>`).join("")}</div>` : `<div class="empty-state"><h3>Nenhum projeto criado</h3><p>Crie um projeto próprio; ele será salvo apenas neste dispositivo.</p></div>`}`;
  }
  const encyclopediaArticles = [
    {id:"evolucao",title:"Evolução por seleção natural",area:"Biologia",fact:"Populações apresentam variação herdável; em determinados ambientes, algumas variantes contribuem para mais descendentes que outras.",interpretation:"Ao longo de gerações, diferenças na reprodução podem alterar a frequência de características. Seleção natural é um mecanismo evolutivo, não uma explicação para cada característica isoladamente.",uncertainty:"Uma hipótese evolutiva específica precisa ser testada com dados comparativos, genéticos, fósseis e ecológicos adequados; explicações podem ser refinadas com novas evidências.",source:"UC Museum of Paleontology, Understanding Evolution: https://evolution.berkeley.edu/"},
    {id:"ph",title:"pH e acidez em soluções aquosas",area:"Química",fact:"Em uma definição comum, pH relaciona-se ao logaritmo negativo da atividade de íons hidrogênio. Em soluções diluídas, concentrações são usadas como aproximação.",interpretation:"A escala de pH ajuda a comparar condições ácido-base, mas não descreve sozinha toda a composição ou o risco de uma solução.",uncertainty:"A escala aproximada de 0 a 14 é útil em exemplos escolares; valores e interpretação dependem de temperatura, concentração e modelo químico.",source:"IUPAC Gold Book, “pH”: https://goldbook.iupac.org/terms/view/P04524"},
    {id:"aprendizagem",title:"Aprendizagem e recuperação ativa",area:"Educação e cognição",fact:"A recuperação de informações da memória, com prática e feedback, pode apoiar a aprendizagem duradoura em várias condições de estudo.",interpretation:"Intercalar tentativas de lembrar com explicações e revisão pode ser mais útil que apenas reler, mas estratégia e contexto importam.",uncertainty:"Nenhuma técnica funciona da mesma maneira para todas as pessoas ou objetivos; o progresso deve ser acompanhado e a evidência contextualizada.",source:"National Academies of Sciences, Engineering, and Medicine (2018). How People Learn II. https://doi.org/10.17226/24783"}
  ];
  function encyclopediaView(articleId = "") {
    const article = encyclopediaArticles.find(item=>item.id===articleId);
    if (article) return `${back()}<span class="pill">${esc(article.area)}</span><h1>${esc(article.title)}</h1><section class="grid grid-2"><article class="card"><div class="eyebrow">Fato e evidência</div><p>${esc(article.fact)}</p></article><article class="card"><div class="eyebrow">Interpretação</div><p>${esc(article.interpretation)}</p></article></section><div class="callout" style="margin-top:14px"><strong>Incerteza e limites</strong><p>${esc(article.uncertainty)}</p></div><div class="card" style="margin-top:14px"><strong>Fonte</strong><p class="small">${esc(article.source)}</p></div>`;
    return `${back()}${pageTitle("Enciclopédia", "Conhecimento em contexto", "Artigos introdutórios separam fato, interpretação e incerteza; consulte as fontes para aprofundar.")}
      <div class="grid grid-2">${encyclopediaArticles.map(item=>`<article class="card card-interactive"><span class="pill">${esc(item.area)}</span><h3>${esc(item.title)}</h3><p class="muted small">${esc(item.fact)}</p><button class="button button-outline button-small" data-action="encyclopedia-article" data-id="${item.id}">Ler artigo</button></article>`).join("")}</div><p class="footer-note">Conteúdo breve para orientação inicial; não substitui bibliografia especializada.</p>`;
  }
  function labView() {
    return `${back()}${pageTitle("Laboratórios", "Explore uma ideia com segurança", "Simuladores didáticos locais. Resultados são modelos simplificados, não previsões de sistemas reais.")}
      <div class="grid grid-2"><section class="card"><span class="pill">Química · simulação</span><h3>Escala de pH</h3><p class="muted">Ajuste um valor e observe a classificação ácido-base em um modelo introdutório para soluções aquosas diluídas.</p><label class="field" for="ph-slider">Valor de pH: <output id="ph-output">7,0 — neutro (aproximação)</output></label><input id="ph-slider" type="range" min="0" max="14" step="0.5" value="7" class="input" aria-label="Ajustar valor de pH"></section><section class="card"><span class="pill">Método científico</span><h3>Desafio de investigação</h3><p>Uma observação inicial sugere que duas variáveis mudam juntas. Isso, por si só, demonstra que uma causa a outra?</p><button class="button button-outline button-small" data-action="show-lab-answer">Revelar reflexão</button><div id="lab-answer" class="notice hide" style="margin-top:12px"><strong>Não.</strong> Associação não demonstra causalidade. Considere explicações alternativas, ordem temporal, desenho de estudo e evidências experimentais pertinentes.</div></section></div><p class="footer-note">A escala de pH apresentada é didática; sistemas concentrados e condições diferentes requerem modelos mais completos.</p>`;
  }
  const museumExhibits = [
    {id:"rosetta",title:"A Pedra de Roseta",period:"Egito Ptolemaico · 196 a.C.",detail:"A inscrição conhecida em três sistemas de escrita ajudou estudiosos a comparar textos e avançar na leitura de hieróglifos. O objeto ilustra como contexto, línguas e documentação apoiam a interpretação histórica.",source:"The British Museum, coleção EA24: https://www.britishmuseum.org/collection/object/Y_EA24"},
    {id:"apollo",title:"Apollo 11 e a exploração lunar",period:"Ciência e tecnologia · 1969",detail:"A missão Apollo 11 levou seres humanos à superfície lunar. Seu estudo envolve engenharia, ciência, trabalho coletivo e contexto geopolítico; fontes primárias permitem separar registros da missão de interpretações posteriores.",source:"NASA, Apollo 11: https://www.nasa.gov/missions/apollo/apollo-11-mission-overview/"},
    {id:"microscope",title:"O microscópio e os mundos invisíveis",period:"História da ciência · séculos XVII–XXI",detail:"Instrumentos ópticos ampliaram a observação de estruturas pequenas. O que se pode concluir depende da resolução, preparação da amostra e limites do instrumento; imagens não são observações sem mediação.",source:"The Royal Society, historical collections: https://royalsociety.org/collections/"},
  ];
  function museumView(exhibitId = "") {
    const item = museumExhibits.find(exhibit=>exhibit.id===exhibitId);
    if (item) return `${back()}<span class="pill">Exposição · ${esc(item.period)}</span><h1>${esc(item.title)}</h1><div class="card"><div class="faculty-icon" aria-hidden="true">✦</div><p>${esc(item.detail)}</p><div class="callout"><strong>Pergunta para observar:</strong><p>Que evidência sustenta esta interpretação? Que outra fonte ajudaria a contextualizá-la?</p></div><p class="small"><strong>Referência:</strong> ${esc(item.source)}</p></div>`;
    return `${back()}${pageTitle("Museu digital", "Objetos, ideias e contextos", "Exposição textual sem reproduzir imagens protegidas. Explore as fontes e formule suas próprias perguntas.")}
      <div class="grid grid-3">${museumExhibits.map(exhibit=>`<article class="card card-interactive"><span class="faculty-icon">✧</span><span class="pill">${esc(exhibit.period)}</span><h3>${esc(exhibit.title)}</h3><button class="button button-outline button-small" data-action="museum-exhibit" data-id="${exhibit.id}">Visitar peça</button></article>`).join("")}</div>`;
  }
  const languageCards = [
    {id:"ja-1",language:"Japonês",front:"ありがとう (arigatō)",back:"Obrigado(a). Forma comum; o grau de formalidade depende do contexto."},
    {id:"ko-1",language:"Coreano",front:"안녕하세요 (annyeonghaseyo)",back:"Olá. Saudação educada comum em muitas situações cotidianas."},
    {id:"pt-1",language:"Português",front:"O que é um verbo?",back:"Classe de palavras que pode expressar ação, estado ou fenômeno, com flexão de tempo, modo, pessoa e número."}
  ];
  function languageView() {
    const card = languageCards[page.cardIndex || 0];
    const revealed = Boolean(page.revealed);
    const known = state.languageKnown.includes(card.id);
    return `${back()}${pageTitle("Idiomas", "Prática em pequenos passos", "Cartões de recuperação ativa. Pronúncia e nuances variam conforme situação e variedade linguística.")}
      <div class="card" style="max-width:680px;margin:auto;text-align:center"><span class="pill">${esc(card.language)}</span><div class="eyebrow" style="margin-top:18px">Cartão ${(page.cardIndex||0)+1} de ${languageCards.length}</div><h2 style="margin:22px 0">${esc(revealed?card.back:card.front)}</h2>${revealed ? `<span class="status">${known?"✓ Marcado como conhecido":"Resposta revelada"}</span>` : ""}<div class="toolbar" style="justify-content:center"><button class="button button-outline" data-action="reveal-language">${revealed?"Ocultar resposta":"Revelar resposta"}</button>${revealed?`<button class="button" data-action="mark-language" data-id="${card.id}">${known?"Desmarcar conhecido":"Marcar como conhecido"}</button>`:""}<button class="button button-outline" data-action="next-language">Próximo cartão →</button></div></div><p class="footer-note">Cartões introdutórios de demonstração; estude pronúncia, gramática e contexto com materiais confiáveis.</p>`;
  }
  function councilView() {
    return `${back()}${pageTitle("Conselho Acadêmico", "Uma descoberta, muitas perguntas", "Síntese editorial de perspectivas disciplinares. Esta não é uma conversa real entre modelos de IA.")}
      <div class="card"><h3>Como a descoberta de um medicamento envolve química, biologia, farmacologia, economia e ética?</h3><p class="muted">Uma investigação desse tipo exige perguntas, métodos e critérios diferentes. Nenhuma área isolada descreve todos os aspectos de uma intervenção biomédica.</p></div>
      <div class="grid grid-2" style="margin-top:14px">${[["Química","Que estrutura e propriedades da molécula foram medidas? Como elas se relacionam à estabilidade e às interações?"],["Biologia","Que mecanismos e sistemas biológicos foram estudados? Em quais modelos e com quais limitações?"],["Farmacologia","Como exposição e resposta foram avaliadas? Que incertezas permanecem entre evidência experimental e uso clínico?"],["Economia","Quais recursos, custos, acesso e efeitos distributivos estão em jogo? Que dados sustentam as estimativas?"],["Ética","Como foram considerados consentimento, segurança, equidade e proteção das pessoas participantes?"]].map(([area,question])=>`<article class="card"><span class="pill">${area}</span><p>${question}</p></article>`).join("")}</div><div class="callout" style="margin-top:14px"><strong>Próxima pergunta:</strong><p>Quais fontes primárias e revisões seriam necessárias antes de responder?</p></div>`;
  }
  function aiView() {
    return `${pageTitle("IA e corpo docente", "Aprendizagem com transparência", "Conheça os professores ficcionais e as ferramentas de estudo preparadas para uma futura integração de IA.")}
      <div class="notice"><strong>Importante:</strong> esta versão não se conecta a um modelo de inteligência artificial. Não há conversas simuladas. As aulas, correções e orientações exibidas são conteúdo local escrito no aplicativo.</div>
      <div class="section-head"><div><div class="eyebrow">Sala dos professores</div><h2>Conheça o corpo docente</h2></div><span class="pill">${ACADEMY_DATA.teachers.length} perfis</span></div>
      <div class="teacher-grid">${ACADEMY_DATA.teachers.map(teacher=>`<article class="card teacher-card"><span class="avatar" aria-hidden="true">${teacher.initials}</span><div><span class="pill">Docente ficcional</span><h3>${esc(teacher.name)}</h3><p class="small"><strong>Especialidade:</strong> ${esc(teacher.subject)}</p><p class="muted small">${esc(teacher.style)}</p><button class="button button-outline button-small" data-action="open-teacher" data-id="${teacher.id}">Ver ficha acadêmica</button></div></article>`).join("")}</div>
      <div class="section-head"><div><div class="eyebrow">Conselho Acadêmico</div><h2>Uma pergunta, várias perspectivas</h2></div></div>
      <section class="card"><h3>Como a descoberta de um medicamento envolve diferentes áreas?</h3><p class="muted">Química pode investigar propriedades moleculares; biologia, mecanismos em sistemas vivos; farmacologia, relações entre substância e organismo; economia, acesso e alocação de recursos; ética, riscos, consentimento e justiça. Cada perspectiva exige fontes e métodos próprios.</p><p class="small muted">Síntese editorial local para fins de estudo; não é uma conversa real entre modelos de IA nem aconselhamento médico.</p><button class="button button-outline button-small" data-page="conselho">Ler perspectivas do conselho</button></section>
      <div class="section-head"><div><div class="eyebrow">Integração futura</div><h2>Assistentes especializados</h2></div></div>
      <section class="grid grid-2"><article class="card"><h3>Professor da disciplina</h3><p class="muted">Fichas com método, personalidade, especialidade e contexto acadêmico limitado aos registros que você autorizar.</p><span class="status">Conexão de IA não configurada</span></article><article class="card"><h3>Assistente bibliotecária</h3><p class="muted">Estrutura planejada para localizar informações nos arquivos, diferenciar fontes e explicações e evitar referências inventadas.</p><span class="status">Conexão de IA não configurada</span></article></section>
      <p class="footer-note">Ponto de integração no código: <code>app.js</code> (estado e contexto local). Uma conexão real exige serviço de backend seguro; nunca publique chaves de API no GitHub Pages.</p>`;
  }
  function teacherView(id) {
    const teacher = ACADEMY_DATA.teachers.find(item=>item.id===id);
    if (!teacher) return aiView();
    return `${back()}<span class="pill">Perfil de docente ficcional</span><div class="teacher-card" style="margin:15px 0"><span class="avatar" style="width:72px;height:72px;flex-basis:72px;font-size:24px">${teacher.initials}</span><div><h1>${esc(teacher.name)}</h1><p class="muted">${esc(teacher.subject)} · ${esc(teacher.education)}</p></div></div>
      <div class="notice"><strong>Personagem ficcional:</strong> nome, formação e histórico fazem parte da experiência educativa e não representam uma pessoa ou titulação real.</div>
      <div class="section-head"><div><div class="eyebrow">Identidade docente</div><h2>Como ensina</h2></div></div>
      <section class="grid grid-2"><article class="card"><h3>Personalidade e comunicação</h3><p>${esc(teacher.style)}</p><h3>Metodologia</h3><p>${esc(teacher.method)}</p></article><article class="card"><h3>Especialidade</h3><p>${esc(teacher.subject)}</p><h3>Materiais recomendados</h3><p>Consulte as referências indicadas na aula e materiais de acesso aberto da disciplina. As recomendações precisam ser verificadas quanto à edição e disponibilidade.</p></article></section>
      <div class="section-head"><div><div class="eyebrow">Sala de aula</div><h2>Apresentação</h2></div></div><section class="card"><p>${esc(teacher.welcome)}</p><p class="small muted">Não há conversa de IA ativa. Você pode iniciar a aula escrita da disciplina e realizar a atividade de compreensão.</p><button class="button" data-action="open-subject" data-subject="${esc(teacher.subject)}">Abrir disciplina</button></section>`;
  }
  function profileView() {
    return `${pageTitle("Seu espaço", "Perfil acadêmico", "Sua trajetória, seus certificados e os dados que você escolhe manter neste dispositivo.")}
      <section class="grid grid-2"><form class="card form-grid" id="profile-form"><div class="eyebrow">Identificação acadêmica</div><label class="field">Nome nos certificados<input class="input" name="academicName" maxlength="80" value="${esc(state.profile.academicName)}" placeholder="Senhorita"></label><p class="small muted">Padrão: “Senhorita”. Esse nome é usado apenas no certificado interno local; não precisamos de seu nome civil.</p><button class="button button-small">Salvar perfil</button></form><div class="card"><div class="eyebrow">Seus dados, suas escolhas</div><h3>Armazenamento local</h3><p class="muted">Este aplicativo guarda seu progresso apenas no armazenamento deste navegador. Não há conta, sincronização ou envio de dados a um servidor.</p><button class="button button-outline button-small" data-action="export-data">Exportar meus dados</button><label class="button button-outline button-small" for="import-file">Importar arquivo de dados<input id="import-file" class="hide" type="file" accept="application/json,.json"></label></div></section>
      <div class="section-head"><div><div class="eyebrow">Formação e desempenho</div><h2>Resumo da trajetória</h2></div></div><section class="grid grid-3"><button class="card card-interactive" data-action="show-history"><span class="stat-value">${state.attempts.length}</span><span class="stat-label">avaliações registradas</span><h3>Histórico acadêmico</h3><span class="small muted">Notas, tentativas e indicadores de aprendizagem</span></button><button class="card card-interactive" data-page="biblioteca"><span class="stat-value">${state.books.length + state.attachments.length}</span><span class="stat-label">itens pessoais</span><h3>Minha biblioteca</h3><span class="small muted">Livros, arquivos e anotações</span></button><button class="card card-interactive" data-page="pesquisa"><span class="stat-value">${state.projects.length}</span><span class="stat-label">projetos</span><h3>Pesquisa e ideias</h3><span class="small muted">Projetos e laboratório de ideias</span></button></section>
      <div class="section-head"><div><div class="eyebrow">Instalação</div><h2>Leve a Academia com você</h2></div></div><div class="card"><p class="muted">Depois da primeira visita, o aplicativo pode funcionar sem conexão. Use a opção “Adicionar à tela inicial” ou “Instalar aplicativo” do seu navegador.</p><span class="status" id="install-status">Aplicativo web progressivo pronto para instalação</span></div>`;
  }
  function render() {
    syncNav();
    const views = {
      "Início": homeView, "Campus": campusView, "Estudar": studyView, "IA": aiView, "Perfil": profileView,
      "faculdade": () => facultyView(page.id), "disciplina": () => subjectView(page.subject),
      "avaliacao": () => quizView(page.subject), "historico": historyView,
      "biblioteca": libraryView, "pesquisa": researchView, "docente": () => teacherView(page.id),
      "enciclopedia": () => encyclopediaView(page.id), "laboratorios": labView,
      "museu": () => museumView(page.id), "idiomas": languageView, "conselho": councilView
    };
    app.innerHTML = (views[page.name] || homeView)();
    if (page.name === "Campus") document.getElementById("faculty-search")?.focus({preventScroll:true});
  }
  function findFaculty(query) {
    const term = query.trim().toLocaleLowerCase("pt-BR");
    if (!term) return ACADEMY_DATA.faculties;
    return ACADEMY_DATA.faculties.filter(faculty =>
      faculty.name.toLocaleLowerCase("pt-BR").includes(term) ||
      faculty.subjects.some(subject => subject.toLocaleLowerCase("pt-BR").includes(term))
    );
  }
  function safeId() {
    if (crypto.randomUUID) return crypto.randomUUID();
    return `${Date.now()}-${Math.random().toString(36).slice(2,10)}`;
  }
  function createBook(form) {
    const values = new FormData(form);
    const title = String(values.get("title") || "").trim();
    if (!title) return;
    state.books.push({ id:safeId(), title, author:String(values.get("author")||"").trim(), collection:String(values.get("collection")||"").trim(), status:String(values.get("status")||"Desejado"), page:0, notes:"", date:new Date().toISOString() });
    persist();
    render();
    showToast("Material adicionado à sua biblioteca.");
  }
  function createProject(form) {
    const values = new FormData(form);
    const title = String(values.get("title")||"").trim();
    if (!title) return;
    state.projects.unshift({
      id:safeId(), title, category:String(values.get("category")||"Projeto interdisciplinar"),
      area:String(values.get("area")||"").trim(), description:String(values.get("description")||"").trim(),
      question:String(values.get("question")||"").trim(), hypothesis:String(values.get("hypothesis")||"").trim(),
      references:String(values.get("references")||"").trim(), tasks:String(values.get("tasks")||"").trim(),
      results:"", status:"Planejamento", due:"", date:new Date().toISOString()
    });
    persist();
    render();
    showToast("Projeto criado e salvo neste dispositivo.");
  }
  function startQuiz(subject) {
    page.subject = subject;
    quizIndex = 0; quizCorrect = 0; quizSelected = -1; quizAnswered = false;
    setPage({name:"avaliacao",subject});
  }
  function registerResult(subject, score) {
    const prior = state.attempts.filter(item=>item.subject===subject);
    state.attempts.push({ id:safeId(), subject, score:Number(score), date:new Date().toISOString(), attemptNo:prior.length+1 });
    const progress = progressFor(subject);
    progress.known = true;
    progress.lessonDone = true;
    if (Number(score) >= 7) progress.understood = true;
    if (!persist()) return;
    page = {name:"historico"};
    render();
    showToast(`Resultado ${Number(score).toFixed(1).replace(".",",")} registrado no histórico.`);
  }
  function printCertificate(subject) {
    const record = state.attempts.filter(item=>item.subject===subject&&item.score>=7).at(-1);
    if (!record) return;
    const popup = window.open("", "_blank");
    if (!popup) { showToast("Permita a abertura da janela para imprimir o certificado."); return; }
    const doc = popup.document;
    doc.documentElement.lang = "pt-BR";
    doc.title = `Certificado interno · ${subject}`;
    const style = doc.createElement("style");
    style.textContent = "body{font-family:Georgia,serif;color:#4b293d;background:#fbf8f2;text-align:center;padding:8vh 8vw}main{border:3px double #b38b52;padding:6vh 5vw;max-width:900px;margin:auto}h1{font-size:38px}p{line-height:1.8}.note{font:14px Arial;color:#665a5e}";
    doc.head.append(style);
    const main = doc.createElement("main");
    const addLine = (text, tag = "p", className = "") => {
      const element = doc.createElement(tag);
      element.textContent = text;
      if (className) element.className = className;
      main.append(element);
    };
    addLine("✦ THE HUMAN ACADEMY ✦");
    addLine("RECONHECIMENTO DE APRENDIZAGEM");
    addLine("Certificado de conclusão de disciplina","h1");
    addLine(`Concedido a ${state.profile.academicName||"Senhorita"}`);
    addLine(`pela conclusão da unidade introdutória de ${subject}, com resultado ${record.score.toFixed(1).replace(".",",")} / 10.`);
    addLine(`Data de conclusão: ${new Date(record.date).toLocaleDateString("pt-BR")} · Código de verificação: THA-${hashCode(`${subject}-${record.date}`)}`);
    addLine("Reconhecimento interno de aprendizagem. Não constitui diploma universitário oficial nem título reconhecido pelo MEC.","p","note");
    doc.body.append(main);
    setTimeout(() => popup.print(), 250);
  }
  function updateRecord(collection, id, key, value) {
    const item = state[collection].find(entry=>entry.id===id);
    if (!item) return;
    item[key] = value;
    persist();
  }
  document.addEventListener("click", event => {
    const button = event.target.closest("button,[data-nav]");
    if (!button) return;
    if (button.dataset.nav) { historyStack=[]; setPage({name:button.dataset.nav},false); return; }
    if (button.dataset.page) { setPage({name:button.dataset.page}); return; }
    const action = button.dataset.action;
    if (!action) return;
    if (action === "back") return goBack();
    if (action === "search-faculties") {
      const results = document.getElementById("faculty-results");
      if (results) results.innerHTML = facultyCards(findFaculty(document.getElementById("faculty-search")?.value||""));
    } else if (action === "open-faculty") setPage({name:"faculdade",id:button.dataset.id});
    else if (action === "open-subject") {
      const subject = button.dataset.subject;
      progressFor(subject).known = true;
      persist();
      setPage({name:"disciplina",subject});
    } else if (action === "start-quiz") startQuiz(button.dataset.subject);
    else if (action === "answer-quiz") {
      const question = [
        {answer:contentFor(page.subject).answer},
        {answer:0},
        {answer:0}
      ][quizIndex];
      quizSelected = Number(button.dataset.index);
      quizAnswered = true;
      if (quizSelected === question.answer) quizCorrect += 1;
      render();
    } else if (action === "next-question") {
      quizIndex += 1;
      quizSelected = -1;
      quizAnswered = false;
      quizIndex = chosen;
      render();
    } else if (action === "finish-quiz") registerResult(button.dataset.subject,button.dataset.score);
    else if (action === "mastery") {
      const item = progressFor(button.dataset.subject);
      item[button.dataset.key] = !item[button.dataset.key];
      persist();
      render();
    } else if (action === "open-teacher") setPage({name:"docente",id:button.dataset.id});
    else if (action === "open-council") setPage({name:"conselho"});
    else if (action === "encyclopedia-article") setPage({name:"enciclopedia",id:button.dataset.id});
    else if (action === "museum-exhibit") setPage({name:"museu",id:button.dataset.id});
    else if (action === "show-lab-answer") {
      const answer = document.getElementById("lab-answer");
      answer?.classList.toggle("hide");
      button.textContent = answer?.classList.contains("hide") ? "Revelar reflexão" : "Ocultar reflexão";
    } else if (action === "reveal-language") {
      page.revealed = !page.revealed;
      render();
    } else if (action === "next-language") {
      page.cardIndex = ((page.cardIndex||0)+1)%languageCards.length;
      page.revealed = false;
      render();
    } else if (action === "mark-language") {
      state.languageKnown = state.languageKnown.includes(button.dataset.id) ? state.languageKnown.filter(id=>id!==button.dataset.id) : [...state.languageKnown,button.dataset.id];
      persist();
      page.revealed = true;
      render();
    } else if (action === "remove-reminder") {
      state.reminders = state.reminders.filter(item=>item.id!==button.dataset.id);
      persist(); render(); showToast("Lembrete removido.");
    }
    else if (action === "show-history") setPage({name:"historico"});
    else if (action === "export-data") {
      const file = new Blob([JSON.stringify(state,null,2)],{type:"application/json"});
      const url = URL.createObjectURL(file);
      const link = document.createElement("a");
      link.href=url; link.download="the-human-academy-dados.json"; link.click();
      URL.revokeObjectURL(url);
      showToast("Arquivo de dados exportado.");
    } else if (action === "remove-book") {
      state.books = state.books.filter(item=>item.id!==button.dataset.id); persist(); render(); showToast("Material removido.");
    } else if (action === "remove-file") {
      state.attachments = state.attachments.filter(item=>item.id!==button.dataset.id); persist(); render(); showToast("Arquivo removido.");
    } else if (action === "remove-project") {
      state.projects = state.projects.filter(item=>item.id!==button.dataset.id); persist(); render(); showToast("Projeto removido.");
    } else if (action === "print-certificate") printCertificate(button.dataset.subject);
  });
  document.addEventListener("submit", event => {
    event.preventDefault();
    if (event.target.id === "book-form") createBook(event.target);
    else if (event.target.id === "project-form") createProject(event.target);
    else if (event.target.id === "idea-form") {
      const values = new FormData(event.target);
      state.ideas.unshift({id:safeId(),text:String(values.get("idea")||"").trim(),date:new Date().toISOString()});
      persist(); render(); showToast("Ideia registrada no laboratório.");
    } else if (event.target.id === "reminder-form") {
      const values = new FormData(event.target);
      state.reminders.push({id:safeId(),title:String(values.get("title")||"").trim(),date:String(values.get("date")||"")});
      persist(); render(); showToast("Lembrete adicionado à sua agenda.");
    } else if (event.target.id === "profile-form") {
      const values = new FormData(event.target);
      state.profile.academicName = String(values.get("academicName")||"Senhorita").trim() || "Senhorita";
      persist(); render(); showToast("Perfil atualizado.");
    }
  });
  document.addEventListener("change", event => {
    const target = event.target;
    if (target.id === "import-file" && target.files?.[0]) {
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const imported = JSON.parse(String(reader.result));
          if (imported.version !== 1 || !Array.isArray(imported.attempts) || !Array.isArray(imported.books) || !Array.isArray(imported.projects)) throw new Error("Formato incompatível");
          const records = [...imported.attempts,...imported.books,...imported.projects,...(imported.ideas||[]),...(imported.reminders||[]),...(imported.attachments||[])];
          if (records.some(record=>!record || typeof record.id!=="string" || !/^[a-zA-Z0-9-]{1,80}$/.test(record.id))) throw new Error("Identificador de registro inválido");
          if ((imported.attachments||[]).some(file=>typeof file.dataUrl!=="string" || file.dataUrl.length>1400000 || !/^data:(application\/pdf|text\/plain|text\/markdown|application\/msword|application\/vnd\.openxmlformats-officedocument\.wordprocessingml\.document);base64,[A-Za-z0-9+/=]+$/.test(file.dataUrl))) throw new Error("Arquivo anexado inválido");
          const merged = {...freshState(),...imported,profile:{...freshState().profile,...(imported.profile||{})}};
          state=merged;
          if (!persist()) return;
          render(); showToast("Dados importados com sucesso.");
        } catch (error) {
          showToast("Arquivo inválido ou incompatível. Seus dados atuais foram mantidos.");
          console.error("Falha ao importar dados.",error);
        }
      };
      reader.onerror = () => showToast("Não foi possível ler o arquivo selecionado.");
      reader.readAsText(target.files[0]);
    } else if (target.id === "book-file" && target.files?.[0]) {
      const file = target.files[0];
      if (file.size > 1024*1024) { target.value=""; showToast("Escolha um arquivo com até 1 MB."); return; }
      const extension = file.name.split(".").pop().toLowerCase();
      const allowedTypes = {
        pdf:"application/pdf", txt:"text/plain", md:"text/markdown", doc:"application/msword",
        docx:"application/vnd.openxmlformats-officedocument.wordprocessingml.document"
      };
      if (!allowedTypes[extension]) { target.value=""; showToast("Formato não permitido. Use PDF, TXT, MD, DOC ou DOCX."); return; }
      const reader = new FileReader();
      reader.onload = () => {
        state.attachments.push({id:safeId(),name:file.name,size:file.size,type:file.type,dataUrl:String(reader.result)});
        if (persist()) { render(); showToast("Arquivo salvo localmente na biblioteca."); }
      };
      reader.onerror = () => showToast("Não foi possível ler o arquivo.");
      reader.readAsDataURL(new Blob([file],{type:allowedTypes[extension]}));
    } else if (target.dataset.action === "book-status") {
      updateRecord("books",target.dataset.id,"status",target.value);
      showToast("Situação de leitura atualizada.");
    } else if (target.dataset.action === "book-page") {
      updateRecord("books",target.dataset.id,"page",Math.max(0,Number(target.value)||0));
      showToast("Progresso de leitura salvo.");
    } else if (target.dataset.action === "project-status") updateRecord("projects",target.dataset.id,"status",target.value);
    else if (target.dataset.action === "project-due") updateRecord("projects",target.dataset.id,"due",target.value);
  });
  document.addEventListener("focusout", event => {
    const target=event.target;
    if (target.dataset.action==="book-note") updateRecord("books",target.dataset.id,"notes",target.value);
    if (target.dataset.action==="project-result") updateRecord("projects",target.dataset.id,"results",target.value);
  });
  document.addEventListener("input", event => {
    if (event.target.id !== "ph-slider") return;
    const value = Number(event.target.value);
    const classification = value < 7 ? "ácido" : value > 7 ? "básico" : "neutro";
    const qualifier = value < 7 ? "mais ácido conforme o valor diminui" : value > 7 ? "mais básico conforme o valor aumenta" : "neutro (aproximação)";
    const output = document.getElementById("ph-output");
    if (output) output.textContent = `${value.toLocaleString("pt-BR",{minimumFractionDigits:1,maximumFractionDigits:1})} — ${classification}; ${qualifier}`;
  });
  document.addEventListener("keydown", event => {
    if (event.target.id === "faculty-search" && event.key === "Enter") {
      event.preventDefault();
      document.querySelector('[data-action="search-faculties"]')?.click();
    }
  });
  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch(error => console.error("Não foi possível registrar o service worker.",error));
    });
  }
  render();
})();
