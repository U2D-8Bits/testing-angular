/**
 * Opción tipada disponible para un selector reutilizable.
 */
export interface SelectOption {
  /**
   * Valor asociado a la opción seleccionada.
   */
  readonly value: string;

  /**
   * Etiqueta visible de la opción.
   */
  readonly label: string;

  /**
   * Indica si la opción no puede seleccionarse.
   */
  readonly disabled?: boolean;
}
