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
    const [producto] = mapper.toEntities({ data: [productoApi] });

    expect(producto.Id).toBe('prd-01');
    expect(producto.Date_release).toEqual(new Date(2026, 11, 15));
    expect(producto.Date_revision).toEqual(new Date(2027, 11, 15));
  });

  it('rechaza respuestas de listado sin data como arreglo', () => {
    expect(() => mapper.toEntities([productoApi])).toThrow(
      'La respuesta del backend no contiene una lista de productos válida.',
    );
    expect(() => mapper.toEntities({ data: {} })).toThrow(
      'La respuesta del backend no contiene una lista de productos válida.',
    );
  });

  it('valida los contratos de las respuestas de mutación, eliminación y verificación', () => {
    expect(
      mapper.toMutationEntity(
        { message: 'Product added successfully', data: productoApi },
        'POST',
      ).Id,
    ).toBe('prd-01');
    expect(() => mapper.toMutationEntity({}, 'PUT')).toThrow(
      'La respuesta PUT del backend debe contener un producto.',
    );
    expect(mapper.toDeleteMessage({ message: 'Product removed successfully' })).toBe(
      'Product removed successfully',
    );
    expect(mapper.toVerificationResult(true)).toBe(true);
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
