import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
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
  host: {
    '[class.context-menu--open]': 'isOpen()',
  },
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
  protected readonly menuPosition = signal({ top: 0, left: 0, width: 180 });
  protected readonly menuTrigger = viewChild.required<ElementRef<HTMLElement>>('menuTrigger');

  /**
   * Alterna la visibilidad de las acciones.
   */
  protected toggleMenu(): void {
    if (this.isOpen()) {
      this.closeMenu();
      return;
    }

    const triggerBounds = this.menuTrigger().nativeElement.getBoundingClientRect();
    this.menuPosition.set(this.calculateMenuPosition(triggerBounds));
    this.isOpen.set(true);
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

  /**
   * Coloca el menú dentro del viewport y lo abre hacia arriba si no cabe debajo del botón.
   * @param triggerBounds {DOMRect} Límites del botón que abre el menú.
   * @returns {{ top: number; left: number; width: number }} Coordenadas y ancho del menú.
   */
  private calculateMenuPosition(
    triggerBounds: DOMRect,
  ): { top: number; left: number; width: number } {
    const viewportMargin = 8;
    const viewportWidth = document.documentElement.clientWidth;
    const viewportHeight = window.innerHeight;
    const width = Math.min(180, Math.max(0, viewportWidth - viewportMargin * 2));
    const height = Math.min(320, Math.max(50, this.actions().length * 38 + 12));
    const left = Math.min(
      Math.max(viewportMargin, triggerBounds.right - width),
      viewportWidth - width - viewportMargin,
    );
    const belowTrigger = triggerBounds.bottom + 6;
    const top =
      belowTrigger + height <= viewportHeight - viewportMargin
        ? belowTrigger
        : Math.max(viewportMargin, triggerBounds.top - height - 6);

    return { top, left, width };
  }
}
