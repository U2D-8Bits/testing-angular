import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { IProductoFinancieroInteractor } from '@application';
import { ProductoFinancieroResponseModel, RoutesEnum } from '@domain';
import { NEVER, Observable, of, throwError } from 'rxjs';
import { HomeComponent } from './home.component';

describe('HomeComponent', () => {
  let fixture: ComponentFixture<HomeComponent>;

  const productoPrueba = new ProductoFinancieroResponseModel({
    id: 'prod-01',
    name: 'Tarjeta Oro',
    description: 'Tarjeta con beneficios especiales',
    logo: 'https://example.com/tarjeta-oro.png',
    date_release: new Date('2026-12-15T00:00:00.000Z'),
    date_revision: new Date('2027-12-15T00:00:00.000Z'),
  });

  const interactorMock = {
    getProductosFinancieros: jest.fn((): Observable<ProductoFinancieroResponseModel[]> => of([])),
    deleteProductoFinanciero: jest.fn((id: string): Observable<string> =>
      of(`Producto ${id} eliminado correctamente.`),
    ),
  };

  beforeEach(async () => {
    interactorMock.getProductosFinancieros.mockReset();
    interactorMock.getProductosFinancieros.mockReturnValue(of([]));
    interactorMock.deleteProductoFinanciero.mockReset();
    interactorMock.deleteProductoFinanciero.mockReturnValue(
      of('Producto eliminado correctamente.'),
    );

    await TestBed.configureTestingModule({
      imports: [HomeComponent],
      providers: [
        provideRouter([]),
        {
          provide: IProductoFinancieroInteractor,
          useValue: interactorMock,
        },
      ],
    }).compileComponents();
  });

  async function renderHome(): Promise<void> {
    Object.defineProperty(HTMLDialogElement.prototype, 'showModal', {
      configurable: true,
      value: function (this: HTMLDialogElement): void {
        this.setAttribute('open', '');
      },
    });
    Object.defineProperty(HTMLDialogElement.prototype, 'close', {
      configurable: true,
      value: function (this: HTMLDialogElement): void {
        this.removeAttribute('open');
      },
    });
    fixture = TestBed.createComponent(HomeComponent);
    fixture.detectChanges();
    await fixture.whenStable();
  }

  function abrirConfirmacionDeEliminacion(): void {
    const menuButton: HTMLButtonElement = fixture.nativeElement.querySelector(
      '.data-table__row-action button',
    );
    menuButton.click();
    fixture.detectChanges();

    const deleteAction: HTMLButtonElement =
      fixture.nativeElement.querySelectorAll('[role="menuitem"]')[1];
    deleteAction.click();
    fixture.detectChanges();
  }

  it('should create', async () => {
    await renderHome();

    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should render products returned by the interactor in the table', async () => {
    interactorMock.getProductosFinancieros.mockReturnValue(of([productoPrueba]));

    await renderHome();

    const content = fixture.nativeElement.textContent as string;
    const logo: HTMLImageElement = fixture.nativeElement.querySelector('img');

    expect(content).toContain('Tarjeta Oro');
    expect(content).toContain('Tarjeta con beneficios especiales');
    expect(content).toContain('15/12/2026');
    expect(content).toContain('15/12/2027');
    expect(logo.getAttribute('src')).toBe('https://example.com/tarjeta-oro.png');
  });

  it('should show a loading state until the interactor responds', async () => {
    interactorMock.getProductosFinancieros.mockReturnValue(NEVER);

    await renderHome();

    const loadingStatus: HTMLElement = fixture.nativeElement.querySelector('[role="status"]');

    expect(loadingStatus.getAttribute('aria-label')).toBe('Cargando productos financieros');
    expect(fixture.nativeElement.querySelector('app-skeleton-component')).not.toBeNull();
  });

  it('should unsubscribe from the product request when the page is destroyed', async () => {
    const teardown = jest.fn();
    interactorMock.getProductosFinancieros.mockReturnValue(
      new Observable<ProductoFinancieroResponseModel[]>(() => teardown),
    );

    await renderHome();
    fixture.destroy();

    expect(teardown).toHaveBeenCalledTimes(1);
  });

  it('should display an error instead of an empty table when loading fails', async () => {
    interactorMock.getProductosFinancieros.mockReturnValue(
      throwError(() => new Error('Servicio no disponible')),
    );

    await renderHome();

    expect(fixture.nativeElement.querySelector('[role="alert"]').textContent).toContain(
      'Servicio no disponible',
    );
    expect(fixture.nativeElement.querySelector('app-table-component')).toBeNull();
  });

  it('should navigate to the product registration form when add is requested', async () => {
    await renderHome();
    const router = TestBed.inject(Router);
    const navigate = jest.spyOn(router, 'navigate').mockResolvedValue(true);
    const addButton: HTMLButtonElement =
      fixture.nativeElement.querySelector('.data-table__add button');

    addButton.click();

    expect(navigate).toHaveBeenCalledWith(['/', RoutesEnum.PRODUCT_ACTION]);
  });

  it('should navigate to the selected product edit form from its context menu', async () => {
    interactorMock.getProductosFinancieros.mockReturnValue(of([productoPrueba]));

    await renderHome();

    const router = TestBed.inject(Router);
    const navigate = jest.spyOn(router, 'navigate').mockResolvedValue(true);
    const menuButton: HTMLButtonElement = fixture.nativeElement.querySelector(
      '.data-table__row-action button',
    );
    menuButton.click();
    fixture.detectChanges();

    const editAction: HTMLButtonElement = fixture.nativeElement.querySelector('[role="menuitem"]');
    editAction.click();

    expect(navigate).toHaveBeenCalledWith(['/', RoutesEnum.PRODUCT_ACTION, 'prod-01']);
  });

  it('should open the product-specific confirmation and cancel without deleting', async () => {
    interactorMock.getProductosFinancieros.mockReturnValue(of([productoPrueba]));
    await renderHome();

    abrirConfirmacionDeEliminacion();

    const confirmation: HTMLElement = fixture.nativeElement.querySelector(
      '.confirmation-modal__message',
    );
    const cancelButton: HTMLButtonElement = fixture.nativeElement.querySelector(
      '.confirmation-modal__actions .button--secondary',
    );

    expect(confirmation.textContent).toContain('Tarjeta Oro');
    expect(
      fixture.nativeElement.querySelector('.confirmation-modal__actions').textContent,
    ).toContain('Eliminar');

    cancelButton.click();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.confirmation-modal__message').textContent).toBe(
      '',
    );
    expect(fixture.nativeElement.textContent).toContain('Tarjeta Oro');
    expect(interactorMock.deleteProductoFinanciero).not.toHaveBeenCalled();
  });

  it('should delete the confirmed product and remove it from the table', async () => {
    interactorMock.getProductosFinancieros.mockReturnValue(of([productoPrueba]));
    await renderHome();

    abrirConfirmacionDeEliminacion();

    const confirmButton: HTMLButtonElement = fixture.nativeElement.querySelector(
      '.confirmation-modal__actions .button--primary',
    );
    confirmButton.click();
    fixture.detectChanges();

    expect(interactorMock.deleteProductoFinanciero).toHaveBeenCalledWith('prod-01');
    expect(fixture.nativeElement.querySelector('tbody').textContent).not.toContain('Tarjeta Oro');
  });

  it('should keep the product and show an error when deletion fails', async () => {
    interactorMock.getProductosFinancieros.mockReturnValue(of([productoPrueba]));
    interactorMock.deleteProductoFinanciero.mockReturnValue(
      throwError(() => new Error('No fue posible eliminar el producto.')),
    );
    await renderHome();

    abrirConfirmacionDeEliminacion();

    const confirmButton: HTMLButtonElement = fixture.nativeElement.querySelector(
      '.confirmation-modal__actions .button--primary',
    );
    confirmButton.click();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('tbody').textContent).toContain('Tarjeta Oro');
    expect(fixture.nativeElement.querySelector('.confirmation-modal__error').textContent).toContain(
      'No fue posible eliminar el producto.',
    );
  });
});
