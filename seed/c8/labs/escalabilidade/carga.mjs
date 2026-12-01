// Gerador de carga em laço fechado: C clientes enviam requisições uma após a outra por DURACAO ms.
import http from 'node:http';
export function carga({ porta, caminho, concorrencia, duracaoMs, aquecimentoMs = 300 }) {
  const agente = new http.Agent({ keepAlive: true, maxSockets: concorrencia });
  const lat = []; let erros = 0, fim = false; const t0 = Date.now();
  const um = () => new Promise((res) => { const t = process.hrtime.bigint(); http.get({ host: '127.0.0.1', port: porta, path: caminho, agent: agente }, (r) => { r.resume(); r.on('end', () => { if (Date.now() - t0 > aquecimentoMs && Date.now() - t0 <= duracaoMs) lat.push(Number(process.hrtime.bigint() - t) / 1e6); res(); }); }).on('error', () => { erros++; res(); }); });
  const cliente = async () => { while (!fim) await um(); };
  return new Promise((res) => { const cs = Array.from({ length: concorrencia }, cliente); setTimeout(async () => { fim = true; await Promise.all(cs); agente.destroy(); const s = [...lat].sort((a, b) => a - b); const q = (p) => s[Math.min(s.length - 1, Math.floor(s.length * p))];
    res({ rps: lat.length / ((duracaoMs - aquecimentoMs) / 1000), p50: q(0.5), p99: q(0.99), erros, n: lat.length }); }, duracaoMs); });
}
