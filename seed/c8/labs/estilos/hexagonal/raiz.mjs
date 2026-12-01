// Raiz de composição: único lugar que conhece adaptadores concretos
import { criarCasosDeUso } from './aplicacao/casosDeUso.mjs';
import { clientesMemoria, catalogoMemoria, repositorioMemoria, notificadorMemoria } from './adaptadores/memoria.mjs';
export function criarApp({ repositorio = repositorioMemoria() } = {}) {
  const notificador = notificadorMemoria();
  return { ...criarCasosDeUso({ repositorio, catalogo: catalogoMemoria, clientes: clientesMemoria, notificador }), notificacoes: notificador.lista };
}
