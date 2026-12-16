import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { IProductoFinancieroInteractor } from '@application';
import { ProductoFinancieroResponseModel, RoutesEnum } from '@domain';
import { NEVER, Observable, of, throwError } from 'rxjs';
import { HomeComponent } from './home.component';

describe('HomeComponent', () => {
  let fixture: ComponentFixture<HomeComponent>;

  const interactorMock = {
    getProductosFinancieros: vi.fn((): Observable<ProductoFinancieroResponseModel[]> => of([])),
  };

  beforeEach(async () => {
    interactorMock.getProductosFinancieros.mockReset();
    interactorMock.getProductosFinancieros.mockReturnValue(of([]));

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
    fixture = TestBed.createComponent(HomeComponent);
    fixture.detectChanges();
    await fixture.whenStable();
  }

  it('should create', async () => {
    await renderHome();

    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should render products returned by the interactor in the table', async () => {
    interactorMock.getProductosFinancieros.mockReturnValue(
      of([
        new ProductoFinancieroResponseModel({
          id: 'prod-01',
          name: 'Tarjeta Oro',
          description: 'Tarjeta con beneficios especiales',
          logo: 'https://example.com/tarjeta-oro.png',
          date_release: new Date('2026-12-15T00:00:00.000Z'),
          date_revision: new Date('2027-12-15T00:00:00.000Z'),
        }),
      ]),
    );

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

    expect(fixture.nativeElement.textContent).toContain('Cargando productos financieros');
  });

  it('should unsubscribe from the product request when the page is destroyed', async () => {
    const teardown = vi.fn();
    interactorMock.getProductosFinancieros.mockReturnValue(
      new Observable<ProductoFinancieroResponseModel[]>(() => teardown),
    );

    await renderHome();
    fixture.destroy();

    expect(teardown).toHaveBeenCalledOnce();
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
    const navigate = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    const addButton: HTMLButtonElement =
      fixture.nativeElement.querySelector('.data-table__add button');

    addButton.click();

    expect(navigate).toHaveBeenCalledWith(['/', RoutesEnum.PRODUCT_ACTION]);
  });

  it('should navigate to the selected product edit form from its context menu', async () => {
    interactorMock.getProductosFinancieros.mockReturnValue(
      of([
        new ProductoFinancieroResponseModel({
          id: 'prod-01',
          name: 'Tarjeta Oro',
          description: 'Tarjeta con beneficios especiales',
          logo: 'https://example.com/tarjeta-oro.png',
          date_release: new Date('2026-12-15T00:00:00.000Z'),
          date_revision: new Date('2027-12-15T00:00:00.000Z'),
        }),
      ]),
    );

    await renderHome();

    const router = TestBed.inject(Router);
    const navigate = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    const menuButton: HTMLButtonElement = fixture.nativeElement.querySelector(
      '.data-table__row-action button',
    );
    menuButton.click();
    fixture.detectChanges();

    const editAction: HTMLButtonElement = fixture.nativeElement.querySelector(
      '[role="menuitem"]',
    );
    editAction.click();

    expect(navigate).toHaveBeenCalledWith(['/', RoutesEnum.PRODUCT_ACTION, 'prod-01']);
  });
});
