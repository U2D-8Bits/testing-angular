import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Marcador visual reutilizable para construir estados de carga en cualquier vista.
 */
@Component({
  selector: 'app-skeleton-component',
  templateUrl: './skeleton.component.html',
  styleUrl: './skeleton.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'aria-hidden': 'true',
  },
})
export class SkeletonComponent {
  /**
   * Ancho del marcador expresado como un valor CSS.
   */
  public readonly width = input<string>('100%');

  /**
   * Alto del marcador expresado como un valor CSS.
   */
  public readonly height = input<string>('12px');

  /**
   * Radio de las esquinas del marcador expresado como un valor CSS.
   */
  public readonly borderRadius = input<string>('4px');
}
