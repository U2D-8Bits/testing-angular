import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import type { SelectOption } from '@domain';

/**
 * Selector accesible y reutilizable para opciones definidas por el componente padre.
 */
@Component({
  selector: 'app-select-component',
  templateUrl: './select.component.html',
  styleUrl: './select.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SelectComponent {
  /**
   * Etiqueta accesible y visible del selector.
   */
  public readonly label = input.required<string>();

  /**
   * Opciones disponibles en el selector.
   */
  public readonly options = input<readonly SelectOption[]>([]);

  /**
   * Valor seleccionado actualmente.
   */
  public readonly value = input<string>('');

  /**
   * Texto opcional de la opción inicial.
   */
  public readonly placeholder = input<string>('');

  /**
   * Oculta visualmente la etiqueta sin quitarla del árbol accesible.
   */
  public readonly labelHidden = input<boolean>(false);

  /**
   * Reduce el tamaño del selector para controles compactos.
   */
  public readonly compact = input<boolean>(false);

  /**
   * Indica si el selector está deshabilitado.
   */
  public readonly disabled = input<boolean>(false);

  /**
   * Evento emitido al seleccionar una opción.
   */
  public readonly valueChange = output<string>();

  /**
   * Emite el valor de la opción seleccionada al componente padre.
   * @param event {Event} Evento de cambio emitido por el selector nativo.
   */
  protected emitValue(event: Event): void {
    if (!(event.target instanceof HTMLSelectElement)) {
      return;
    }

    this.valueChange.emit(event.target.value);
  }
}
