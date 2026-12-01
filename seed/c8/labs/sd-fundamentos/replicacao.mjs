// C8.8 — Replicação, quórum, CAP e PACELC por simulação (semente fixa): leituras velhas, perda no failover e comportamento de CP x AP numa partição de rede.
const L = (...a) => console.log(...a); const f = (n, d = 1) => n.toFixed(d);
const prng = (s) => () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);

L('== 1) Quórum com N=3 réplicas: a escrita chega a W réplicas escolhidas ao acaso (as demais ficam atrasadas); a leitura consulta R réplicas ao acaso e devolve a versão mais nova');
{
  const r = prng(5); const N = 3; let velhas = {};
  for (const [W, R] of [[1, 1], [1, 2], [2, 1], [2, 2], [3, 1], [1, 3]]) {
    let v = 0; const tent = 200000;
    for (let k = 0; k < tent; k++) {
      const rep = [0, 0, 0]; const ordem = (n) => { const a = [0, 1, 2]; for (let i = 2; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, n); };
      for (const i of ordem(W)) rep[i] = 1;                 // escrita da versão 1 em W réplicas
      const lido = Math.max(...ordem(R).map((i) => rep[i])); if (lido !== 1) v++;
    }
    L(`  W=${W} R=${R} (R+W ${R + W > N ? '>' : '≤'} N): leituras velhas ${f(v / tent * 100, 2).padStart(6)}%`);
  }
}
L('\n== 2) Replicação assíncrona e failover (cálculo: taxa de escrita × atraso): o primário confirma antes de replicar; ele cai e uma réplica é promovida');
{
  const r = prng(9); const tent = 100000;
  for (const [nome, atrasoMs, escritasPorSeg] of [['atraso de replicação 5 ms, 1.000 escritas/s', 5, 1000], ['atraso de 50 ms, 1.000 escritas/s', 50, 1000], ['atraso de 50 ms, 10.000 escritas/s', 50, 10000], ['replicação síncrona (atraso 0 na confirmação)', 0, 10000]]) {
    let perdidas = 0; for (let k = 0; k < tent; k++) { const noAr = escritasPorSeg * (atrasoMs / 1000); perdidas += noAr * (0.5 + r()); }   // escritas confirmadas ainda não replicadas, em média
    L(`  ${nome.padEnd(48)} escritas confirmadas e perdidas no failover: ${f(perdidas / tent, 1)} em média`);
  }
}
L('\n== 3) CAP numa partição de rede (modelo determinístico simples, não um protocolo real): 3 nós (A, B com o cliente 1 | C com o cliente 2); 1.000 escritas e 1.000 leituras durante a partição');
{
  const sis = (nome, politica) => { let ok = 0, rec = 0, velhas = 0; const dado = { A: 0, B: 0, C: 0 };
    for (let i = 1; i <= 1000; i++) {
      // cliente 2 (lado de C, minoria) escreve e depois cliente 1 (lado de A,B, maioria) lê
      if (politica === 'CP') { rec++; /* C não tem quórum: recusa */ } else { dado.C = i; ok++; }
      if (politica === 'CP') { ok++; dado.A = dado.B = i; } else { dado.A = dado.B = Math.max(dado.A, i - 1); }   // AP: lado maior não vê as escritas de C
      if (politica === 'AP' && dado.A < dado.C) velhas++;
    }
    L(`  ${nome.padEnd(30)} escritas aceitas pelo lado minoritário: ${String(politica === 'CP' ? 0 : 1000).padStart(4)} · recusadas: ${String(rec).padStart(4)} · leituras do lado da maioria desatualizadas: ${String(velhas).padStart(4)}`); };
  sis('CP (quórum de maioria)', 'CP'); sis('AP (aceita em qualquer lado)', 'AP');
}
L('\n== 4) PACELC sem partição (modelo de latência): latência de escrita com réplicas em outras regiões (RTT simulado: mesma zona 0,5 ms; outra zona 2 ms; outra região 70 ms)');
for (const [nome, rtts] of [['assíncrona (confirma no líder)', []], ['síncrona em 1 réplica da mesma zona', [0.5]], ['síncrona em 1 réplica de outra zona', [2]], ['quórum de 2 de 3 (zonas diferentes)', [2, 2]], ['síncrona em outra região', [70]]]) L(`  ${nome.padEnd(40)} latência de escrita ≈ ${f(0.3 + (rtts.length ? (rtts.length === 2 ? Math.min(...rtts) : rtts[0]) : 0), 1)} ms (0,3 ms de escrita local + o RTT que precisa esperar)`);
