import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import type {
  ContextMenuAction,
  SelectOption,
  TableColumn,
  TableRow,
  TableRowActionRequest,
} from '@domain';
import { ButtonComponent } from '../button-component/button.component';
import { ContextMenuComponent } from '../context-menu-component/context-menu.component';
import { InputComponent } from '../input-component/input.component';
import { LogoComponent } from '../logo-component/logo.component';
import { SelectComponent } from '../select-component/select.component';
import { TablePreferencesStore } from './table-preferences.store';

/**
 * Tabla presentacional con búsqueda, paginación y acciones notificadas al padre.
 */
@Component({
  imports: [ButtonComponent, ContextMenuComponent, InputComponent, LogoComponent, SelectComponent],
  selector: 'app-table-component',
  templateUrl: './table.component.html',
  styleUrl: './table.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TableComponent {
  private readonly preferenciasTabla = inject(TablePreferencesStore);

  /**
   * Columnas que definen el orden, la etiqueta y la presentación de las celdas.
   */
  public readonly columns = input<readonly TableColumn[]>([]);

  /**
   * Filas que se muestran en la tabla.
   */
  public readonly rows = input<readonly TableRow[]>([]);

  /**
   * Texto del botón que solicita agregar un registro.
   */
  public readonly addButtonText = input<string>('Agregar');

  /**
   * Texto de ayuda del campo de búsqueda.
   */
  public readonly searchPlaceholder = input<string>('Buscar...');

  /**
   * Acciones que pueden ejecutarse sobre una fila.
   */
  public readonly rowActions = input<readonly ContextMenuAction[]>([
    { id: 'edit', label: 'Editar' },
    { id: 'delete', label: 'Eliminar', destructive: true },
  ]);

  /**
   * Evento emitido al solicitar la creación de un registro.
   */
  public readonly addRequested = output<void>();

  /**
   * Evento emitido al solicitar las acciones de una fila.
   */
  public readonly rowActionRequested = output<TableRowActionRequest>();

  protected readonly pageSizeOptions = [5, 10, 20];
  protected readonly searchTerm = signal('');
  protected readonly pageSize = this.preferenciasTabla.pageSize;
  protected readonly currentPage = signal(0);
  protected readonly pageSizeSelectOptions = computed<readonly SelectOption[]>(() =>
    this.pageSizeOptions.map((size) => ({ value: String(size), label: String(size) })),
  );

  protected readonly filteredRows = computed(() => {
    const searchTerm = this.searchTerm().trim().toLocaleLowerCase();
    if (!searchTerm) {
      return this.rows();
    }

    return this.rows().filter((row) =>
      this.columns().some((column) =>
        String(row[column.key] ?? '')
          .toLocaleLowerCase()
          .includes(searchTerm),
      ),
    );
  });

  protected readonly pageCount = computed(() =>
    Math.max(1, Math.ceil(this.filteredRows().length / this.pageSize())),
  );

  protected readonly visiblePage = computed(() =>
    Math.min(this.currentPage(), this.pageCount() - 1),
  );

  protected readonly visibleRows = computed(() => {
    const start = this.visiblePage() * this.pageSize();
    return this.filteredRows().slice(start, start + this.pageSize());
  });

  /**
   * Actualiza el término de búsqueda y vuelve a la primera página.
   * @param searchTerm {string} Texto que escribió el usuario.
   */
  protected updateSearch(searchTerm: string): void {
    this.searchTerm.set(searchTerm);
    this.currentPage.set(0);
  }

  /**
   * Actualiza el tamaño de página elegido en el selector.
   * @param selectedPageSize {string} Tamaño de página seleccionado.
   */
  protected updatePageSize(selectedPageSize: string): void {
    const pageSize = Number(selectedPageSize);
    if (!this.pageSizeOptions.includes(pageSize)) {
      return;
    }

    this.preferenciasTabla.setPageSize(pageSize);
    this.currentPage.set(0);
  }

  /**
   * Notifica qué acción se solicitó para una fila.
   * @param row {TableRow} Fila sobre la que se abrió el menú contextual.
   * @param action {ContextMenuAction} Acción seleccionada en el menú.
   */
  protected emitRowAction(row: TableRow, action: ContextMenuAction): void {
    this.rowActionRequested.emit({ row, action });
  }
}
