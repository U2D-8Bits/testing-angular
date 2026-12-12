---
description: Reglas obligatorias de documentación de código con TSDoc en español para todo el proyecto.
---

# Reglas de Documentación de Código

Todo código nuevo o modificado en este repositorio debe documentarse siguiendo estrictamente el estándar **TSDoc** adaptado del proyecto, en **español**:

## 1. Formato obligatorio de TSDoc

- Usa bloques `/** ... */` sobre:
  - Clases, clases abstractas e interfaces.
  - Propiedades públicas y protegidas relevantes (especialmente en entidades, modelos y componentes).
  - Constructores y métodos públicos o abstractos.
  - Funciones exportadas, pipes, directivas y validadores personalizados.
- Incluye siempre el **tipo de dato entre llaves `{}`** tanto en `@param` como en `@returns`, manteniendo coherencia con el resto del código:
  - `@param nombreParametro {Tipo} Descripción clara del parámetro.`
  - `@returns {TipoRetorno} Descripción clara de lo que retorna.`
- Cuando un método no retorne valor (`void`), omite `@returns` o documenta `@returns {void}` únicamente si aporta claridad.

### Ejemplo de referencia

```typescript
/**
 * Caso de uso encargado de registrar un producto financiero.
 */
export class PostProductoFinancieroUseCase {
  /**
   * Ejecuta el registro de un producto financiero validando las reglas de negocio.
   * @param body {Partial<ProductoFinancieroRequestEntity>} Datos del producto a crear.
   * @returns {Observable<RespuestaEntity<ProductoFinancieroResponseEntity>>} Respuesta con el producto creado.
   */
  public execute(
    body: Partial<ProductoFinancieroRequestEntity>
  ): Observable<RespuestaEntity<ProductoFinancieroResponseEntity>> {
    // ...
  }
}
```

## 2. Comentarios internos e integridad

- Documenta **el porqué** (decisiones no obvias, restricciones del dominio o workarounds temporales) mediante comentarios `//`, evitando explicar lo que el código ya expresa literalmente.
- Conserva intactos los comentarios y docstrings existentes que no estén relacionados con los cambios que estás realizando.
- Mantén las descripciones concisas, técnicas y sin redundancias.
