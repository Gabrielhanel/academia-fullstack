// Verificadores simples de portfólio e comunicação, executados sobre amostras sintéticas (nenhum dado real).
// 1) README de projeto: seções esperadas. 2) Mensagens de commit (Conventional Commits). 3) Legibilidade: palavras por frase. 4) Falsos amigos PT→EN em um texto.
const readmeBom = `# Gestor de Tarefas
API REST de tarefas com autenticação JWT.
## Demo
https://exemplo.dev/tarefas (usuário de teste: demo)
## Como rodar
npm install && npm test && npm start
## Decisões
- ADR 001: SQLite no início; migrar para PostgreSQL se passar de 10 mil usuários.
## Testes
18 testes (node:test), cobertura 91%.
## Limitações
Sem paginação em /tarefas.`;
const readmeRuim = `# projeto
Meu projeto legal feito em aula.`;
const secoes = [['demo', /demo|deploy|online|https?:\/\//i], ['como rodar', /como rodar|instal|npm|docker|run/i], ['decisões', /decis|adr|trade-?off/i], ['testes', /teste|test/i], ['limitações', /limita|pend|roadmap|próximos/i]];
const lintReadme = (t) => secoes.filter(([, r]) => !r.test(t)).map(([n]) => n);
console.log('README bom — seções ausentes:', JSON.stringify(lintReadme(readmeBom)));
console.log('README ruim — seções ausentes:', JSON.stringify(lintReadme(readmeRuim)));
const cc = /^(feat|fix|docs|style|refactor|perf|test|build|ci|chore|revert)(\([\w-]+\))?(!)?: .{1,72}$/;
const commits = ['feat(api): adiciona paginação em /tarefas', 'fix: corrige timeout no login', 'ajustes', 'Update README.md', 'refactor!: remove endpoint legado', 'feat: ' + 'x'.repeat(80), 'docs(readme): explica como rodar'];
const ok = commits.filter((c) => cc.test(c)); console.log('commits válidos:', ok.length + '/' + commits.length, '| inválidos:', JSON.stringify(commits.filter((c) => !cc.test(c)).map((c) => c.slice(0, 30))));
const palavrasPorFrase = (t) => { const f = t.split(/[.!?]+\s/).map((s) => s.trim()).filter(Boolean); return { frases: f.length, media: +(f.reduce((s, x) => s + x.split(/\s+/).length, 0) / f.length).toFixed(1), maior: Math.max(...f.map((x) => x.split(/\s+/).length)) }; };
const confuso = 'Considerando que a implementação atual do módulo de autenticação, que foi desenvolvida há algum tempo por uma equipe que já não está mais conosco e que utilizava uma abordagem baseada em sessões armazenadas em memória, apresenta limitações de escalabilidade quando executada em mais de uma instância, propomos a migração para tokens assinados. A migração será gradual.';
const claro = 'A autenticação atual guarda sessões em memória. Isso quebra com mais de uma instância. Propomos tokens assinados. A migração será gradual.';
console.log('texto confuso:', JSON.stringify(palavrasPorFrase(confuso)), '| texto claro:', JSON.stringify(palavrasPorFrase(claro)));
const falsos = { actually: 'na verdade (não "atualmente")', eventually: 'por fim (não "eventualmente")', pretend: 'fingir (não "pretender")', push: 'empurrar/enviar', library: 'biblioteca (não "livraria")', parents: 'pais (não "parentes")', realize: 'perceber (não "realizar")', support: 'apoiar/suportar (não "suportar" no sentido de tolerar)' };
const exemplo = 'We actually fixed the bug and eventually released the library; I realize the parents of the issue are old.';
console.log('falsos amigos no texto:', JSON.stringify(Object.keys(falsos).filter((p) => new RegExp('\\b' + p + '\\b', 'i').test(exemplo))));
