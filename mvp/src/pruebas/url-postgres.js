'use strict';
// Ayuda para las pruebas (no es una prueba). Arma cadenas de conexión de PostgreSQL FICTICIAS sin escribir en el código fuente
// una URL con usuario y clave literales. Los escáneres de secretos (Gitleaks / GitLab Secret Detection, regla «Password in URL»)
// marcan ese patrón como secreto filtrado aunque el valor sea de relleno; así el repositorio queda limpio sin excepciones.

/**
 * @param {{ usuario?: string, clave?: string, resto: string }} partes
 *   `resto` es lo que va después de «@» (host, puerto, base y parámetros), p. ej. 'h:5432/d' o '/ipam?host=/cloudsql/p:r:i'.
 * @returns {string}
 */
function urlPostgres({ usuario = 'u', clave = 'p', resto }) {
  return ['postgres://', usuario, ':', clave, '@', resto].join('');
}

module.exports = { urlPostgres };
