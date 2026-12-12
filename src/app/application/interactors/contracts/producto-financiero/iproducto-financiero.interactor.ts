import { ProductoFinancieroRequestModel, ProductoFinancieroResponseModel } from '@domain';
import { Observable } from 'rxjs';

/**
 * Contrato abstracto para las operaciones del interactor de productos financieros
 */
export abstract class IProductoFinancieroInteractor {
  /**
   * Obtiene la lista de productos financieros.
   * @returns Observable con la respuesta y el listado de productos financieros.
   */
  public abstract getProductosFinancieros: () => Observable<ProductoFinancieroResponseModel[]>;

  /**
   * Crea un nuevo producto financiero.
   * @param body {Partial<ProductoFinancieroRequestModel>} Datos del producto financiero a registrar.
   * @returns Observable con la respuesta y el producto financiero creado.
   */
  public abstract postProductoFinanciero: (
    body: ProductoFinancieroRequestModel,
  ) => Observable<ProductoFinancieroResponseModel>;

  /**
   * Actualiza un producto financiero existente.
   * @param body {Partial<ProductoFinancieroRequestModel>} Datos del producto financiero a actualizar.
   * @returns Observable con la respuesta y el producto financiero actualizado.
   */
  public abstract putProductoFinanciero: (
    body: ProductoFinancieroRequestModel,
  ) => Observable<ProductoFinancieroResponseModel>;

  /**
   * Elimina un producto financiero por su identificador.
   * @param id {string} Identificador único del producto financiero a eliminar.
   * @returns Observable con la respuesta de la eliminación del producto financiero.
   */
  public abstract deleteProductoFinanciero: (id: string) => Observable<string>;

  /**
   * Verifica si existe un producto financiero según su identificador.
   * @param id {string} Identificador único del producto financiero a consultar.
   * @returns Observable con la respuesta booleana que indica si el producto existe.
   */
  public abstract getProductoFinanciero: (id: string) => Observable<boolean>;
}
