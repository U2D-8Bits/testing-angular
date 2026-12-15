/**
 * Contrato HTTP de producto financiero usado por el backend.
 */
export interface ProductoFinancieroApiProductModel {
  /**
   * Identificador del producto.
   */
  readonly id: string;

  /**
   * Nombre del producto.
   */
  readonly name: string;

  /**
   * Descripción del producto.
   */
  readonly description: string;

  /**
   * URL del logo del producto.
   */
  readonly logo: string;

  /**
   * Fecha de liberación serializada por el backend.
   */
  readonly date_release: string;

  /**
   * Fecha de revisión serializada por el backend.
   */
  readonly date_revision: string;
}

