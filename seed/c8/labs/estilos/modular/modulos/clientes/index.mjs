import { buscar } from './interno/dados.mjs';
export const nivelDe = (id) => buscar(id)?.nivel;   // expõe só o necessário, não o objeto interno
export const existe = (id) => buscar(id) !== undefined;
