import { inject, Injectable } from '@angular/core';
import { ProductoFinancieroRequestModel, ProductoFinancieroResponseModel } from '@domain';
import { Observable } from 'rxjs';
import { IProductoFinancieroInteractor } from '../../contracts';
import {
  DeleteProductoFinancieroUseCase,
  GetProductoFinancieroUseCase,
  GetProductosFinancierosUseCase,
  PostProductoFinancieroUseCase,
  PutProductoFinancieroUseCase,
} from '../../../usecases';

/**
 * Implementacion para las operaciones del interactor de productos financieros
 */
@Injectable()
export class ProductoFinancieroInteractor implements IProductoFinancieroInteractor {
  private readonly getProductoFinancieroUseCase = inject(GetProductoFinancieroUseCase);
  private readonly getProductosFinancierosUseCase = inject(GetProductosFinancierosUseCase);
  private readonly postProductoFinancieroUseCase = inject(PostProductoFinancieroUseCase);
  private readonly putProductoFinancieroUseCase = inject(PutProductoFinancieroUseCase);
  private readonly deleteProductoFinancieroUseCase = inject(DeleteProductoFinancieroUseCase);

  /**
   * Obtiene la lista de productos financieros.
   * @returns Observable con la respuesta y el listado de productos financieros.
   */
  public getProductosFinancieros(): Observable<ProductoFinancieroResponseModel[]> {
    return this.getProductosFinancierosUseCase.execute();
  }

  /**
   * Crea un nuevo producto financiero.
   * @param body {ProductoFinancieroRequestModel} Datos del producto financiero a registrar.
   * @returns Observable con la respuesta y el producto financiero creado.
   */
  public postProductoFinanciero(
    body: ProductoFinancieroRequestModel,
  ): Observable<ProductoFinancieroResponseModel> {
    return this.postProductoFinancieroUseCase.execute(body);
  }

  /**
   * Actualiza un producto financiero existente.
   * @param body {Partial<ProductoFinancieroRequestModel>} Datos del producto financiero a actualizar.
   * @returns Observable con la respuesta y el producto financiero actualizado.
   */
  public putProductoFinanciero(
    body: ProductoFinancieroRequestModel,
  ): Observable<ProductoFinancieroResponseModel> {
    return this.putProductoFinancieroUseCase.execute(body);
  }

  /**
   * Elimina un producto financiero por su identificador.
   * @param id {string} Identificador único del producto financiero a eliminar.
   * @returns Observable con la respuesta de la eliminación del producto financiero.
   */
  public deleteProductoFinanciero(id: string): Observable<string> {
    return this.deleteProductoFinancieroUseCase.execute(id);
  }

  /**
   * Verifica si existe un producto financiero según su identificador.
   * @param id {string} Identificador único del producto financiero a consultar.
   * @returns Observable con la respuesta booleana que indica si el producto existe.
   */
  public getProductoFinanciero(id: string): Observable<boolean> {
    return this.getProductoFinancieroUseCase.execute(id);
  }
}
