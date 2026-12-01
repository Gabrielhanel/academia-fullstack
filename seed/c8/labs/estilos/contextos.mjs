// DDD estratégico: mapa de contextos (dados) e camada anticorrupção para um fornecedor legado.
export const MAPA_DE_CONTEXTOS = {
  contextos: ['Vendas', 'Estoque', 'Faturamento', 'Fornecedor (legado, externo)'],
  relacoes: [
    { de: 'Estoque', para: 'Vendas', padrao: 'Customer-Supplier', nota: 'Vendas (cliente) negocia o contrato de reserva com Estoque (fornecedor)' },
    { de: 'Vendas', para: 'Faturamento', padrao: 'Published Language', nota: 'eventos PedidoPago em formato publicado e versionado' },
    { de: 'Fornecedor (legado, externo)', para: 'Estoque', padrao: 'Anticorruption Layer', nota: 'traduz o modelo do legado para o modelo do Estoque' }
  ]
};
export function traduzirFornecedor({ cod_prod, vlr, und }) {
  if (und !== 'UN') throw new Error('unidade não suportada');
  const m = /^([A-Z]{3})(\d{2,3})$/.exec(cod_prod); if (!m) throw new Error('código inválido do fornecedor');
  if (!/^\d{1,3}(\.\d{3})*,\d{2}$/.test(vlr)) throw new Error('valor inválido do fornecedor');
  return { sku: `${m[1]}-${m[2]}`, precoCentavos: Number(vlr.replace(/\./g, '').replace(',', '')) };
}
