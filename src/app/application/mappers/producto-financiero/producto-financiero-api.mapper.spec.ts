import { ProductoFinancieroRequestEntity } from '@domain';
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
      mapper.toMutationEntity({ message: 'Product added successfully', data: productoApi }, 'POST')
        .Id,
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
    const campos = ['id', 'name', 'description', 'logo', 'date_release', 'date_revision'] as const;
    const mensajesInvalidos = [
      null,
      undefined,
      [],
      ...campos.flatMap((campo) => {
        const productoIncompleto: Partial<typeof productoApi> = { ...productoApi };
        delete productoIncompleto[campo];
        return [productoIncompleto, { ...productoApi, [campo]: 1 }];
      }),
    ];

    for (const valor of mensajesInvalidos) {
      expect(() => mapper.toEntity(valor)).toThrow(
        'La respuesta del backend contiene un producto financiero inválido.',
      );
    }
  });

  it('rechaza fechas con formato inválido, días inexistentes y fechas de solicitud no válidas', () => {
    expect(() => mapper.toEntity({ ...productoApi, date_release: '15-12-2026' })).toThrow(
      'contiene una fecha inválida en date_release.',
    );
    expect(() => mapper.toEntity({ ...productoApi, date_revision: '2027-02-29' })).toThrow(
      'contiene una fecha inválida en date_revision.',
    );

    const entity = new ProductoFinancieroRequestEntity({});
    expect(() => mapper.toApiModel({ ...entity, Date_release: undefined })).toThrow(
      'No se puede enviar una fecha de producto inválida.',
    );
    expect(() => mapper.toApiModel({ ...entity, Date_release: new Date(Number.NaN) })).toThrow(
      'No se puede enviar una fecha de producto inválida.',
    );
    expect(() => mapper.toApiModel({})).toThrow(
      'No se puede enviar una fecha de producto inválida.',
    );
  });

  it('rechaza cuerpos inválidos de mutación, eliminación y verificación', () => {
    expect(() => mapper.toMutationEntity(null, 'POST')).toThrow(
      'La respuesta POST del backend debe contener un producto.',
    );
    expect(() => mapper.toMutationEntity({ data: { id: 'prd-01' } }, 'PUT')).toThrow(
      'La respuesta del backend contiene un producto financiero inválido.',
    );

    for (const valor of [null, 'mensaje', {}, { message: 1 }]) {
      expect(() => mapper.toDeleteMessage(valor)).toThrow(
        'La respuesta DELETE del backend no contiene un mensaje válido.',
      );
    }
    expect(() => mapper.toVerificationResult('true')).toThrow(
      'La respuesta de verificación del backend no es válida.',
    );
  });
});
