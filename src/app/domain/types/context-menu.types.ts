/**
 * Acción disponible en un menú contextual.
 */
export interface ContextMenuAction {
  /**
   * Identificador estable de la acción.
   */
  readonly id: string;

  /**
   * Texto que se presenta al usuario.
   */
  readonly label: string;

  /**
   * Indica si la acción debe presentarse como destructiva.
   */
  readonly destructive?: boolean;

  /**
   * Indica si la acción está deshabilitada.
   */
  readonly disabled?: boolean;
}
