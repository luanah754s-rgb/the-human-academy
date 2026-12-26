/* Conteúdo acadêmico local e extensível. Professores e formações são ficcionais. */
window.ACADEMY_DATA = (() => {
  const raw = [
    ["Ciências Naturais","Estuda os fenômenos naturais e os princípios que explicam o universo.","Biologia Geral;Biologia Celular;Genética;Microbiologia;Botânica;Zoologia;Ecologia;Evolução;Anatomia Comparada;Física Clássica;Física Moderna;Química Geral;Química Orgânica;Química Inorgânica;Bioquímica;Astronomia;Astrofísica;Geologia;Paleontologia;Ciências Ambientais"],
    ["Matemática e Ciências Formais","Desenvolve raciocínio lógico, abstração e pensamento matemático.","Aritmética;Álgebra;Geometria;Trigonometria;Pré-Cálculo;Cálculo Diferencial;Cálculo Integral;Matemática Discreta;Teoria dos Números;Lógica Matemática;Probabilidade;Estatística;Combinatória;Álgebra Linear;Matemática Aplicada"],
    ["Medicina e Ciências da Saúde","Investiga o corpo humano, as doenças, a prevenção e a saúde.","Anatomia Humana;Fisiologia Humana;Histologia;Embriologia;Patologia Geral;Imunologia;Epidemiologia;Saúde Pública;Primeiros Socorros;Nutrição Humana;Farmacologia Geral;Neurociência;Microbiologia Médica;Parasitologia;Genética Médica;Saúde da Mulher;Saúde Mental;Medicina Preventiva;Bioética"],
    ["Farmácia e Ciências Farmacêuticas","Dedica-se especialmente ao estudo dos medicamentos e de seu uso seguro.","Introdução à Farmácia;Química Farmacêutica;Farmacognosia;Farmacologia;Farmacocinética;Farmacodinâmica;Toxicologia;Tecnologia Farmacêutica;Farmacotécnica;Análises Clínicas;Controle de Qualidade;Microbiologia Farmacêutica;Fitoterapia;Interações Medicamentosas;Farmácia Clínica;Legislação Farmacêutica;Desenvolvimento de Medicamentos;Biotecnologia Farmacêutica"],
    ["Filosofia e Humanidades","Investiga ideias, argumentos, valores e modos de compreender a experiência humana.","Filosofia Antiga;Filosofia Medieval;Filosofia Moderna;Filosofia Contemporânea;Ética;Metafísica;Epistemologia;Lógica;Filosofia da Ciência;Filosofia Política;Estética;História das Ideias;Teologia;Filosofia da Religião;Pensamento Crítico"],
    ["História, Geografia e Arqueologia","Estuda sociedades, territórios e vestígios humanos em diferentes tempos e espaços.","História Antiga;História Medieval;História Moderna;História Contemporânea;História do Brasil;História da América;História da Ásia;História da África;História Europeia;História das Religiões;Arqueologia;Pré-História;Geografia Física;Geografia Humana;Geopolítica;Cartografia;Demografia"],
    ["Psicologia e Ciências Sociais","Compreende pessoas, grupos, instituições e as relações que constituem a vida social.","Psicologia Geral;Psicologia Cognitiva;Psicologia do Desenvolvimento;Psicologia Social;Psicologia da Personalidade;Neuropsicologia;Psicologia Experimental;Sociologia;Antropologia;Ciência Política;Relações Internacionais;Comunicação Social;Criminologia;Estudos de Gênero;Comportamento Humano"],
    ["Direito e Ciências Jurídicas","Apresenta sistemas jurídicos, instituições, direitos e formas de organização da vida coletiva.","Introdução ao Direito;Direito Constitucional;Direito Civil;Direito Penal;Direito do Trabalho;Direito Administrativo;Direito do Consumidor;Direito Empresarial;Direito Internacional;Direito Ambiental;Direitos Humanos;Direito Digital;Filosofia do Direito;Sociologia Jurídica;Processo Civil;Processo Penal"],
    ["Linguagem e Idiomas","Explora a linguagem, a comunicação, a literatura e o aprendizado de idiomas.","Gramática da Língua Portuguesa;Redação;Interpretação de Texto;Linguística;Fonética e Fonologia;Semântica;Literatura Brasileira;Literatura Portuguesa;Literatura Mundial;Inglês;Japonês;Coreano;Francês;Espanhol;Alemão;Tradução;Escrita Criativa;Oratória"],
    ["Artes, Design e Cultura","Investiga práticas artísticas e visuais, seus contextos e suas formas de expressão.","História da Arte;Desenho Artístico;Pintura;Escultura;Fotografia;Design Gráfico;Design de Interiores;Moda;História da Moda;Cinema;Roteiro;Música;Teoria Musical;Dança;Teatro;Arquitetura;Estética e Cultura Visual"],
    ["Tecnologia, Computação e Engenharia","Cria e analisa sistemas computacionais, artefatos e soluções de engenharia.","Fundamentos da Computação;Lógica de Programação;Python;JavaScript;Desenvolvimento Web;Desenvolvimento de Aplicativos;Estruturas de Dados;Banco de Dados;Inteligência Artificial;Aprendizado de Máquina;Robótica;Cibersegurança;Redes de Computadores;Engenharia de Software;Eletrônica;Engenharia Mecânica;Engenharia Civil;Engenharia Elétrica;Engenharia Ambiental"],
    ["Economia, Administração e Negócios","Estuda decisões, organizações, mercados e a gestão responsável de recursos.","Economia Geral;Microeconomia;Macroeconomia;Economia Internacional;Educação Financeira;Contabilidade;Administração;Gestão Empresarial;Empreendedorismo;Marketing;Gestão de Pessoas;Mercado Financeiro;Investimentos;Finanças Corporativas;Estatística Econômica;Comércio Internacional"],
    ["Agricultura, Veterinária e Meio Ambiente","Aborda produção de alimentos, saúde animal e manejo sustentável dos ecossistemas.","Agronomia;Ciência do Solo;Botânica Aplicada;Horticultura;Silvicultura;Agroecologia;Zootecnia;Medicina Veterinária;Anatomia Animal;Fisiologia Animal;Ecologia Aplicada;Conservação Ambiental;Recursos Hídricos;Sustentabilidade;Biodiversidade"],
    ["Educação e Desenvolvimento Humano","Estuda processos de ensino, aprendizagem e desenvolvimento ao longo da vida.","Pedagogia;Didática;Psicologia da Educação;Filosofia da Educação;História da Educação;Sociologia da Educação;Educação Inclusiva;Alfabetização;Metodologias de Ensino;Avaliação Educacional;Educação Digital;Neuroeducação"],
    ["Desenvolvimento Pessoal, Feminilidade e Autocuidado","Promove autonomia, bem-estar, autoconhecimento e habilidades para a vida cotidiana.","Autoconhecimento;Inteligência Emocional;Autoestima;Comunicação Assertiva;Etiqueta Social;Postura e Linguagem Corporal;Imagem Pessoal;Cuidados com a Pele;Cuidados com os Cabelos;Maquiagem;Estilo Pessoal;Saúde e Bem-Estar;Hábitos e Comportamento;Desenvolvimento de Confiança;Planejamento de Carreira"],
    ["Vida Prática, Segurança e Habilidades Manuais","Desenvolve competências práticas, criatividade e segurança para o cotidiano.","Culinária;Nutrição Culinária;Administração Doméstica;Organização Residencial;Costura;Bordado;Crochê;Jardinagem;Desenho Manual;Artesanato;Marcenaria Básica;Primeiros Socorros;Segurança Pessoal;Defesa Pessoal;Prevenção de Acidentes;Educação no Trânsito;Direitos do Consumidor;Documentação e Serviços Públicos"]
  ];
  const faculties = raw.map(([name, description, subjects], i) => ({
    id: `fac-${String(i + 1).padStart(2, "0")}`, number: String(i + 1).padStart(2, "0"),
    name: `Faculdade de ${name}`, shortName: name, description,
    department: `Departamento de ${name}`, subjects: subjects.split(";")
  }));
  const teachers = [
    ["Dra. Helena Vasconcelos","Farmacologia Geral","Rigosa, observadora e respeitosa. Não aceita respostas vagas.","Fundamentos, mecanismos, conexões e aplicações clínicas.","Doutorado fictício em Farmacologia Experimental","HV"],
    ["Prof. Gabriel Monteiro","Química Orgânica","Lógico, paciente e bem-humorado com discrição.","Estruturas, reações e mecanismos por desafios progressivos.","Doutorado fictício em Química Orgânica","GM"],
    ["Prof.ª Beatriz Alencar","Filosofia","Reflexiva e intelectualmente provocadora.","Construção de argumentos e exame de pressupostos.","Doutorado fictício em Filosofia","BA"],
    ["Prof. Augusto Valença","História","Narrativo, atento a documentos e contextos.","Acontecimentos, fontes primárias e comparação histórica.","Doutorado fictício em História Social","AV"],
    ["Prof.ª Yumi Takahashi","Japonês","Gentil, minuciosa e organizada.","Gramática, vocabulário, escrita e contexto cultural.","Formação fictícia em Linguística Japonesa","YT"],
    ["Prof.ª Clara Whitmore","Matemática","Sistemática, paciente e lógica.","Verificação de fundamentos antes de avançar.","Doutorado fictício em Matemática","CW"],
    ["Dra. Sofia Mendes","Psicologia","Empática, observadora e científica.","Distingue evidências, teorias e interpretações.","Doutorado fictício em Psicologia Experimental","SM"],
    ["Prof. Leonardo Costa","Programação","Prático, criativo e exigente.","Aprender construindo projetos e analisando erros.","Mestrado fictício em Engenharia de Software","LC"],
    ["Dra. Marina Duarte","Anatomia Humana","Precisa, cuidadosa e visual.","Organização por sistemas, estruturas e relações espaciais.","Doutorado fictício em Anatomia","MD"],
    ["Prof. Henrique Azevedo","Fisiologia Humana","Calmo, integrado e orientado a mecanismos.","Do nível celular aos sistemas e à homeostase.","Doutorado fictício em Fisiologia","HA"],
    ["Dra. Elisa Nogueira","Genética","Curiosa, rigorosa e clara sobre limites de evidência.","Genes, expressão, herança e variação com exemplos.","Doutorado fictício em Genética Molecular","EN"],
    ["Prof. Rafael Campos","Microbiologia","Investigativo e atento à biossegurança.","Organismos, evidências laboratoriais e aplicações.","Doutorado fictício em Microbiologia","RC"],
    ["Prof.ª Min Seo","Coreano","Acolhedora, metódica e sensível a nuances.","Hangul, pronúncia, gramática e uso cotidiano.","Formação fictícia em Língua Coreana","MS"],
    ["Prof.ª Isabela Rocha","Gramática da Língua Portuguesa","Atenta à clareza e às escolhas de linguagem.","Exemplos reais, análise e reescrita contextualizada.","Mestrado fictício em Linguística Aplicada","IR"],
    ["Prof.ª Olívia Sampaio","Artes, Design e Cultura","Sensível às formas visuais, curiosa e aberta à experimentação.","Leitura de obras, contexto cultural e prática criativa com reflexão crítica.","Formação fictícia em História da Arte e Design","OS"],
    ["Prof. Thiago Menezes","Economia, Administração e Negócios","Analítico, pragmático e atento às consequências das decisões.","Conceitos econômicos, exemplos cotidianos e análise de cenários.","Doutorado fictício em Economia Aplicada","TM"],
    ["Dra. Luiza Andrade","Agricultura, Veterinária e Meio Ambiente","Sistêmica, observadora e comprometida com sustentabilidade.","Relações entre organismos, território, produção e conservação.","Doutorado fictício em Ciências Ambientais","LA"],
    ["Prof.ª Renata Lins","Educação e Desenvolvimento Humano","Acolhedora, inclusiva e reflexiva sobre como as pessoas aprendem.","Teorias educacionais, desenho de atividades e avaliação formativa.","Doutorado fictício em Educação","RL"],
    ["Prof.ª Camila Amaral","Desenvolvimento Pessoal e Vida Prática","Prática, respeitosa e orientada à autonomia e segurança.","Aprendizagem por etapas, escolhas conscientes e aplicação cotidiana.","Formação fictícia em Educação para a Vida","CA"]
  ].map(([name, subject, style, method, education, initials], i) => ({
    id: `doc-${i + 1}`, name, subject, style, method, education, initials,
    fictional: true,
    welcome: `Olá! Sou ${name}. Nesta sala você encontrará materiais e atividades de ${subject}, organizados para estudar com autonomia e pensamento crítico.`
  }));
  const lesson = {
    title: "Como construir conhecimento com rigor",
    intro: "Uma boa aprendizagem começa por perguntas claras, conceitos definidos e atenção às evidências disponíveis.",
    explanation: "Estudar não é apenas memorizar informações. É relacionar ideias, verificar como uma afirmação foi sustentada e reconhecer o que ainda não sabemos. Uma explicação confiável distingue observação, interpretação e incerteza.",
    example: "Ao ler um estudo, identifique primeiro a pergunta investigada, depois o método e os resultados observados. Só então avalie se a conclusão é compatível com as evidências.",
    practice: "Escolha uma afirmação de um material de estudo. Anote: o que é observado, o que é interpretação e qual informação ainda seria necessária para ter mais segurança.",
    connections: "Esse método aproxima ciências naturais, história, filosofia, saúde e análise de fontes: em cada área, a qualidade da conclusão depende da relação entre pergunta e evidência.",
    exercise: "Qual atitude fortalece uma conclusão acadêmica?",
    options: ["Distinguir evidências de interpretações e indicar incertezas.", "Tratar toda explicação publicada como definitiva.", "Ignorar o método e escolher a resposta mais convincente."],
    answer: 0,
    source: "National Academies of Sciences, Engineering, and Medicine. (2018). How People Learn II: Learners, Contexts, and Cultures. National Academies Press. https://doi.org/10.17226/24783",
    note: "Conteúdo introdutório de alfabetização científica. A aplicação a uma disciplina específica exige consultar fontes próprias da área."
  };
  return { faculties, teachers, lesson };
})();
