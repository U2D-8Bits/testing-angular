import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ExcepcionClienteError, ProductoFinancieroRequestEntity } from '@domain';
import { firstValueFrom } from 'rxjs';
import { environment } from '@environment';
import { ProductoFinancieroAdapter } from './producto-financiero.dapter';

describe('ProductoFinancieroAdapter', () => {
  const productoApi = {
    id: 'trj-crd',
    name: 'Tarjetas de Crédito',
    description: 'Tarjeta de consumo bajo la modalidad de crédito',
    logo: 'https://example.com/visa.jpg',
    date_release: '2026-12-15T00:00:00.000+00:00',
    date_revision: '2027-12-15T00:00:00.000+00:00',
  };
  const productoEntidad = new ProductoFinancieroRequestEntity({
    Id: 'trj-crd',
    Name: 'Tarjetas de Crédito',
    Description: 'Tarjeta de consumo bajo la modalidad de crédito',
    Logo: 'https://example.com/visa.jpg',
    Date_release: new Date(2026, 11, 15),
    Date_revision: new Date(2027, 11, 15),
  });
  let adapter: ProductoFinancieroAdapter;
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ProductoFinancieroAdapter, provideHttpClient(), provideHttpClientTesting()],
    });

    adapter = TestBed.inject(ProductoFinancieroAdapter);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('obtiene un arreglo filtrado por authorId y mapea fechas sin desfase de día', async () => {
    const responsePromise = firstValueFrom(adapter.getProductosFinancieros());
    const request = httpTestingController.expectOne(environment.apiBaseUrl);

    expect(request.request.method).toBe('GET');
    expect(request.request.headers.get('authorId')).toBe(environment.authorId);
    request.flush([productoApi]);

    const [producto] = await responsePromise;
    expect(producto.Id).toBe('trj-crd');
    expect(producto.Date_release).toEqual(new Date(2026, 11, 15));
    expect(producto.Date_revision).toEqual(new Date(2027, 11, 15));
  });

  it('crea el producto con campos API y fechas date-only', async () => {
    const responsePromise = firstValueFrom(adapter.postProductoFinanciero(productoEntidad));
    const request = httpTestingController.expectOne(environment.apiBaseUrl);

    expect(request.request.method).toBe('POST');
    expect(request.request.headers.get('authorId')).toBe(environment.authorId);
    expect(request.request.body).toEqual({
      id: 'trj-crd',
      name: 'Tarjetas de Crédito',
      description: 'Tarjeta de consumo bajo la modalidad de crédito',
      logo: 'https://example.com/visa.jpg',
      date_release: '2026-12-15',
      date_revision: '2027-12-15',
    });
    request.flush([productoApi], { status: 200, statusText: 'OK' });

    expect((await responsePromise).Id).toBe('trj-crd');
  });

  it('actualiza mediante PUT al endpoint base enviando el id en el body', async () => {
    const responsePromise = firstValueFrom(adapter.putProductoFinanciero(productoEntidad));
    const request = httpTestingController.expectOne(environment.apiBaseUrl);

    expect(request.request.method).toBe('PUT');
    expect(request.request.headers.get('authorId')).toBe(environment.authorId);
    expect(request.request.body.id).toBe('trj-crd');
    expect(request.request.body.date_release).toBe('2026-12-15');
    request.flush([productoApi], { status: 200, statusText: 'OK' });

    expect((await responsePromise).Name).toBe('Tarjetas de Crédito');
  });

  it('elimina usando el query param id, authorId y respuesta de texto', async () => {
    const responsePromise = firstValueFrom(adapter.deleteProductoFinanciero('trj-crd'));
    const request = httpTestingController.expectOne(`${environment.apiBaseUrl}?id=trj-crd`);

    expect(request.request.method).toBe('DELETE');
    expect(request.request.headers.get('authorId')).toBe(environment.authorId);
    request.flush('Product successfully removed');

    expect(await responsePromise).toBe('Product successfully removed');
  });

  it('verifica el id mediante query param sin enviar el header de autor', async () => {
    const responsePromise = firstValueFrom(adapter.getProductoFinanciero('trj-crd'));
    const request = httpTestingController.expectOne(
      `${environment.apiBaseUrl}/verification?id=trj-crd`,
    );

    expect(request.request.method).toBe('GET');
    expect(request.request.headers.has('authorId')).toBe(false);
    request.flush(true);

    expect(await responsePromise).toBe(true);
  });

  it('propaga errores 206 de validación del backend con su status y campos', async () => {
    const responsePromise = firstValueFrom(adapter.postProductoFinanciero(productoEntidad));
    const request = httpTestingController.expectOne(environment.apiBaseUrl);
    request.flush(
      { name: 'no debe ser nulo' },
      { status: 206, statusText: 'Partial Content' },
    );

    await expect(responsePromise).rejects.toMatchObject({
      status: 206,
      message: 'name: no debe ser nulo',
      responseData: { name: 'no debe ser nulo' },
    } satisfies Partial<ExcepcionClienteError>);
  });

  it('conserva errores HTTP y mensajes de texto devueltos por el backend', async () => {
    const responsePromise = firstValueFrom(adapter.deleteProductoFinanciero('inexistente'));
    const request = httpTestingController.expectOne(`${environment.apiBaseUrl}?id=inexistente`);
    request.flush('Not product found with that id', {
      status: 404,
      statusText: 'Not Found',
    });

    await expect(responsePromise).rejects.toMatchObject({
      status: 404,
      message: 'Not product found with that id',
      responseData: 'Not product found with that id',
    } satisfies Partial<ExcepcionClienteError>);
  });
});
