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

  it('obtiene los productos del campo data y mapea fechas sin desfase de día', async () => {
    const responsePromise = firstValueFrom(adapter.getProductosFinancieros());
    const request = httpTestingController.expectOne(environment.apiBaseUrl);

    expect(request.request.method).toBe('GET');
    expect(request.request.headers.has('authorId')).toBe(false);
    request.flush({ data: [productoApi] });

    const [producto] = await responsePromise;
    expect(producto.Id).toBe('trj-crd');
    expect(producto.Date_release).toEqual(new Date(2026, 11, 15));
    expect(producto.Date_revision).toEqual(new Date(2027, 11, 15));
  });

  it('crea el producto con campos API y fechas date-only', async () => {
    const responsePromise = firstValueFrom(adapter.postProductoFinanciero(productoEntidad));
    const request = httpTestingController.expectOne(environment.apiBaseUrl);

    expect(request.request.method).toBe('POST');
    expect(request.request.headers.has('authorId')).toBe(false);
    expect(request.request.body).toEqual({
      id: 'trj-crd',
      name: 'Tarjetas de Crédito',
      description: 'Tarjeta de consumo bajo la modalidad de crédito',
      logo: 'https://example.com/visa.jpg',
      date_release: '2026-12-15',
      date_revision: '2027-12-15',
    });
    request.flush(
      { message: 'Product added successfully', data: productoApi },
      { status: 200, statusText: 'OK' },
    );

    expect((await responsePromise).Id).toBe('trj-crd');
  });

  it('actualiza mediante PUT en la ruta del producto', async () => {
    const responsePromise = firstValueFrom(adapter.putProductoFinanciero(productoEntidad));
    const request = httpTestingController.expectOne(`${environment.apiBaseUrl}/trj-crd`);

    expect(request.request.method).toBe('PUT');
    expect(request.request.headers.has('authorId')).toBe(false);
    expect(request.request.body.id).toBe('trj-crd');
    expect(request.request.body.date_release).toBe('2026-12-15');
    request.flush(
      { message: 'Product updated successfully', data: productoApi },
      { status: 200, statusText: 'OK' },
    );

    expect((await responsePromise).Name).toBe('Tarjetas de Crédito');
  });

  it('rechaza una actualización sin identificador antes de realizar la petición', async () => {
    const responsePromise = firstValueFrom(
      adapter.putProductoFinanciero(new ProductoFinancieroRequestEntity({ Id: '  ' })),
    );

    await expect(responsePromise).rejects.toThrow(
      'Se requiere el ID del producto para actualizarlo.',
    );
    httpTestingController.expectNone((request) => request.method === 'PUT');
  });

  it('elimina usando el id en la ruta y lee el mensaje de confirmación', async () => {
    const responsePromise = firstValueFrom(adapter.deleteProductoFinanciero('trj-crd'));
    const request = httpTestingController.expectOne(`${environment.apiBaseUrl}/trj-crd`);

    expect(request.request.method).toBe('DELETE');
    expect(request.request.headers.has('authorId')).toBe(false);
    request.flush({ message: 'Product removed successfully' });

    expect(await responsePromise).toBe('Product removed successfully');
  });

  it('verifica el id en la ruta sin enviar un header de autor', async () => {
    const responsePromise = firstValueFrom(adapter.getProductoFinanciero('trj-crd'));
    const request = httpTestingController.expectOne(
      `${environment.apiBaseUrl}/verification/trj-crd`,
    );

    expect(request.request.method).toBe('GET');
    expect(request.request.headers.has('authorId')).toBe(false);
    request.flush(true);

    expect(await responsePromise).toBe(true);
  });

  it('propaga errores 400 de validación del backend con su status y mensaje', async () => {
    const responsePromise = firstValueFrom(adapter.postProductoFinanciero(productoEntidad));
    const request = httpTestingController.expectOne(environment.apiBaseUrl);
    request.flush(
      { name: 'BadRequestError', message: 'Duplicate identifier found in the database' },
      { status: 400, statusText: 'Bad Request' },
    );

    await expect(responsePromise).rejects.toMatchObject({
      status: 400,
      message: 'Duplicate identifier found in the database',
      responseData: {
        name: 'BadRequestError',
        message: 'Duplicate identifier found in the database',
      },
    } satisfies Partial<ExcepcionClienteError>);
  });

  it('conserva errores HTTP y mensajes de texto devueltos por el backend', async () => {
    const responsePromise = firstValueFrom(adapter.deleteProductoFinanciero('inexistente'));
    const request = httpTestingController.expectOne(`${environment.apiBaseUrl}/inexistente`);
    request.flush(
      { name: 'NotFoundError', message: 'Not product found with that identifier' },
      {
        status: 404,
        statusText: 'Not Found',
      },
    );

    await expect(responsePromise).rejects.toMatchObject({
      status: 404,
      message: 'Not product found with that identifier',
      responseData: {
        name: 'NotFoundError',
        message: 'Not product found with that identifier',
      },
    } satisfies Partial<ExcepcionClienteError>);
  });

  it('normaliza respuestas parciales y errores con cuerpos de distintos formatos', async () => {
    const responsePromise = firstValueFrom(adapter.postProductoFinanciero(productoEntidad));
    const request = httpTestingController.expectOne(environment.apiBaseUrl);
    request.flush(
      { field: 'El identificador ya existe', ignored: 1 },
      { status: 206, statusText: 'Partial Content' },
    );

    await expect(responsePromise).rejects.toMatchObject({
      status: 206,
      message: 'field: El identificador ya existe',
      method: 'POST',
    });

    const stringResponse = firstValueFrom(adapter.putProductoFinanciero(productoEntidad));
    const putRequest = httpTestingController.expectOne(`${environment.apiBaseUrl}/trj-crd`);
    putRequest.flush('Validación parcial', {
      status: 206,
      statusText: 'Partial Content',
    });
    await expect(stringResponse).rejects.toMatchObject({
      status: 206,
      message: 'Validación parcial',
      method: 'PUT',
    });
  });

  it('normaliza respuestas exitosas con datos inválidos como errores genéricos', async () => {
    const responsePromise = firstValueFrom(adapter.getProductosFinancieros());
    const request = httpTestingController.expectOne(environment.apiBaseUrl);
    request.flush({ data: [{ id: 'sin-campos' }] });

    await expect(responsePromise).rejects.toThrow(
      'La respuesta del backend contiene un producto financiero inválido.',
    );
  });
});
