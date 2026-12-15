import type { ContextMenuAction } from './context-menu.types';

/**
 * Configuración de una columna de la tabla de productos.
 */
export interface TableColumn {
  /**
   * Clave que identifica el valor correspondiente en cada fila.
   */
  readonly key: string;

  /**
   * Texto que se muestra en el encabezado.
   */
  readonly label: string;

  /**
   * Ayuda opcional que aparece junto al encabezado.
   */
  readonly tooltip?: string;

  /**
   * Muestra el valor de la celda como una insignia circular.
   */
  readonly avatar?: boolean;

  /**
   * Renderiza el valor de la celda como URL de una imagen.
   */
  readonly image?: boolean;

  /**
   * Clave opcional de la fila con el texto alternativo de la imagen.
   */
  readonly imageAltKey?: string;
}

/**
 * Tipo de valor simple aceptado en una celda de la tabla.
 */
export type TableCellValue = string | number | null;

/**
 * Fila indexada por las claves definidas en las columnas de la tabla.
 */
export type TableRow = Readonly<Record<string, TableCellValue>>;

/**
 * Acción solicitada desde una fila de la tabla.
 */
export interface TableRowActionRequest {
  /**
   * Fila sobre la que se realizó la acción.
   */
  readonly row: TableRow;

  /**
   * Acción seleccionada en el menú contextual.
   */
  readonly action: ContextMenuAction;
}
