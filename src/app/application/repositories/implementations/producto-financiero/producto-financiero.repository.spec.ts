import { TestBed } from '@angular/core/testing';
import {
  ProductoFinancieroRequestEntity,
  ProductoFinancieroRequestModel,
  ProductoFinancieroResponseEntity,
} from '@domain';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { firstValueFrom, of } from 'rxjs';
import { IProductoFinancieroAdapter } from '../../../adapters';
import { ProductoFinancieroRepository } from './producto-financiero.repository';

describe('ProductoFinancieroRepository', () => {
  const productoResponse = new ProductoFinancieroResponseEntity({
    Id: 'trj-crd',
    Name: 'Tarjetas de Crédito',
    Description: 'Tarjeta de consumo bajo la modalidad de crédito',
    Logo: 'https://example.com/visa.jpg',
    Date_release: new Date(2026, 11, 15),
    Date_revision: new Date(2027, 11, 15),
  });
  const adapterMock = {
    getProductosFinancieros: vi.fn(() => of([productoResponse])),
    postProductoFinanciero: vi.fn((_body: Partial<ProductoFinancieroRequestEntity>) =>
      of(productoResponse),
    ),
    putProductoFinanciero: vi.fn((_body: Partial<ProductoFinancieroRequestEntity>) =>
      of(productoResponse),
    ),
    deleteProductoFinanciero: vi.fn(() => of('Product successfully removed')),
    getProductoFinanciero: vi.fn(() => of(true)),
  };
  let repository: ProductoFinancieroRepository;

  beforeEach(() => {
    vi.clearAllMocks();
    TestBed.configureTestingModule({
      providers: [
        ProductoFinancieroRepository,
        { provide: IProductoFinancieroAdapter, useValue: adapterMock },
      ],
    });

    repository = TestBed.inject(ProductoFinancieroRepository);
  });

  it('mapea las entidades devueltas por el puerto al modelo de aplicación', async () => {
    const [producto] = await firstValueFrom(repository.getProductosFinancieros());

    expect(producto.id).toBe('trj-crd');
    expect(producto.date_release).toEqual(new Date(2026, 11, 15));
  });

  it('envía entidades de dominio al puerto y mapea el producto creado', async () => {
    const body = new ProductoFinancieroRequestModel({
      id: 'trj-crd',
      name: 'Tarjetas de Crédito',
      description: 'Tarjeta de consumo bajo la modalidad de crédito',
      logo: 'https://example.com/visa.jpg',
      date_release: new Date(2026, 11, 15),
      date_revision: new Date(2027, 11, 15),
    });
    const producto = await firstValueFrom(repository.postProductoFinanciero(body));

    expect(adapterMock.postProductoFinanciero).toHaveBeenCalledWith(
      expect.objectContaining({
        Id: 'trj-crd',
        Name: 'Tarjetas de Crédito',
        Date_release: new Date(2026, 11, 15),
      }),
    );
    expect(producto.id).toBe('trj-crd');
  });

  it('envía la entidad con su identificador al puerto de actualización', async () => {
    const body = new ProductoFinancieroRequestModel({
      id: 'trj-crd',
      name: 'Tarjetas de Crédito',
      description: 'Tarjeta de consumo bajo la modalidad de crédito',
      logo: 'https://example.com/visa.jpg',
      date_release: new Date(2026, 11, 15),
      date_revision: new Date(2027, 11, 15),
    });
    await firstValueFrom(repository.putProductoFinanciero(body));

    expect(adapterMock.putProductoFinanciero).toHaveBeenCalledWith(
      expect.objectContaining({ Id: 'trj-crd' }),
    );
  });

  it('retorna el mensaje del puerto al eliminar', async () => {
    const mensaje = await firstValueFrom(repository.deleteProductoFinanciero('trj-crd'));

    expect(mensaje).toBe('Product successfully removed');
  });

  it('retorna el booleano de verificación del puerto', async () => {
    const existe = await firstValueFrom(repository.getProductoFinanciero('trj-crd'));

    expect(existe).toBe(true);
  });
});
