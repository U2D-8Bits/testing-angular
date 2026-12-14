import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Marca visual con símbolo y nombre configurable.
 */
@Component({
  selector: 'app-logo-component',
  templateUrl: './logo.component.html',
  styleUrl: './logo.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LogoComponent {
  /**
   * Nombre que aparece junto al símbolo.
   */
  public readonly brandName = input<string>('Banco');

  /**
   * Texto secundario opcional debajo del nombre.
   */
  public readonly tagline = input<string>('');
}
