import { Injectable, signal } from '@angular/core';

/**
 * Conserva las preferencias de paginación mientras la aplicación permanece activa.
 */
@Injectable({ providedIn: 'root' })
export class TablePreferencesStore {
  private readonly tamanoPagina = signal(5);

  /**
   * Tamaño de página seleccionado para la tabla.
   */
  public readonly pageSize = this.tamanoPagina.asReadonly();

  /**
   * Actualiza el tamaño de página elegido en la tabla.
   * @param pageSize {number} Cantidad de filas que se mostrarán por página.
   */
  public setPageSize(pageSize: number): void {
    this.tamanoPagina.set(pageSize);
  }
}
