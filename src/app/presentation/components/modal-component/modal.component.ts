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
   * Evita que Escape cierre el diálogo fuera del estado controlado por el padre.
   * @param event {Event} Evento de cancelación emitido por el diálogo nativo.
   */
  protected handleEscape(event: Event): void {
    event.preventDefault();
    this.cancelled.emit();
  }

  /**
   * Emite una solicitud de cancelación cuando se pulsa el fondo del diálogo.
   * @param event {MouseEvent} Evento de clic sobre el diálogo nativo.
   */
  protected handleBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.cancelled.emit();
    }
  }
}
