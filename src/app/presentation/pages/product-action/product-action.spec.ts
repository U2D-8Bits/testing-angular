import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { IProductoFinancieroInteractor } from '@application';
import { ProductoFinancieroRequestModel, ProductoFinancieroResponseModel } from '@domain';
import { of } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ProductActionComponent } from './product-action.component';

describe('ProductActionComponent', () => {
  let component: ProductActionComponent;
  let fixture: ComponentFixture<ProductActionComponent>;

  const interactorMock = {
    getProductoFinanciero: vi.fn((id: string) => of(false)),
    postProductoFinanciero: vi.fn((_request: ProductoFinancieroRequestModel) =>
      of(new ProductoFinancieroResponseModel({ id: 'prd-01' })),
    ),
  };
  const routerMock = {
    navigate: vi.fn(() => Promise.resolve(true)),
  };

  beforeEach(async () => {
    interactorMock.getProductoFinanciero.mockReset();
    interactorMock.getProductoFinanciero.mockReturnValue(of(false));
    interactorMock.postProductoFinanciero.mockReset();
    interactorMock.postProductoFinanciero.mockReturnValue(
      of(new ProductoFinancieroResponseModel({ id: 'prd-01' })),
    );
    routerMock.navigate.mockReset();
    routerMock.navigate.mockResolvedValue(true);

    await TestBed.configureTestingModule({
      imports: [ProductActionComponent],
      providers: [
        { provide: IProductoFinancieroInteractor, useValue: interactorMock },
        { provide: Router, useValue: routerMock },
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

  it('should create with submit disabled and reset enabled', () => {
    const resetButton: HTMLButtonElement =
      fixture.nativeElement.querySelector('.product-action__reset button');
    const submitButton: HTMLButtonElement =
      fixture.nativeElement.querySelector('.product-action__submit button');

    expect(component).toBeTruthy();
    expect(resetButton.disabled).toBe(false);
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

  it('should reset all fields while keeping reset enabled', () => {
    component.form.controls.name.setValue('Tarjeta Oro');
    fixture.detectChanges();

    const resetButton: HTMLButtonElement =
      fixture.nativeElement.querySelector('.product-action__reset button');
    resetButton.click();
    fixture.detectChanges();

    expect(component.form.controls.name.value).toBe('');
    expect(resetButton.disabled).toBe(false);
  });
});
