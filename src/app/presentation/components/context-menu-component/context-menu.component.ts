import { ChangeDetectionStrategy, Component, input, output, signal } from '@angular/core';
import type { ContextMenuAction } from '@domain';
import { ButtonComponent } from '../button-component/button.component';

/**
 * Menú contextual que comunica al padre cuál acción eligió el usuario.
 */
@Component({
  imports: [ButtonComponent],
  selector: 'app-context-menu-component',
  styleUrl: './context-menu.component.css',
  templateUrl: './context-menu.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContextMenuComponent {
  /**
   * Acciones que se presentan dentro del menú.
   */
  public readonly actions = input<readonly ContextMenuAction[]>([]);

  /**
   * Etiqueta accesible del botón que abre el menú.
   */
  public readonly triggerLabel = input<string>('Abrir menú de acciones');

  /**
   * Evento emitido al elegir una acción habilitada.
   */
  public readonly selected = output<ContextMenuAction>();

  protected readonly isOpen = signal(false);

  /**
   * Alterna la visibilidad de las acciones.
   */
  protected toggleMenu(): void {
    this.isOpen.update((isOpen) => !isOpen);
  }

  /**
   * Cierra el menú contextual.
   */
  protected closeMenu(): void {
    this.isOpen.set(false);
  }

  /**
   * Emite la acción seleccionada y cierra el menú.
   * @param action {ContextMenuAction} Acción elegida por el usuario.
   */
  protected selectAction(action: ContextMenuAction): void {
    this.selected.emit(action);
    this.closeMenu();
  }
}
