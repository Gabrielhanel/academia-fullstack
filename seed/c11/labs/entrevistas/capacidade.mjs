// Estimativa de capacidade (back-of-the-envelope) para um encurtador de URLs hipotético. Premissas EXPLÍCITAS; é aritmética, não medição de sistema real.
const P = { novasPorMes: 100e6, razaoLeituraEscrita: 100, bytesPorRegistro: 500, anosRetencao: 5, picoSobreMedia: 3, bytesPorRespostaHttp: 800 };
const seg = 30 * 24 * 3600;
const escritasQps = P.novasPorMes / seg;
const leiturasQps = escritasQps * P.razaoLeituraEscrita;
const registros = P.novasPorMes * 12 * P.anosRetencao;
const armazenamentoTB = registros * P.bytesPorRegistro / 1e12;
const picoLeitura = leiturasQps * P.picoSobreMedia;
const larguraMbps = picoLeitura * P.bytesPorRespostaHttp * 8 / 1e6;
const f = (x, d = 1) => Number(x.toFixed(d));
console.log('premissas', JSON.stringify(P));
console.log('escritas/s (média):', f(escritasQps), '| leituras/s (média):', f(leiturasQps), '| leituras/s (pico):', f(picoLeitura));
console.log('registros em', P.anosRetencao, 'anos:', registros.toExponential(2), '| armazenamento:', f(armazenamentoTB, 2), 'TB (sem réplicas nem índices)');
console.log('banda de saída no pico:', f(larguraMbps), 'Mbps');
// quantos caracteres base62 para 6e9 registros?
const base62 = (n) => Math.ceil(Math.log(n) / Math.log(62));
console.log('caracteres base62 para', registros.toExponential(2), 'registros:', base62(registros), '(62^7 =', (62 ** 7).toExponential(2) + ')');
