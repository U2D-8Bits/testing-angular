---
name: angular-forms-testing
description: >-
  Use this skill when building or testing Angular Reactive Forms, custom sync
  and async validators, or unit/component tests with Vitest in a zoneless
  Angular 21+ application.
---

# Angular 21+ Reactive Forms & Vitest Testing (Zoneless)

Este proyecto utiliza **Vitest** (`vitest`) como test runner predeterminado y **detección de cambios Zoneless** (sin `zone.js`).

---

## 1. Buenas Prácticas con Reactive Forms en Angular 21+

- **Formularios tipados (`NonNullableFormBuilder`):** inyecta `NonNullableFormBuilder` (o `FormBuilder`) con `inject()` y define controles tipados explícitamente para evitar valores `null` inesperados tras `reset()`.
- **Separación de responsabilidades (SOLID):**
  - Los validadores puros y reutilizables (ej. validación de fechas, rangos, formatos) viven en funciones puras independientes para poder probarlos de forma unitaria y reutilizarlos entre formularios.
  - Los validadores asíncronos (ej. verificar existencia de un `id` contra un `UseCase` / `IProductoFinancieroAdapter`) deben inyectar la abstracción (`UseCase` o contrato), aplicar `debounceTime` / `switchMap` cuando aplique y manejar errores retornando `null` o un error tipado sin romper el flujo.
- **Compatibilidad Zoneless en plantillas:**
  - En modo zoneless, `setValue()` o `patchValue()` sobre un `FormGroup` actualiza el modelo del formulario pero **no dispara automáticamente** una nueva evaluación de propiedades derivadas del template si no hay signals conectados.
  - Conecta `form.statusChanges` / `form.valueChanges` mediante `toSignal()` (con `initialValue`) o refleja los estados visuales con Signals para que la plantilla se actualice de forma fiable.
- *(Nota Angular 21+)*: Signal Forms (`@angular/forms/signals`) existe en fase experimental; en este proyecto prioriza **Reactive Forms tipados** salvo que se solicite explícitamente experimentar con Signal Forms.

---

## 2. Testing de Reactive Forms y Componentes con Vitest (Zoneless)

### Reglas fundamentales para tests Zoneless

1. **No uses `fakeAsync`, `tick()` ni `flush()`:** dependen de `zone.js` y fallan en entornos zoneless.
2. **Usa `async/await` + `await fixture.whenStable()`:** tras crear el componente, modificar valores o despachar eventos del DOM, espera a que Angular estabilice el árbol de vistas y signals.
3. **Mocks con Vitest (`vi`):** usa `vi.fn()`, `vi.spyOn()`, `vi.useFakeTimers()`, `vi.advanceTimersByTime()` y `vi.runAllTimersAsync()` en lugar de `jasmine.createSpy` o `jasmine.clock()`.
4. **Mocks desacoplados por DIP:** en pruebas de componentes o interactors, provee mocks de `UseCases` o contratos abstractos (`{ provide: IProductoFinancieroAdapter, useValue: mockAdapter }`) sin depender de llamadas HTTP reales (o usa `provideHttpClientTesting()` únicamente cuando pruebes el `Repository` en `infrastructure`).

### Patrón recomendado para probar un componente con Reactive Forms

```typescript
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MyFormComponent } from './my-form.component';

describe('MyFormComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MyFormComponent],
    }).compileComponents();
  });

  it('debe validar el formulario al interactuar con el input y enviar', async () => {
    const fixture = TestBed.createComponent(MyFormComponent);
    await fixture.whenStable();

    const input: HTMLInputElement =
      fixture.nativeElement.querySelector('input[formControlName="name"]');

    // Simular escritura real del usuario y pérdida de foco
    input.value = 'Tarjeta Oro';
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new Event('blur'));

    await fixture.whenStable();

    expect(fixture.componentInstance.form.controls.name.value).toBe('Tarjeta Oro');
    expect(fixture.componentInstance.form.controls.name.valid).toBe(true);
  });
});
```

### Pruebas de validadores asíncronos o debounce con Vitest

```typescript
it('debe ejecutar el validador asíncrono tras el debounce', async () => {
  vi.useFakeTimers();

  const fixture = TestBed.createComponent(MyFormComponent);
  await fixture.whenStable();

  fixture.componentInstance.form.controls.id.setValue('trj-01');
  vi.advanceTimersByTime(300);
  await vi.runAllTimersAsync();
  await fixture.whenStable();

  expect(fixture.componentInstance.form.controls.id.hasError('idExists')).toBe(true);

  vi.useRealTimers();
});
```

### Cobertura mínima recomendada por funcionalidad

- **Validadores puros / Mappers / UseCases:** pruebas unitarias directas sin `TestBed` cuando no usen inyección de dependencias Angular (rápidas y aisladas).
- **Reactive Forms en componentes:**
  1. Estado inicial del formulario (inválido si hay campos requeridos, botón de envío deshabilitado).
  2. Errores por campo tras `input` + `blur` (`required`, `minlength`, validadores personalizados y asíncronos).
  3. Envío exitoso cuando el formulario es válido verificando que se invoque el `UseCase` / `Interactor` con los datos esperados.
  4. Manejo de errores devueltos por el `UseCase` / `Interactor` en la UI.

---

## 3. Verificación

Ejecuta la suite completa con:

```bash
npm test
```

En Vitest con Watch desactivado para CI o verificación puntual:

```bash
npx ng test --watch=false
```
