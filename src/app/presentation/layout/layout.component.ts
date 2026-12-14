import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { HeaderComponent } from '../components';

/**
 * Estructura compartida para las páginas de gestión de productos.
 */
@Component({
  imports: [RouterOutlet, HeaderComponent],
  selector: 'app-layout',
  styleUrl: './layout.component.css',
  templateUrl: './layout.component.html',
})
export class LayoutComponent {}
