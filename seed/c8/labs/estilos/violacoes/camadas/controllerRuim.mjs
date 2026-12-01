import { pedidosRepo } from '../../camadas/dados/repositorios.mjs';   // apresentação pula a camada de negócio
export const obterDireto = (id) => pedidosRepo.obter(id);
