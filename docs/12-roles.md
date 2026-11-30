# Usuarios, roles y permisos

**Estado:** entregado el 2026-11-30. El investigador pidió ejecutar todos los prompts decidiendo, sin detenerse; queda sujeto a su revisión. (Prompt 17)
**Fuente:** PL Plataforma §2. **En el código:** `ROLES` (`js/fuentes.js`), `RUTAS` (`js/app.js`), `PERMISOS`, `puedeEscribir` y `puedeVer` (`js/store.js`).

## Los nueve roles
| Rol | Quién | Modo | Entra con | Desde |
|---|---|---|---|---|
| Facilitador | Conduce el taller | Taller | Invitación del investigador | V1 |
| Relator y cartógrafo | Registran en el taller | Taller | Invitación | V1 |
| Investigador | El candidato | Análisis | Invitación | V1 |
| Director y pares | Director de tesis y evaluadores | Análisis | Invitación | V1 |
| Ciudadano participante | Asistió a un taller o entrevista | Consulta | El código que recibió en el taller, sin nombre ni correo | V1 (lectura) |
| Comité promotor | Integrantes del comité | Consulta | Invitación | V1 (lectura) |
| Funcionario público | Alcaldías, concejos, entidades | Consulta | Invitación | V1 |
| Experto | Panel de validez de contenido | Análisis | Invitación | V1 |
| Público | Cualquier persona | Consulta | — | V3 |

**Invitaciones.** El investigador las crea en Datos → Accesos. La plataforma guarda solo la huella SHA-256 del código y lo muestra una vez. Mientras un rol no tenga invitaciones, su entrada es libre: sirve para ensayar, no para campo.

## Qué puede escribir cada rol
Se verifica en el núcleo, en cada `registrar` y cada `cambiar`. Ninguna pantalla lo salta.

| Registro | facilitador | relator | investigador | director | participante | comite | funcionario | experto | publico |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| sesion | ✔ | ✔ | ✔ |  |  |  |  |  |  |
| participante | ✔ | ✔ | ✔ |  |  |  |  |  |  |
| consentimiento | ✔ | ✔ | ✔ |  |  |  |  |  |  |
| lamina | ✔ | ✔ | ✔ |  |  |  |  |  |  |
| marca | ✔ | ✔ | ✔ |  |  |  |  |  |  |
| ficha | ✔ | ✔ | ✔ |  |  |  |  |  |  |
| variable | ✔ | ✔ | ✔ |  |  |  |  |  |  |
| accesibilidad | ✔ | ✔ | ✔ |  |  |  |  |  |  |
| falla | ✔ | ✔ | ✔ | ✔ |  |  |  |  |  |
| acta | ✔ | ✔ | ✔ |  |  |  |  |  |  |
| valoracion | ✔ | ✔ | ✔ |  |  |  |  |  |  |
| aporteInstrumento | ✔ | ✔ | ✔ |  |  |  |  |  |  |
| hechoT1 | ✔ | ✔ | ✔ |  |  |  |  |  |  |
| kit | ✔ | ✔ | ✔ |  |  |  |  |  |  |
| relacion | ✔ | ✔ | ✔ |  |  |  |  |  |  |
| decision | ✔ | ✔ | ✔ | ✔ |  |  |  |  |  |
| hipotesis |  |  | ✔ | ✔ |  |  |  |  |  |
| normativo |  | ✔ | ✔ |  |  |  |  |  |  |
| entrevista |  |  | ✔ |  |  |  |  |  |  |
| segmento |  |  | ✔ |  |  |  |  |  |  |
| diario |  |  | ✔ |  |  |  |  |  |  |
| familia |  |  | ✔ |  |  |  |  |  |  |
| codigo |  |  | ✔ |  |  |  |  |  |  |
| evaluacion |  |  |  |  |  |  |  | ✔ |  |
| ajusteItem |  |  | ✔ |  |  |  |  |  |  |
| config |  |  | ✔ | ✔ |  |  |  |  |  |
| actividad |  |  | ✔ | ✔ |  |  |  |  |  |
| actor |  |  | ✔ | ✔ |  |  |  |  |  |
| validacion |  |  | ✔ | ✔ |  |  |  |  |  |
| instantanea |  |  | ✔ | ✔ |  |  |  |  |  |
| nota |  |  | ✔ | ✔ |  |  |  |  |  |
| sugerencia |  |  | ✔ |  |  |  |  |  |  |
| lecturaInst | ✔ | ✔ | ✔ |  |  |  | ✔ |  |  |
| comentario | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |  |  |
| verificacion |  |  | ✔ |  | ✔ |  |  |  |  |
| perfil |  |  | ✔ |  |  |  |  |  |  |


Además:
- **Ningún rol externo reescribe el aporte de otro:** participante, comité, funcionario y experto solo cambian lo que crearon.
- **Retiro:** lo pide la persona con su código, o lo hace el investigador. Un participante solo retira sus propios aportes.
- **Quién ve los mapas de la tesis** lo decide el investigador o el director.

## Qué ve cada rol
| Qué | Equipo | Participante y comité | Funcionario | Experto |
|---|---|---|---|---|
| Marcas, láminas y fichas «solo el grupo» | Sí | No | No | No |
| «La comunidad» | Sí | Sí | No | No |
| «Público» | Sí | Sí | Sí | No |
| Categoría 10 | Sí | Según su nivel | Nunca | No |
| Variables | Sí | Si ve alguna de sus fichas | Si ve alguna de sus fichas | No |
| Entrevistas, segmentos y diario | Solo investigador y director | No | No | No |
| Fallas, decisiones, hipótesis | Sí | No | No | No |
| Calificaciones de expertos | Investigador y director; cada experto, las suyas | No | No | Las suyas |
| Mapas de la tesis | Sí | Si se autorizó «comunidad» | Si se autorizó «público» | No |

## Pruebas
- «Los nueve roles: qué puede escribir cada uno, y qué ve».
- «Cada rol solo ve hasta su nivel de visibilidad».
- «Una persona retira un solo aporte…».
- «Ninguna salida filtra lo que no debe…».

## Límites de V1
- **No hay servidor.** Los permisos se verifican en el equipo. Quien tenga el equipo desbloqueado y sepa programar puede escribir en el almacén. Por eso el cifrado y el bloqueo por clave son la primera barrera. En V2 el servidor vuelve a verificar la misma matriz.
- **No hay cuentas personales con contraseña propia.** Hay invitaciones por rol y una clave por equipo.
- El acceso público llega en V3.
