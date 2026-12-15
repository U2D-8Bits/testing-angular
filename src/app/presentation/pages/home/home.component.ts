import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { IProductoFinancieroInteractor } from '@application';
import { RoutesEnum, type ProductoFinancieroResponseModel, type TableColumn, type TableRow } from '@domain';
import { catchError, map, of, startWith } from 'rxjs';
import { TableComponent } from '../../components';

const ESTADO_INICIAL_PRODUCTOS = {
  productos: [] as ProductoFinancieroResponseModel[],
  cargando: true,
  error: null as string | null,
};

/**
 * Página principal que carga productos financieros y los presenta en la tabla.
 */
@Component({
  imports: [TableComponent],
  selector: 'app-home',
  styleUrl: './home.component.css',
  templateUrl: './home.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeComponent {
  private readonly interactor = inject(IProductoFinancieroInteractor);
  private readonly router = inject(Router);

  private readonly estadoProductos = toSignal(
    this.interactor.getProductosFinancieros().pipe(
      map((productos) => ({ productos, cargando: false, error: null })),
      catchError((error: unknown) =>
        of({
          productos: [] as ProductoFinancieroResponseModel[],
          cargando: false,
          error: this.obtenerMensajeError(error),
        }),
      ),
      startWith(ESTADO_INICIAL_PRODUCTOS),
    ),
    { initialValue: ESTADO_INICIAL_PRODUCTOS },
  );

  /**
   * Columnas que muestran los datos principales del producto financiero.
   */
  protected readonly columnas: readonly TableColumn[] = [
    { key: 'logo', label: 'Logo', image: true, avatar: true, imageAltKey: 'name' },
    { key: 'name', label: 'Nombre del producto' },
    { key: 'description', label: 'Descripción' },
    { key: 'date_release', label: 'Fecha de liberación' },
    { key: 'date_revision', label: 'Fecha de revisión' },
  ];

  /**
   * Indica si la consulta de productos sigue en curso.
   */
  protected readonly cargando = computed(() => this.estadoProductos().cargando);

  /**
   * Mensaje de error que se presenta si falla la consulta.
   */
  protected readonly mensajeError = computed(() => this.estadoProductos().error);

  /**
   * Filas de tabla derivadas de la respuesta del interactor.
   */
  protected readonly filas = computed<readonly TableRow[]>(() =>
    this.estadoProductos().productos.map((producto) => ({
      logo: producto.logo,
      name: producto.name,
      description: producto.description,
      date_release: this.formatearFecha(producto.date_release),
      date_revision: this.formatearFecha(producto.date_revision),
    })),
  );

  /**
   * Navega al formulario para registrar un producto financiero.
   */
  protected agregarProducto(): void {
    void this.router.navigate(['/', RoutesEnum.PRODUCT_ACTION]);
  }

  /**
   * Convierte una fecha del modelo al formato día/mes/año usando UTC.
   * @param fecha {Date} Fecha de liberación o revisión del producto.
   * @returns {string} Fecha formateada para la tabla.
   */
  private formatearFecha(fecha: Date): string {
    return new Intl.DateTimeFormat('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(fecha);
  }

  /**
   * Obtiene un mensaje de error presentable sin ocultar errores conocidos.
   * @param error {unknown} Error emitido durante la consulta.
   * @returns {string} Mensaje que se mostrará en la página.
   */
  private obtenerMensajeError(error: unknown): string {
    if (error instanceof Error && error.message.trim()) {
      return error.message;
    }

    return 'No fue posible cargar los productos financieros.';
  }
}
