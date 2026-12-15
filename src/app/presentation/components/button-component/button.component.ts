import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import type { ButtonVariant } from '@domain';

/**
 * Botón reutilizable que comunica las interacciones al componente padre.
 */
@Component({
  imports: [],
  selector: 'app-button-component',
  styleUrl: './button.component.css',
  templateUrl: './button.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ButtonComponent {
  /**
   * Texto que se muestra en el botón.
   */
  public readonly buttonText = input.required<string>();

  /**
   * Apariencia visual del botón.
   */
  public readonly buttonType = input<ButtonVariant>('primary');

  /**
   * Tipo HTML del botón para permitir su uso en formularios.
   */
  public readonly buttonHtmlType = input<'button' | 'submit' | 'reset'>('button');

  /**
   * Etiqueta accesible opcional para botones cuyo texto es un icono.
   */
  public readonly ariaLabel = input<string>('');

  /**
   * Estado expandido opcional para botones que controlan un menú.
   */
  public readonly expanded = input<boolean | undefined>(undefined);

  /**
   * Tipo de contenido emergente que controla el botón, si aplica.
   */
  public readonly ariaHasPopup = input<string | undefined>(undefined);

  /**
   * Reduce el tamaño del botón para controles compactos como paginación.
   */
  public readonly compact = input<boolean>(false);

  /**
   * Indica si el botón está deshabilitado.
   */
  public readonly isDisabled = input<boolean>(false);

  /**
   * Evento emitido al pulsar el botón para que el componente padre ejecute la acción.
   */
  public readonly clicked = output<void>();
}
