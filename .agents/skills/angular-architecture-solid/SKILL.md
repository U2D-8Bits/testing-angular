---
name: angular-architecture-solid
description: >-
  Use this skill when creating or refactoring Angular 21+ standalone components,
  reusable UI components, routes, use cases, adapters, mappers, repositories, or
  interactors in this project. Enforces Clean Architecture layers, SOLID
  principles, and modern Angular standalone best practices.
---

# Angular 21+ Architecture, Standalone, Reusable Components & SOLID

Esta guía define los estándares arquitectónicos para **Angular 21+** (incluyendo Angular 22 en este repositorio), alineados con la arquitectura en capas del proyecto (`@domain`, `@application`, `@infrastructure`, `@presentation`) y los principios **SOLID**.

---

## 1. Arquitectura en Capas y Principios SOLID

Respeta las fronteras configuradas en `tsconfig.json` (`@domain`, `@application`, `@infrastructure`, `@presentation`):

1. **Single Responsibility (SRP):**
   - `@domain`: entidades, modelos e interfaces puras (sin dependencias de Angular ni HTTP).
   - `@application`: contratos de adapters (`I...Adapter`), mappers (`Mapper<I, O>`) y `UseCases` (validación de reglas de negocio sobre `request` y `response`).
   - `@infrastructure`: implementaciones de adapters/repositories (`HttpClient`, manejo de errores técnicos/HTTP, proveedores IoC).
   - `@presentation`: componentes standalone, formularios, estado visual e `Interactors` (coordinan casos de uso hacia la vista).
2. **Open/Closed (OCP):** extiende comportamientos mediante composición, proyección de contenido (`ng-content`), directivas o abstracciones antes que modificar código estable con condicionales repetidos.
3. **Liskov Substitution (LSP):** toda implementación concreta de un adapter o mapper debe cumplir íntegramente el contrato de su clase abstracta (`IProductoFinancieroAdapter`, `Mapper<I, O>`) sin romper los tipos esperados.
4. **Interface Segregation (ISP):** divide contratos e interfaces por capacidad o caso de uso en lugar de crear servicios monolíticos con métodos que algunos consumidores no usan.
5. **Dependency Inversion (DIP):** `presentation` y `application` dependen de clases abstractas/contratos (`I...Adapter`) y tokens de inyección, nunca de implementaciones HTTP concretas de `infrastructure`. Usa `inject()` en lugar de inyección por constructor cuando el contexto sea Angular.

---

## 2. Standalone Components (Angular 21+)

- **Sin `NgModule`:** todos los componentes, directivas y pipes son standalone por defecto. **Omite `standalone: true`** porque es el valor predeterminado en Angular 21+.
- **Change Detection:** usa `ChangeDetectionStrategy.OnPush` en todos los componentes (requisito clave junto con Signals y Zoneless).
- **Sintaxis de control de flujo nativa:** usa `@if`, `@else`, `@for (...; track ...)` con `@empty`, `@switch` y `@defer` (nunca `*ngIf`, `*ngFor` o `*ngSwitch`).
- **Host bindings:** declara clases, atributos y listeners del host dentro de la propiedad `host: {}` del decorador `@Component` o `@Directive` en lugar de `@HostBinding` / `@HostListener`.
- **Inyección:** usa `private readonly service = inject(MyService);`.

```typescript
import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';

/**
 * Tarjeta reutilizable para mostrar el resumen de un producto.
 */
@Component({
  selector: 'app-product-card',
  imports: [],
  templateUrl: './product-card.html',
  styleUrl: './product-card.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'product-card',
  },
})
export class ProductCardComponent {
  /** Título del producto a mostrar. */
  public readonly title = input.required<string>();

  /** Descripción corta opcional. */
  public readonly description = input<string>('');

  /** Evento emitido cuando el usuario selecciona el producto. */
  public readonly selected = output<void>();
}
```

---

## 3. Componentes Reutilizables (Presentational vs. Container)

- **Componentes UI / Presentacionales (`shared` / `ui`):**
  - No inyectan `UseCases`, `Interactors`, `Repositories` ni `HttpClient`.
  - Reciben datos únicamente por `input()` / `input.required()` y notifican acciones por `output()` o `model()`.
  - Soportan composición con `<ng-content>` (slots nombrados cuando haya múltiples zonas) para evitar configuraciones rígidas con decenas de `@Input`.
  - Usan propiedades accesibles (`aria-*`, etiquetas semánticas HTML).
- **Componentes Container / Pages:**
  - Orquestan `Interactors` o `UseCases`, gestionan carga/error/estado y pasan datos planos a los componentes reutilizables.

---

## 4. Routing y Carga Diferida

- Configura rutas con `loadComponent` o `loadChildren` para lazy loading.
- Habilita `withComponentInputBinding()` en `provideRouter(routes, withComponentInputBinding())` cuando quieras recibir parámetros de ruta o query params directamente como `input()` en el componente.
- Limita los proveedores específicos de una funcionalidad al nivel de ruta (`providers: [...]` en la ruta) para facilitar la liberación de memoria al salir.

---

## 5. Verificación y Referencias Externas

- Para recursos oficiales de Angular 21+ en los que se basa esta skill, consulta [official-sources.md](./references/official-sources.md).
- Al implementar cambios arquitectónicos o componentes nuevos, verifica compilación y tipado ejecutando `npm run build` y las pruebas con `npm test`.
