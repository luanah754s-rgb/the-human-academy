# THE HUMAN ACADEMY

Uma universidade digital em português brasileiro, pensada como espaço pessoal de aprendizagem, biblioteca, enciclopédia introdutória e centro de pesquisas. O conteúdo desta primeira versão é local e não requer conta.

> **Privacidade:** progresso, notas, livros, arquivos, perfil, ideias e projetos permanecem no armazenamento do navegador (`localStorage`) deste dispositivo. Nada é enviado a uma API. Exporte seus dados regularmente para ter uma cópia de segurança. Limpar os dados do navegador remove o acervo local.

## Executar e publicar

O projeto é uma aplicação estática, sem dependências de build ou servidor de aplicação. Abra `index.html` para explorar o conteúdo básico; service workers e instalação PWA requerem HTTPS ou `localhost`. No GitHub Pages, a distribuição é servida diretamente da raiz da branch `main`.

- `index.html`: estrutura e pontos de entrada.
- `styles.css`: identidade visual responsiva, acessibilidade e movimento reduzido.
- `data.js`: catálogo de faculdades, disciplinas, conteúdo introdutório e fichas ficcionais.
- `app.js`: navegação, avaliações, histórico, biblioteca, projetos e persistência local.
- `manifest.webmanifest`, `sw.js`, `icons/`: instalação PWA e cache do shell para uso offline após a primeira visita.

Não há imagens de pessoas reais. Retratos docentes são monogramas ilustrados por CSS; fontes serifada e sans-serif são carregadas do Google Fonts quando há internet e têm fontes alternativas locais.

## Arquitetura e modelo dos dados

A hierarquia acadêmica planejada é `Universidade → Faculdade → Departamento → Disciplina → Curso → Módulo → Aula`. O catálogo inicial descreve as 16 faculdades e suas disciplinas em `data.js`. A interface deriva páginas e relações do catálogo; adicionar uma faculdade ou disciplina é uma alteração de conteúdo, sem reconstruir o shell da aplicação. Uma mesma disciplina pode futuramente referenciar mais de uma trilha por identificador estável, sem duplicar as unidades de conteúdo.

O registro é versionado (`tha-academic-record-v1`) e salvo no `localStorage`:

```text
{
  version: 1,
  profile: { academicName },
  progress: { [disciplina]: { known, understood, retained, applied, lessonDone } },
  attempts: [{ id, subject, score, date, attemptNo }],
  books: [{ id, title, author, collection, status, page, notes, date }],
  attachments: [{ id, name, size, type, dataUrl }],
  projects: [{
    id, title, category, area, description, question, hypothesis,
    references, tasks, results, status, due, date
  }],
  ideas: [{ id, text, date }],
  reminders: [{ id, title, date }],
  languageKnown: [cardId]
}
```

O progresso conceitual usa quatro dimensões independentes. Nota de avaliação não marca automaticamente conhecimento como retido ou aplicado. Importação valida o formato e exportação produz JSON; mantenha arquivos exportados em local seguro. Arquivos pessoais da biblioteca são limitados a 1 MB cada nesta versão por serem guardados junto aos dados locais.

### Avaliações e certificados

Cada avaliação mantém sua própria tentativa. As faixas são: 0–4,9 reprovada; 5–6,9 recuperação; 7–8,9 aprovada; 9–10 excelente desempenho. A avaliação introdutória atual contém três questões e registra a pontuação proporcional; é possível tentar novamente, sem apagar tentativas anteriores. Uma conclusão com nota igual ou superior a 7 gera um certificado interno imprimível, claramente identificado como não oficial e não reconhecido pelo MEC. Certificados de cursos, carga horária verificada e autenticação externa ainda não estão implementados.

## Transparência sobre conteúdo e IA

As fichas dos docentes são personagens e formações **fictícias**, identificadas em todas as telas pertinentes. As atividades, correções e o Conselho Acadêmico são textos escritos no aplicativo; não existe conversa simulada. Esta versão não chama nenhum modelo de IA.

