import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import type { InputFieldType } from '@domain';

/**
 * Campo de formulario reutilizable con estados de error y deshabilitado.
 */
@Component({
  selector: 'app-input-component',
  templateUrl: './input.component.html',
  styleUrl: './input.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InputComponent {
  /**
   * Identificador opcional para asociar el mensaje de error con el campo.
   */
  public readonly inputId = input<string>('');

  /**
   * Etiqueta visible del campo.
   */
  public readonly label = input.required<string>();

  /**
   * Tipo de entrada HTML del campo.
   */
  public readonly type = input<InputFieldType>('text');

  /**
   * Texto de ayuda que aparece cuando el campo está vacío.
   */
  public readonly placeholder = input<string>('');

  /**
   * Valor actual proporcionado por el componente padre.
   */
  public readonly value = input<string>('');

  /**
   * Mensaje de validación que se muestra debajo del campo.
   */
  public readonly errorMessage = input<string>('');

  /**
   * Indica si el campo es obligatorio.
   */
  public readonly required = input<boolean>(false);

  /**
   * Indica si el campo está deshabilitado.
   */
  public readonly disabled = input<boolean>(false);

  /**
   * Oculta visualmente la etiqueta sin quitarla del árbol accesible.
   */
  public readonly labelHidden = input<boolean>(false);

  /**
   * Reduce el tamaño del campo para barras de herramientas compactas.
   */
  public readonly compact = input<boolean>(false);

  /**
   * Evento emitido cuando cambia el valor escrito.
   */
  public readonly valueChange = output<string>();

  /**
   * Evento emitido cuando el campo pierde el foco.
   */
  public readonly blurred = output<void>();

  /**
   * Emite el valor nuevo del campo al componente padre.
   * @param event {Event} Evento de entrada emitido por el elemento HTML.
   */
  protected emitValue(event: Event): void {
    if (!(event.target instanceof HTMLInputElement)) {
      return;
    }

    this.valueChange.emit(event.target.value);
  }
}
