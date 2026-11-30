# Ética, consentimiento y gobierno de los datos

**Estado:** entregado el 2026-11-30. El investigador pidió ejecutar todos los prompts decidiendo, sin detenerse; queda sujeto a su revisión. (Prompt 5)
**Fuentes:** PL §12; CC, nota ética de la categoría 10; PL Plataforma §2 y §3.

> **V1 no se prueba con personas hasta tener el aval del comité de ética** (PL §12). Tras la auditoría, la plataforma lo impide: una sesión que no es de EJEMPLO ni un ensayo del equipo **no se abre** sin un aval registrado con su fecha de vigencia. Un aval vencido no cuenta. Hoy el aval está **sin registrar**.
>
> **El texto del consentimiento es un borrador del equipo.** No viene de una fuente: lo debe aprobar el comité de ética. La pantalla y el kit lo dicen.

## 1. Compromisos de PL §12 y cómo los sostiene la plataforma

| Compromiso | Cómo se cumple | Dónde | Prueba |
|---|---|---|---|
| Consentimiento por sesión, leído en voz alta, libre y revocable | La sesión no se abre sin consentimiento con «texto leído». Quien llega después queda con un consentimiento propio; si falta, sale una alerta ética. | `validar.sesion`, `validar.consentimiento`, `alertas()` | «No se puede abrir una sesión sin consentimiento registrado»; «Quien llega después del consentimiento…» |
| Retiro de aportes | Retiro completo de una persona o de un solo aporte. Borra en datos, respaldos locales, fotos, audio y en lo que llegue después de otro equipo. Queda solo la constancia: código, fecha y alcance. | `retirarParticipante`, `retirarAporte`, `fusionar` | «Tras el retiro no queda ningún aporte…»; «Una persona retira un solo aporte…»; «Un retiro… se aplica también a lo que llega de otro equipo» |
| No extracción; devolución | Toda sesión termina con acta y fecha de devolución. Atlas comunitario y «Mi huella» para cada participante. | `validar.sesion`, vistas Atlas y Huella | «Una sesión de M1 a M9…» |
| Anonimato por defecto | Participantes y entrevistas por código; un registro con nombre se rechaza. Ninguna salida fuera del equipo lleva códigos de participantes. | `validar.participante`, `validar.entrevista`, `sinCodigos` | «Participantes por código, nunca por nombre»; «Ninguna salida filtra lo que no debe» |
| Distancia analítica | La plataforma no recomienda ni califica. El mapa de la proposición lleva aviso de neutralidad. | Regla 5; `MAPAS_TESIS` | «Mapas de la tesis…» |

## 2. Categoría 10: seguridad, conflicto y protección

| Regla de PL §12 | En la plataforma |
|---|---|
| Voluntaria; solo se abre si el grupo lo decide | La pantalla muestra la nota ética y pide confirmar. Sin esa decisión, la marca se rechaza. |
| El foco es el territorio; no se pide testimonio | Solo se ofrecen «zona difusa» y «relato sin lugar». |
| Sin datos que identifiquen personas ni responsables | Si el relato trae dos palabras seguidas con mayúscula, no se guarda hasta que alguien del equipo confirme que no es un nombre de persona. La confirmación queda en el registro. **Límite:** es una ayuda, no una garantía; el facilitador sigue siendo quien cuida. |
| Sin ubicación exacta; fuera de toda salida institucional | Geometría solo difusa. Queda fuera de la lectura institucional, de los datos abiertos, del atlas y del GeoJSON. |
| Ruta de acompañamiento o remisión | **Depende del equipo:** la plataforma no la define. Debe estar escrita en la guía antes del campo. |

## 3. Gobierno de los datos

| Asunto | Regla en V1 | Estado |
|---|---|---|
| Visibilidad | Tres niveles por marca: solo el grupo, la comunidad, público. La ficha toma el más restrictivo; la variable se ve si se ve alguna de sus fichas. | Hecho |
| Custodia | Datos cifrados en el equipo (AES-GCM), bloqueo por clave y cierre por inactividad. Copia al cerrar cada sesión, cifrada si el equipo lo está. | Hecho. **Custodio institucional: POR DEFINIR** |
| Retiro | Borrado verificable | Hecho |
| Devolución | Acta al cierre; atlas | Hecho. Fechas: en cada sesión |
| Uso institucional | Solo lo público, sin categoría 10, sin códigos de personas | Hecho |
| Propiedad de las obras colectivas | Atlas y pacto cartográfico son de la comunidad | **Por formalizar** con las organizaciones |
| Plazo de conservación | Campo en Datos | **POR DEFINIR** |
| Servicios externos | Ninguno. La aplicación no hace peticiones a otros dominios. | Hecho |

## 4. Quién entra
Nueve roles (docs/12-roles.md). El investigador crea invitaciones por rol; la plataforma guarda solo la huella del código. Los permisos de escritura se verifican en el núcleo de datos, no en la pantalla.

## 5. Decisiones tomadas el 2026-11-30
- El atlas comunitario no incluye la categoría 10: circula impreso.
- Los mapas de la tesis los ve solo el equipo hasta que el investigador autorice otra cosa.
- Cierre por inactividad: 15 minutos; 60 con una sesión en curso.

## 6. Riesgos que quedan, dichos sin rodeos
- **El código del participante es su única llave.** Así lo pide la planeación (sin nombre ni correo). Quien conozca un código ajeno puede entrar como esa persona y retirar sus aportes. Por eso los códigos se entregan en privado, la pantalla de entrada ya no los lista y en la presentación no se muestra la posición de nadie.
- **Un nombre de persona puede colarse en un campo de texto.** La plataforma rechaza el campo «nombre» y revisa los relatos de la categoría 10, pero no puede leer todo. Lo cuida el equipo.
- **Quien tenga el equipo desbloqueado puede leer todo.** El cifrado viene apagado: hay que activarlo antes del campo.

## 7. Lo que la plataforma no puede resolver
- El aval ético y su fecha.
- El custodio institucional y el plazo de conservación (PL §14).
- La ruta de acompañamiento para la categoría 10.
- La formalización de la propiedad de las obras colectivas.
