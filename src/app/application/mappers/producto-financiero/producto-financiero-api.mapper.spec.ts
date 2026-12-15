import { ProductoFinancieroRequestEntity } from '@domain';
import { describe, expect, it } from 'vitest';
import { ProductoFinancieroApiMapper } from './producto-financiero-api.mapper';

describe('ProductoFinancieroApiMapper', () => {
  const mapper = new ProductoFinancieroApiMapper();
  const productoApi = {
    id: 'prd-01',
    name: 'Tarjeta Oro',
    description: 'Tarjeta para compras internacionales',
    logo: 'https://example.test/logo.png',
    date_release: '2026-12-15T00:00:00.000+00:00',
    date_revision: '2027-12-15T00:00:00.000+00:00',
  };

  it('valida y transforma productos de API a entidades conservando las fechas calendario', () => {
    const [producto] = mapper.toEntities([productoApi]);

    expect(producto.Id).toBe('prd-01');
    expect(producto.Date_release).toEqual(new Date(2026, 11, 15));
    expect(producto.Date_revision).toEqual(new Date(2027, 11, 15));
  });

  it('rechaza respuestas que no contienen una lista de productos', () => {
    expect(() => mapper.toEntities({ data: [productoApi] })).toThrow(
      'La respuesta del backend no contiene una lista de productos válida.',
    );
  });

  it('valida que las mutaciones devuelvan exactamente un producto', () => {
    expect(mapper.toMutationEntity([productoApi], 'POST').Id).toBe('prd-01');
    expect(() => mapper.toMutationEntity([], 'PUT')).toThrow(
      'La respuesta PUT del backend debe contener un producto.',
    );
  });

  it('convierte entidades de solicitud al formato del backend', () => {
    const entity = new ProductoFinancieroRequestEntity({
      Id: 'prd-01',
      Name: 'Tarjeta Oro',
      Description: 'Tarjeta para compras internacionales',
      Logo: 'https://example.test/logo.png',
      Date_release: new Date(2026, 11, 15),
      Date_revision: new Date(2027, 11, 15),
    });

    expect(mapper.toApiModel(entity)).toEqual({
      id: 'prd-01',
      name: 'Tarjeta Oro',
      description: 'Tarjeta para compras internacionales',
      logo: 'https://example.test/logo.png',
      date_release: '2026-12-15',
      date_revision: '2027-12-15',
    });
  });

  it('rechaza productos de API con estructura inválida', () => {
    expect(() => mapper.toEntity({ id: 'prd-01' })).toThrow(
      'La respuesta del backend contiene un producto financiero inválido.',
    );
  });
});
