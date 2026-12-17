import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { IProductoFinancieroInteractor } from '@application';
import {
  ProductoFinancieroRequestModel,
  ProductoFinancieroResponseModel,
  RoutesEnum,
} from '@domain';
import { Observable, of } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ProductActionComponent } from './product-action.component';

describe('ProductActionComponent', () => {
  let component: ProductActionComponent;
  let fixture: ComponentFixture<ProductActionComponent>;
  let routeId: string | null;

  const interactorMock = {
    getProductoFinanciero: vi.fn((id: string) => of(false)),
    getProductosFinancieros: vi.fn((): Observable<ProductoFinancieroResponseModel[]> => of([])),
    postProductoFinanciero: vi.fn((_request: ProductoFinancieroRequestModel) =>
      of(new ProductoFinancieroResponseModel({ id: 'prd-01' })),
    ),
    putProductoFinanciero: vi.fn((_request: ProductoFinancieroRequestModel) =>
      of(new ProductoFinancieroResponseModel({ id: 'prd-01' })),
    ),
  };
  const routerMock = {
    navigate: vi.fn(() => Promise.resolve(true)),
  };

  beforeEach(async () => {
    routeId = null;
    interactorMock.getProductoFinanciero.mockReset();
    interactorMock.getProductoFinanciero.mockReturnValue(of(false));
    interactorMock.getProductosFinancieros.mockReset();
    interactorMock.getProductosFinancieros.mockReturnValue(of([]));
    interactorMock.postProductoFinanciero.mockReset();
    interactorMock.postProductoFinanciero.mockReturnValue(
      of(new ProductoFinancieroResponseModel({ id: 'prd-01' })),
    );
    interactorMock.putProductoFinanciero.mockReset();
    interactorMock.putProductoFinanciero.mockReturnValue(
      of(new ProductoFinancieroResponseModel({ id: 'prd-01' })),
    );
    routerMock.navigate.mockReset();
    routerMock.navigate.mockResolvedValue(true);

    await TestBed.configureTestingModule({
      imports: [ProductActionComponent],
      providers: [
        { provide: IProductoFinancieroInteractor, useValue: interactorMock },
        { provide: Router, useValue: routerMock },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: {
                get: (key: string) => (key === 'id' ? routeId : null),
              },
            },
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductActionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should start with both buttons disabled while the form is pristine', () => {
    const resetButton: HTMLButtonElement = fixture.nativeElement.querySelector(
      '.product-action__reset button',
    );
    const submitButton: HTMLButtonElement = fixture.nativeElement.querySelector(
      '.product-action__submit button',
    );

    expect(component).toBeTruthy();
    expect(resetButton.disabled).toBe(true);
    expect(submitButton.disabled).toBe(true);
  });

  it('should navigate back to the product table', () => {
    const backButton: HTMLButtonElement =
      fixture.nativeElement.querySelector('.product-action__back');

    backButton.click();

    expect(routerMock.navigate).toHaveBeenCalledWith(['/', RoutesEnum.HOME]);
  });

  it('should enable reset after a change and disable both buttons again after resetting', () => {
    const nameInput: HTMLInputElement = fixture.nativeElement.querySelector('#product-name');
    nameInput.value = 'Tarjeta';
    nameInput.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();

    const resetButton: HTMLButtonElement = fixture.nativeElement.querySelector(
      '.product-action__reset button',
    );
    const submitButton: HTMLButtonElement = fixture.nativeElement.querySelector(
      '.product-action__submit button',
    );

    expect(resetButton.disabled).toBe(false);
    expect(submitButton.disabled).toBe(true);

    resetButton.click();
    fixture.detectChanges();

    expect(resetButton.disabled).toBe(true);
    expect(submitButton.disabled).toBe(true);
  });

  it('should accept the current local date as the release date', () => {
    const today = new Date();
    const localDate = [
      today.getFullYear(),
      String(today.getMonth() + 1).padStart(2, '0'),
      String(today.getDate()).padStart(2, '0'),
    ].join('-');

    component.form.controls.date_release.setValue(localDate);

    expect(component.form.controls.date_release.valid).toBe(true);
  });

  it('should enforce the backend minimum name length', () => {
    component.form.controls.name.setValue('ABCDE');
    expect(component.form.controls.name.hasError('minlength')).toBe(true);

    component.form.controls.name.setValue('ABCDEF');
    expect(component.form.controls.name.valid).toBe(true);
  });

  it('should verify the ID only after the user stops typing', async () => {
    vi.useFakeTimers();
    interactorMock.getProductoFinanciero.mockReturnValue(of(true));

    const idInput: HTMLInputElement = fixture.nativeElement.querySelector('#product-id');
    idInput.value = 'prd-01';
    idInput.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();

    expect(interactorMock.getProductoFinanciero).not.toHaveBeenCalled();

    await vi.advanceTimersByTimeAsync(400);
    await vi.runAllTimersAsync();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(interactorMock.getProductoFinanciero).toHaveBeenCalledOnce();
    expect(component.form.controls.id.hasError('idAlreadyExists')).toBe(true);
    expect(fixture.nativeElement.textContent).toContain('Este ID ya está registrado.');
  });

  it('should create a product with the revision date one year after release', async () => {
    vi.useFakeTimers();
    component.form.controls.id.setValue('prd-01');
    component.form.controls.name.setValue('Tarjeta Oro');
    component.form.controls.description.setValue('Tarjeta de crédito internacional');
    component.form.controls.logo.setValue('https://example.test/logo.png');
    component.form.controls.date_release.setValue('2099-05-04');
    component.form.controls.id.markAsDirty();
    component.form.controls.name.markAsDirty();
    component.form.controls.description.markAsDirty();
    component.form.controls.logo.markAsDirty();
    component.form.controls.date_release.markAsDirty();
    fixture.detectChanges();

    await vi.advanceTimersByTimeAsync(400);
    await vi.runAllTimersAsync();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(
      (fixture.nativeElement.querySelector('#product-revision-date') as HTMLInputElement).value,
    ).toBe('2100-05-04');
    expect(
      (fixture.nativeElement.querySelector('.product-action__submit button') as HTMLButtonElement)
        .disabled,
    ).toBe(false);

    const form: HTMLFormElement = fixture.nativeElement.querySelector('form');
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));

    expect(interactorMock.postProductoFinanciero).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 'prd-01',
        date_release: new Date(2099, 4, 4),
        date_revision: new Date(2100, 4, 4),
      }),
    );
    expect(routerMock.navigate).toHaveBeenCalled();
  });

  it('should reset all fields and disable reset again', () => {
    component.form.controls.name.setValue('Tarjeta Oro');
    component.form.controls.name.markAsDirty();
    fixture.detectChanges();

    const resetButton: HTMLButtonElement = fixture.nativeElement.querySelector(
      '.product-action__reset button',
    );
    resetButton.click();
    fixture.detectChanges();

    expect(component.form.controls.name.value).toBe('');
    expect(resetButton.disabled).toBe(true);
  });

  it('should load the selected product with a disabled ID and update without checking it', async () => {
    fixture.destroy();
    routeId = 'prd-01';
    const releaseDate = new Date();
    const revisionDate = new Date(releaseDate);
    revisionDate.setFullYear(revisionDate.getFullYear() + 1);
    interactorMock.getProductosFinancieros.mockReturnValue(
      of([
        new ProductoFinancieroResponseModel({
          id: 'prd-01',
          name: 'Tarjeta Oro',
          description: 'Tarjeta para compras internacionales',
          logo: 'https://example.test/logo.png',
          date_release: releaseDate,
          date_revision: revisionDate,
        }),
      ]),
    );

    fixture = TestBed.createComponent(ProductActionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const idInput: HTMLInputElement = fixture.nativeElement.querySelector('#product-id');
    const resetButton: HTMLButtonElement = fixture.nativeElement.querySelector(
      '.product-action__reset button',
    );
    const submitButton: HTMLButtonElement = fixture.nativeElement.querySelector(
      '.product-action__submit button',
    );

    expect(idInput.value).toBe('prd-01');
    expect(idInput.disabled).toBe(true);
    expect(component.form.controls.date_release.valid).toBe(true);
    expect(submitButton.textContent).toContain('Actualizar');
    expect(resetButton.disabled).toBe(true);
    expect(submitButton.disabled).toBe(true);
    expect(interactorMock.getProductoFinanciero).not.toHaveBeenCalled();

    component.form.controls.name.setValue('Tarjeta Oro Plus');
    component.form.controls.name.markAsDirty();
    fixture.detectChanges();
    expect(resetButton.disabled).toBe(false);
    expect(submitButton.disabled).toBe(false);

    const form: HTMLFormElement = fixture.nativeElement.querySelector('form');
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));

    expect(interactorMock.putProductoFinanciero).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 'prd-01',
        name: 'Tarjeta Oro Plus',
      }),
    );
    expect(interactorMock.postProductoFinanciero).not.toHaveBeenCalled();
    expect(routerMock.navigate).toHaveBeenCalled();
  });

  it('should show an error when the requested product does not exist', async () => {
    fixture.destroy();
    routeId = 'missing-id';

    fixture = TestBed.createComponent(ProductActionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain(
      'No se encontró el producto que deseas editar.',
    );
    expect(fixture.nativeElement.querySelector('form')).toBeNull();
  });

  it('should cancel product loading when the edit page is destroyed', async () => {
    fixture.destroy();
    routeId = 'prd-01';
    const teardown = vi.fn();
    interactorMock.getProductosFinancieros.mockReturnValue(
      new Observable<ProductoFinancieroResponseModel[]>(() => teardown),
    );

    fixture = TestBed.createComponent(ProductActionComponent);
    fixture.detectChanges();
    const loadingStatus: HTMLElement = fixture.nativeElement.querySelector('[role="status"]');

    expect(loadingStatus.getAttribute('aria-label')).toBe('Cargando datos del producto');
    expect(fixture.nativeElement.querySelector('app-skeleton-component')).not.toBeNull();
    expect(teardown).not.toHaveBeenCalled();

    fixture.destroy();

    expect(teardown).toHaveBeenCalledOnce();
  });
});
