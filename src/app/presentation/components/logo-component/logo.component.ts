import { ChangeDetectionStrategy, Component, input, linkedSignal } from '@angular/core';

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
   * URL de la imagen que se muestra en lugar del símbolo predeterminado.
   */
  public readonly imageSrc = input<string | number | null>(null);

  /**
   * Texto alternativo de la imagen o descripción accesible del SVG de respaldo.
   */
  public readonly imageAlt = input<string>('');

  /**
   * Texto secundario opcional debajo del nombre.
   */
  public readonly tagline = input<string>('');

  /**
   * Estado de carga que se reinicia cuando cambia la URL de la imagen.
   */
  protected readonly imageFailed = linkedSignal({
    source: () => this.imageSrc(),
    computation: () => false,
  });

  /**
   * Activa el símbolo SVG de respaldo cuando el navegador no puede cargar la imagen.
   */
  protected onImageError(): void {
    this.imageFailed.set(true);
  }
}
