import { Provider } from '@angular/core';
import {
  DeleteProductoFinancieroUseCase,
  GetProductoFinancieroUseCase,
  GetProductosFinancierosUseCase,
  IProductoFinancieroAdapter,
  IProductoFinancieroInteractor,
  IProductoFinancieroRepository,
  PostProductoFinancieroUseCase,
  ProductoFinancieroInteractor,
  ProductoFinancieroRepository,
  PutProductoFinancieroUseCase,
} from '@application';
import { ProductoFinancieroAdapter } from '../../adapters';

/**
 * Provider de productos financieros
 */
export const PRODUCTO_FINANCIERO_IOC: Provider[] = [
  {
    provide: IProductoFinancieroInteractor,
    useClass: ProductoFinancieroInteractor,
  },
  {
    provide: IProductoFinancieroAdapter,
    useClass: ProductoFinancieroAdapter,
  },
  {
    provide: IProductoFinancieroRepository,
    useClass: ProductoFinancieroRepository,
  },
  {
    provide: GetProductosFinancierosUseCase,
    useFactory: () => new GetProductosFinancierosUseCase(),
  },
  {
    provide: GetProductoFinancieroUseCase,
    useFactory: () => new GetProductoFinancieroUseCase(),
  },
  {
    provide: PostProductoFinancieroUseCase,
    useFactory: () => new PostProductoFinancieroUseCase(),
  },
  {
    provide: PutProductoFinancieroUseCase,
    useFactory: () => new PutProductoFinancieroUseCase(),
  },
  {
    provide: DeleteProductoFinancieroUseCase,
    useFactory: () => new DeleteProductoFinancieroUseCase(),
  },
];