O ponto de integração futuro é a camada de contexto em `app.js`. Uma implementação real deve chamar um backend autenticado, nunca expor chave de API no site estático, limitar o contexto ao necessário e permitir autorização/revogação. Respostas sobre arquivos precisam citar trechos e páginas efetivamente recuperados, distinguindo fonte de explicação do assistente.

## Áreas funcionais desta versão

- **Início:** saudação local, retomar a última disciplina, resumo verdadeiro do progresso e acesso à biblioteca e pesquisa.
- **Campus:** 16 faculdades, departamento, catálogo pesquisável e página de disciplina.
- **Estudar:** aulas introdutórias em sete etapas, avaliação com correção, recuperação e histórico.
- **IA:** sala dos professores ficcionais, fichas e síntese multidisciplinar sem alegar interação real com IA.
- **Perfil:** nome acadêmico editável, histórico, certificados internos e importar/exportar JSON.
- **Biblioteca:** acervo pessoal, estado de leitura, página lida, notas, PDF/documento local; links externos para acervos abertos. A aplicação não redistribui livros.
- **Centro de Pesquisas:** criação e acompanhamento de projetos, perguntas, hipóteses, referências, tarefas, prazos, resultados e laboratório de ideias.
- **Enciclopédia:** pequenos artigos com fato, interpretação, incerteza e fonte identificados.
- **Laboratórios:** simulador didático de pH e atividade sobre associação versus causalidade.
- **Idiomas e Museu:** cartões locais de japonês, coreano e português e exposição textual com referências.
- **Agenda:** lembretes de estudo criados pela própria estudante.
- **PWA:** manifesto, ícones PNG de 192/512 e cache offline do shell.

Sem progresso, livros, projetos, notas ou certificados pré-preenchidos. O conteúdo introdutório de farmacologia, química orgânica e argumentação filosófica inclui referências; as demais disciplinas usam uma aula de alfabetização acadêmica compartilhada, explicitamente introdutória.

## Roadmap

### Próxima etapa — estrutura curricular
- Identificadores persistentes para cursos, módulos, aulas e pré-requisitos.
- Ementa, objetivos, programa, leituras, exercícios, avaliações e projetos próprios para cada disciplina.
- Matrizes curriculares configuráveis, disciplinas compartilhadas entre trilhas e importação de novos catálogos.
- Mais docentes por nível, com fichas, materiais revisados e histórico de aulas.

### Avaliação e trajetória
- Questões variadas (múltipla escolha, V/F, associação, interpretação e discursivas), rubricas e correções detalhadas.
- Práticas, estudos de caso, trabalhos, projetos avaliados e avaliações orais orientadas.
- Recuperação com múltiplas tentativas, relatórios temporais e gráficos por faculdade, curso e disciplina.
- Certificados de curso e excelência após critérios verificáveis; carga horária estimada e identificadores verificáveis.

### Biblioteca e pesquisa
- Estantes e coleções, favoritos, destaques com página, citações, resumos e fichamentos.
- Indexação local de documentos com referências de página; exportação/restauração de anexos maiores.
- Orientação de pesquisa, cronogramas visuais, anexos e revisão de versões de trabalhos.
- Conteúdo enciclopédico revisado, exposições de museu e laboratórios interativos com fontes abertas.

### Sala de estudos e idiomas
- Flashcards com repetição espaçada, quizzes configuráveis, revisão por domínio e exercícios.
- Trilhas graduais de japonês, coreano, português e outros idiomas, com áudio acessível opcional.
- Simuladores e desafios científicos validados para aprendizagem segura.

### IA e multiestudante
- Backend seguro para um modelo de IA com instruções por docente e autorização explícita de contexto.
- Assistente bibliotecária com recuperação de trechos e citações verificáveis.
- Contas, isolamento de dados, sincronização e papéis de estudante/administrador antes de habilitar mais estudantes.

## Acessibilidade e limites

Navegação por teclado, regiões nomeadas, contraste, controles grandes para toque, layout adaptável, sem rolagem horizontal intencional e respeito a `prefers-reduced-motion`. A persistência é local ao navegador, não sincroniza entre aparelhos e está sujeita aos limites do navegador. O catálogo não substitui aconselhamento médico, jurídico, financeiro ou profissional; cursos formais exigem revisão por especialistas.
