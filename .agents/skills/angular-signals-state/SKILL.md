---
name: angular-signals-state
description: >-
  Use this skill when managing component or feature state, async data loading,
  or RxJS interoperability with Angular Signals in a zoneless Angular 21+
  application. Covers signal, computed, linkedSignal, effect, toSignal,
  toObservable, and resource/httpResource best practices.
---

# Angular 21+ Signals & Zoneless State Management

Este proyecto opera **sin `zone.js` (Zoneless por defecto)**. La detección de cambios depende explícitamente del grafo reactivo de **Signals** y de límites asíncronos estándar.

---

## 1. Primitivas de Signals

- **Estado mutable local (`signal`):** declara propiedades de estado con `readonly` para proteger la referencia (`readonly items = signal<Item[]>([]);`).
- **Actualizaciones inmutables:** nunca mutes arreglos u objetos dentro de un signal (`items().push(...)` rompe la reactividad). Usa `set()` o `update()` devolviendo nuevas referencias:
  ```typescript
  this.items.update((list) => [...list, newItem]);
  ```
- **Estado derivado (`computed`):** usa `computed()` para todo valor calculado a partir de otros signals. Debe ser **100% puro** (sin efectos secundarios, sin peticiones HTTP ni mutaciones de estado).
- **Estado derivado editable (`linkedSignal`):** úsalo cuando un estado local deba reiniciarse o sincronizarse automáticamente al cambiar un signal fuente, pero también pueda modificarse manualmente desde la UI (por ejemplo, página actual que vuelve a `1` cuando cambia el filtro de búsqueda).
- **Efectos (`effect`):** úsalo con extrema moderación y **únicamente para efectos secundarios reales** (sincronizar `localStorage`, logging, APIs imperativas del DOM). Nunca uses `effect()` para propagar valores hacia otro `signal()` cuando puedas resolverlo con `computed()` o `linkedSignal()`.

---

## 2. Inputs, Outputs y Modelos como Signals

- Usa `input<T>()` y `input.required<T>()` en lugar de `@Input()`.
- Usa `output<T>()` en lugar de `@Output()`.
- Usa `model<T>()` únicamente cuando necesites two-way binding (`[(value)]`).
- Usa `viewChild()` / `contentChild()` (basados en signals) en lugar de `@ViewChild` / `@ContentChild`.

---

## 3. Frontera entre Signals y RxJS

- **Signals:** ideales para estado síncrono de UI en componentes y stores de funcionalidad (`loading`, `error`, `selectedId`, `searchTerm`).
- **RxJS:** ideal en `@infrastructure` y `@application` (`Adapters`, `Repositories`, `UseCases`) para peticiones HTTP, cancelación (`switchMap`), `debounceTime`, streams y orquestación asíncrona compleja.
- **Interop (`@angular/core/rxjs-interop`):**
  - `toSignal(obs$, { initialValue: ... })` para consumir `Observables` de `UseCases` o `valueChanges` en la plantilla sin `async` pipe manual ni fugas de suscripción.
  - `toObservable(mySignal)` para conectar cambios de un signal con operadores RxJS como `debounceTime` + `switchMap`.
  - Para cargas HTTP declarativas simples ligadas a parámetros reactivos, considera `resource` / `httpResource` cuando no necesites pipelines complejos de RxJS.

```typescript
private readonly useCase = inject(GetProductosFinancierosUseCase);

public readonly filtro = signal<string>('');
public readonly productos = toSignal(this.useCase.execute(), { initialValue: null });
public readonly productosFiltrados = computed(() => {
  const termino = this.filtro().trim().toLowerCase();
  const lista = this.productos()?.Datos ?? [];
  return termino
    ? lista.filter((item) => item.Name.toLowerCase().includes(termino))
    : lista;
});
```

---

## 4. Anti-patrones a Evitar en Zoneless

1. **Llamar métodos pesados desde el template (`{{ calcularTotal() }}`):** reemplázalos por `computed()` para evitar recálculos innecesarios y mantener trazabilidad reactiva.
2. **Depender de `Zone.js` o mutaciones silenciosas:** actualizar propiedades planas sin `signal()` dentro de callbacks o suscripciones de Reactive Forms no refresca la vista en modo zoneless (vincula con `toSignal` o signals).
3. **Abusar de `effect()` para sincronizar estados:** genera ciclos difíciles de depurar y orden de ejecución impredecible.
4. **Proveer stores globales cuando el alcance es de ruta:** provee servicios de estado de feature en la ruta correspondiente si no son globales.

---

## 5. Verificación

- Comprueba que no existan importaciones de `zone.js` ni llamadas manuales innecesarias a `ChangeDetectorRef.detectChanges()` cuando el estado pueda expresarse con signals.
- Valida compilación y pruebas ejecutando `npm run build` y `npm test`.
