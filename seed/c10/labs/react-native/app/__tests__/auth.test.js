// Autenticação: lógica pura de tokens (decodificação e expiração). Fluxos OAuth/Keychain não executados.
const b64u = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const jwt = (payload) => b64u({ alg: 'none', typ: 'JWT' }) + '.' + b64u(payload) + '.assinatura-falsa';
function decodificar(t) { const p = t.split('.'); if (p.length !== 3) throw new Error('JWT malformado'); return JSON.parse(Buffer.from(p[1], 'base64url').toString()); }
function expirado(t, agora, margem = 30) { return decodificar(t).exp - margem <= agora; }
test('JWT: decodificar e checar expiração (sem verificar assinatura: isso é do servidor)', () => {
  const agora = 1_700_000_000; const t = jwt({ sub: 'u1', exp: agora + 60 });
  console.log('RESULTADO JWT: sub =', decodificar(t).sub, '| expira em 60 s: expirado agora?', expirado(t, agora), '| após 40 s (margem 30 s)?', expirado(t, agora + 40), '| malformado →', (() => { try { decodificar('abc'); } catch (e) { return e.message; } })());
});
