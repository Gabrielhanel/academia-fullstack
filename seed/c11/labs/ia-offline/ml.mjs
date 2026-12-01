// Fundamentos de ML sem bibliotecas: dados sintéticos (semente fixa), divisão treino/teste, k-NN e regressão logística, métricas.
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32); }
const r = rng(42);
const gauss = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
// duas classes parcialmente sobrepostas, 400 amostras, 10% de rótulos ruidosos
const data = [];
for (let i = 0; i < 400; i++) { const y = i % 2; const x = [gauss() + (y ? 1.2 : -1.2), gauss() + (y ? 1.2 : -1.2)]; data.push({ x, y: r() < 0.1 ? 1 - y : y }); }
for (let i = data.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [data[i], data[j]] = [data[j], data[i]]; }
const train = data.slice(0, 280), test = data.slice(280);
const d2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;
const knn = (k, set) => (x) => { const nn = set.map((p) => ({ d: d2(p.x, x), y: p.y })).sort((a, b) => a.d - b.d).slice(0, k); return nn.reduce((s, p) => s + p.y, 0) * 2 > k ? 1 : 0; };
const acc = (f, set) => set.filter((p) => f(p.x) === p.y).length / set.length;
function logreg(set, epochs = 200, lr = 0.1) { let w = [0, 0], b = 0; for (let e = 0; e < epochs; e++) for (const p of set) { const z = w[0] * p.x[0] + w[1] * p.x[1] + b; const q = 1 / (1 + Math.exp(-z)); const g = q - p.y; w[0] -= lr * g * p.x[0]; w[1] -= lr * g * p.x[1]; b -= lr * g; } return (x) => (w[0] * x[0] + w[1] * x[1] + b > 0 ? 1 : 0); }
const f = (n) => n.toFixed(3);
console.log('treino', train.length, 'teste', test.length);
for (const k of [1, 5, 25]) { const m = knn(k, train); console.log('kNN k=' + k, 'acc treino', f(acc(m, train)), 'acc teste', f(acc(m, test))); }
const lr = logreg(train); console.log('regressão logística acc treino', f(acc(lr, train)), 'acc teste', f(acc(lr, test)));
// métricas na classe positiva (1) do teste com a regressão logística
let tp = 0, fp = 0, fn = 0, tn = 0; for (const p of test) { const h = lr(p.x); if (h && p.y) tp++; else if (h && !p.y) fp++; else if (!h && p.y) fn++; else tn++; }
const prec = tp / (tp + fp), rec = tp / (tp + fn); console.log('matriz', { tp, fp, fn, tn }, 'precisão', f(prec), 'revocação', f(rec), 'F1', f(2 * prec * rec / (prec + rec)));
// classe rara: 2% de positivos; um modelo que diz sempre "0" tem acurácia alta e revocação 0
const raro = Array.from({ length: 1000 }, (_, i) => ({ y: i < 20 ? 1 : 0 })); console.log('desbalanceado: acurácia do "sempre 0" =', raro.filter((p) => p.y === 0).length / raro.length, 'revocação = 0');
