import {
  ProductoFinancieroRequestEntity,
  ProductoFinancieroRequestModel,
  ProductoFinancieroResponseEntity,
  ProductoFinancieroResponseModel,
} from '@domain';
import {
  ProductoFinancieroRequestMapper,
  ProductoFinancieroResponseMapper,
} from './producto-financiero.mapper';

describe('ProductoFinanciero mappers', () => {
  it('mapea solicitudes en ambas direcciones y usa valores por defecto cuando no hay datos', () => {
    const mapper = new ProductoFinancieroRequestMapper();
    const entity = new ProductoFinancieroRequestEntity({
      Id: 'prd-01',
      Name: 'Tarjeta Oro',
    });
    const model = new ProductoFinancieroRequestModel({
      id: 'prd-02',
      name: 'Tarjeta Plata',
    });

    expect(mapper.mapFrom(entity)).toMatchObject({ id: 'prd-01', name: 'Tarjeta Oro' });
    expect(mapper.mapTo(model)).toMatchObject({ Id: 'prd-02', Name: 'Tarjeta Plata' });
    expect(mapper.mapFrom()).toBeInstanceOf(ProductoFinancieroRequestModel);
    expect(mapper.mapTo()).toBeInstanceOf(ProductoFinancieroRequestEntity);
    expect(() => new ProductoFinancieroRequestEntity(undefined!)).not.toThrow();
    expect(() => new ProductoFinancieroRequestModel(undefined!)).not.toThrow();
  });

  it('mapea respuestas en ambas direcciones y usa valores por defecto cuando no hay datos', () => {
    const mapper = new ProductoFinancieroResponseMapper();
    const entity = new ProductoFinancieroResponseEntity({
      Id: 'prd-01',
      Name: 'Tarjeta Oro',
    });
    const model = new ProductoFinancieroResponseModel({
      id: 'prd-02',
      name: 'Tarjeta Plata',
    });

    expect(mapper.mapFrom(entity)).toMatchObject({ id: 'prd-01', name: 'Tarjeta Oro' });
    expect(mapper.mapTo(model)).toMatchObject({ Id: 'prd-02', Name: 'Tarjeta Plata' });
    expect(mapper.mapFrom()).toBeInstanceOf(ProductoFinancieroResponseModel);
    expect(mapper.mapTo()).toBeInstanceOf(ProductoFinancieroResponseEntity);
    expect(() => new ProductoFinancieroResponseEntity(undefined!)).not.toThrow();
    expect(() => new ProductoFinancieroResponseModel(undefined!)).not.toThrow();
  });
});
