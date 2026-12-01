# Política de seguridad

## Cómo reportar una vulnerabilidad
**No abras un issue público.** Repórtala en privado:

1. **GitHub:** pestaña *Security* → *Report a vulnerability* (reporte privado), o
2. **GitLab:** crea un issue marcado como **confidencial**, o
3. Por correo a **ext_carlos.quiroz@cajalosandes.cl**.

Incluye: qué versión, cómo reproducirlo, qué impacto crees que tiene y, si puedes, una prueba mínima. **No incluyas datos reales ni credenciales.**

Qué puedes esperar: acuse de recibo en **3 días hábiles**, una primera evaluación en **10 días hábiles** y un aviso cuando haya corrección. Te pedimos coordinar la
divulgación pública con nosotros hasta que haya un arreglo disponible. Agradecemos el reporte de buena fe.

## Versiones con soporte
Solo la última versión publicada recibe correcciones de seguridad (hoy: **0.4.x**).

## Qué consideramos en alcance
Autenticación y autorización (tokens, sesiones, roles), inyección (SQL, cabeceras, XSS), SSRF en el webhook saliente, filtración de secretos (logs, errores, métricas),
exposición de datos entre ambientes, denegación de servicio por el propio servicio, y la cadena de suministro (dependencias e imagen).

## Cómo cuidamos esto (resumen)
- Tokens de servicio: 256 bits aleatorios, solo se guarda su hash SHA-256, vencen y se revocan al instante.
- Consultas SQL solo parametrizadas (regla de lint que falla si no); auditoría de solo inserción; roles de base de datos de permisos mínimos.
- Escaneos automáticos en cada cambio: gitleaks (secretos), Semgrep (SAST), Trivy (dependencias, imagen y configuración), Checkov (IaC), `npm audit` y SBOM CycloneDX.
- Modelo de amenazas y límites conocidos: [`docs/MODELO-DE-AMENAZAS.md`](docs/MODELO-DE-AMENAZAS.md) y [`docs/LIMITACIONES.md`](docs/LIMITACIONES.md).

## Política de escaneo (alineada con el arquetipo corporativo de GitLab)
- **Bloquea:** cualquier vulnerabilidad, de **cualquier severidad**, que tenga parche publicado (imagen, dependencias, configuración) y cualquier secreto
  detectado. Localmente: `scripts/ci/escanear.sh` (Trivy en todas las severidades, Gitleaks con la regla `password-in-url`, equivalente a «Password in URL»
  de GitLab) y `npm run auditar` (`--audit-level=low`).
- **Se informa y se revisa en cada escaneo:** lo que el proveedor de la imagen base aún no corrige (`vendor_status: fix_deferred`). No tiene arreglo desde el
  repositorio; el pipeline corporativo lo exime por su política `fix_available` y vuelve a bloquear apenas se publica el parche. Basta con reconstruir.

### Hallazgos abiertos sin parche del proveedor
| Hallazgo | Paquete (imagen base) | Estado del proveedor | Exposición en el IPAM |
|---|---|---|---|
| CVE-2026-107494 (High) | `libssl3t64 3.5.9-1~deb13u1`, base `nodejs/24-distroless` (Debian 13.8) | `fix_deferred` | DoS en la pila **QUIC** de OpenSSL. El IPAM no abre servidores QUIC (HTTP/1.1 sobre TCP; como Cloud Run Job no recibe tráfico entrante). |
| CVE-2026-124709 (High) | `libssl3t64 3.5.9-1~deb13u1`, misma base | `fix_deferred` | DoS en la pila **QUIC** de OpenSSL (servidor). Mismo análisis. |

Revisión: en cada pipeline. Cuando Debian publique `libssl3t64` corregido, basta con reconstruir la imagen (el arquetipo toma la base vigente).
