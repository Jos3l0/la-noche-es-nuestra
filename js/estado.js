// Persistencia local: todo queda en este navegador (localStorage), con memoria de respaldo
// si el navegador bloquea el almacenamiento (modo privado, permisos, etc.).

const PREFIJO = 'noche.';
const memoria = new Map();

function crudo(clave) {
  try {
    const valor = localStorage.getItem(PREFIJO + clave);
    if (valor !== null) return valor;
  } catch {
    // almacenamiento bloqueado: seguimos con la copia en memoria
  }
  return memoria.has(clave) ? memoria.get(clave) : null;
}

export function leer(clave, porDefecto) {
  const valor = crudo(clave);
  if (valor === null) return structuredClone(porDefecto);
  try {
    const dato = JSON.parse(valor);
    return dato === null ? structuredClone(porDefecto) : dato;
  } catch {
    return structuredClone(porDefecto);
  }
}

export function guardar(clave, valor) {
  const valorCrudo = JSON.stringify(valor);
  memoria.set(clave, valorCrudo);
  try {
    localStorage.setItem(PREFIJO + clave, valorCrudo);
    return true;
  } catch {
    return false;
  }
}

export function borrar(clave) {
  memoria.delete(clave);
  try {
    localStorage.removeItem(PREFIJO + clave);
  } catch {
    // nada que hacer
  }
}

export function borrarTodo() {
  memoria.clear();
  try {
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const clave = localStorage.key(i);
      if (clave && clave.startsWith(PREFIJO)) localStorage.removeItem(clave);
    }
  } catch {
    // nada que hacer
  }
}

export const AJUSTES_INICIALES = Object.freeze({
  edadConfirmada: false,
  discreto: false,
  sonido: true,
});

export const PERFIL_INICIAL = Object.freeze({
  nombres: ['', ''],
  avatares: ['mujer', 'hombre'],
  nivelMax: 2,
  palabra: 'Pausa',
  soloPropias: false,
});

export const STATS_INICIALES = Object.freeze({
  noches: 0,
  chispas: 0,
  record: 0,
  ultima: null,
});
