import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  effect,
  input,
  output,
  viewChild,
} from '@angular/core';
import { ButtonComponent } from '../button-component/button.component';

/**
 * Diálogo reutilizable para solicitar confirmación antes de una acción.
 */
@Component({
  imports: [ButtonComponent],
  selector: 'app-modal-component',
  templateUrl: './modal.component.html',
  styleUrl: './modal.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ModalComponent {
  /**
   * Controla la visibilidad del diálogo desde el componente padre.
   */
  public readonly open = input<boolean>(false);

  /**
   * Mensaje principal que se muestra en el diálogo.
   */
  public readonly message = input.required<string>();

  /**
   * Texto del botón que confirma la acción.
   */
  public readonly confirmText = input<string>('Confirmar');

  /**
   * Texto del botón que cancela la acción.
   */
  public readonly cancelText = input<string>('Cancelar');

  /**
   * Indica si el diálogo está procesando la acción y debe impedir nuevas interacciones.
   */
  public readonly busy = input<boolean>(false);

  /**
   * Mensaje de error opcional que se muestra dentro del diálogo.
   */
  public readonly errorMessage = input<string | null>(null);

  /**
   * Evento emitido al confirmar la acción.
   */
  public readonly confirmed = output<void>();

  /**
   * Evento emitido al cancelar o cerrar el diálogo.
   */
  public readonly cancelled = output<void>();

  private readonly dialogElement = viewChild<ElementRef<HTMLDialogElement>>('dialog');

  /**
   * Mantiene el elemento nativo de diálogo sincronizado con el input de visibilidad.
   */
  public constructor() {
    effect(() => {
      const dialog = this.dialogElement()?.nativeElement;
      if (!dialog) {
        return;
      }

      if (this.open() && !dialog.open) {
        dialog.showModal();
      } else if (!this.open() && dialog.open) {
        dialog.close();
      }
    });
  }

  /**
   * Mantiene el cierre controlado por el padre y evita cancelar una acción en curso.
   * @param event {Event} Evento de cancelación emitido por el diálogo nativo.
   */
  protected handleEscape(event: Event): void {
    event.preventDefault();
    if (!this.busy()) {
      this.cancelled.emit();
    }
  }

  /**
   * Emite una solicitud de cancelación cuando se pulsa el fondo del diálogo.
   * @param event {MouseEvent} Evento de clic sobre el diálogo nativo.
   */
  protected handleBackdropClick(event: MouseEvent): void {
    if (!this.busy() && event.target === event.currentTarget) {
      this.cancelled.emit();
    }
  }
}
