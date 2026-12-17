import { TestBed } from '@angular/core/testing';
import { ProductoFinancieroRequestModel } from '@domain';
import {
  DeleteProductoFinancieroUseCase,
  GetProductoFinancieroUseCase,
  GetProductosFinancierosUseCase,
  PostProductoFinancieroUseCase,
  PutProductoFinancieroUseCase,
} from '../../../usecases';
import { ProductoFinancieroInteractor } from './producto-financiero.interactor';

describe('ProductoFinancieroInteractor', () => {
  it('delega cada operación a su caso de uso correspondiente', () => {
    const productos$ = { execute: jest.fn() };
    const producto$ = { execute: jest.fn() };
    const crear$ = { execute: jest.fn() };
    const actualizar$ = { execute: jest.fn() };
    const eliminar$ = { execute: jest.fn() };

    TestBed.configureTestingModule({
      providers: [
        ProductoFinancieroInteractor,
        { provide: GetProductosFinancierosUseCase, useValue: productos$ },
        { provide: GetProductoFinancieroUseCase, useValue: producto$ },
        { provide: PostProductoFinancieroUseCase, useValue: crear$ },
        { provide: PutProductoFinancieroUseCase, useValue: actualizar$ },
        { provide: DeleteProductoFinancieroUseCase, useValue: eliminar$ },
      ],
    });

    const interactor = TestBed.inject(ProductoFinancieroInteractor);
    const request = new ProductoFinancieroRequestModel({ id: 'prd-01' });

    interactor.getProductosFinancieros();
    interactor.getProductoFinanciero('prd-01');
    interactor.postProductoFinanciero(request);
    interactor.putProductoFinanciero(request);
    interactor.deleteProductoFinanciero('prd-01');

    expect(productos$.execute).toHaveBeenCalledTimes(1);
    expect(producto$.execute).toHaveBeenCalledWith('prd-01');
    expect(crear$.execute).toHaveBeenCalledWith(request);
    expect(actualizar$.execute).toHaveBeenCalledWith(request);
    expect(eliminar$.execute).toHaveBeenCalledWith('prd-01');
  });
});
