// API pública do módulo catálogo
import { precoDe } from './interno/dados.mjs';
export const preco = (sku) => precoDe(sku);
