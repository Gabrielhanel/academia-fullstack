// Cliente RESP mínimo sobre node:net (sem dependências), usado nos laboratórios de Redis.
import net from 'node:net';
export function conectar(porta = 26379) {
  return new Promise((ok, falha) => {
    const s = net.connect(porta, '127.0.0.1'); let buf = Buffer.alloc(0); const fila = []; let push = null;
    const lerUm = (b, i) => {   // devolve [valor, próximoÍndice] ou null se incompleto
      if (i >= b.length) return null; const fim = b.indexOf('\r\n', i); if (fim < 0) return null; const t = String.fromCharCode(b[i]), l = b.toString('utf8', i + 1, fim);
      if (t === '+') return [l, fim + 2]; if (t === '-') return [new Error(l), fim + 2]; if (t === ':') return [Number(l), fim + 2];
      if (t === '$') { const n = Number(l); if (n < 0) return [null, fim + 2]; if (b.length < fim + 2 + n + 2) return null; return [b.toString('utf8', fim + 2, fim + 2 + n), fim + 2 + n + 2]; }
      if (t === '*' || t === '>') { const n = Number(l); if (n < 0) return [null, fim + 2]; const arr = []; let j = fim + 2; for (let k = 0; k < n; k++) { const r = lerUm(b, j); if (!r) return null; arr.push(r[0]); j = r[1]; } return [arr, j]; }
      if (t === '%') { const n = Number(l); const arr = []; let j = fim + 2; for (let k = 0; k < n * 2; k++) { const r = lerUm(b, j); if (!r) return null; arr.push(r[0]); j = r[1]; } return [arr, j]; }
      throw new Error('RESP desconhecido ' + t);
    };
    s.on('data', (d) => { buf = Buffer.concat([buf, d]); for (;;) { const r = lerUm(buf, 0); if (!r) break; buf = buf.subarray(r[1]); if (push && Array.isArray(r[0]) && r[0][0] === 'message') push(r[0]); else { const p = fila.shift(); if (p) (r[0] instanceof Error ? p.rej(r[0]) : p.res(r[0])); } } });
    s.on('error', falha); s.on('connect', () => ok({
      cmd: (...a) => new Promise((res, rej) => { fila.push({ res, rej }); s.write(codifica(a)); }),
      pipeline: (cmds) => { const ps = cmds.map(() => new Promise((res, rej) => fila.push({ res, rej }))); s.write(Buffer.concat(cmds.map(codifica))); return Promise.all(ps); },
      onPush: (fn) => { push = fn; }, fechar: () => s.destroy()
    }));
  });
}
const codifica = (a) => Buffer.from(`*${a.length}\r\n` + a.map((x) => `$${Buffer.byteLength(String(x))}\r\n${x}\r\n`).join(''));
