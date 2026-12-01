// Adaptador alternativo: persiste em JSON em disco (mesma porta do repositório)
import fs from 'node:fs';
import { Pedido } from '../dominio/Pedido.mjs';
export function repositorioArquivo(caminho) {
  const ler = () => (fs.existsSync(caminho) ? JSON.parse(fs.readFileSync(caminho, 'utf8')) : {});
  return { proximoId: () => Object.keys(ler()).length + 1,
    salvar(p, itensComPreco) { const t = ler(); const antigo = t[p.id]; t[p.id] = { id: p.id, clienteId: p.clienteId, descontoPercentual: p.descontoPercentual, status: p.status, itens: itensComPreco || antigo.itens }; fs.writeFileSync(caminho, JSON.stringify(t)); },
    obter(id) { const d = ler()[id]; return d && Pedido.restaurar(d); } };
}
