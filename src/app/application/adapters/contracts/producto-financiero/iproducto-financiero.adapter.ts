import {
  ProductoFinancieroRequestEntity,
  ProductoFinancieroResponseEntity,
} from '@domain';
import { Observable } from 'rxjs';

/**
 * Contrato abstracto del adaptador para las operaciones de productos financieros.
 */
export abstract class IProductoFinancieroAdapter {
 
    /**
     * Obtiene la lista de productos financieros.
     * @returns {Observable<ProductoFinancieroResponseEntity[]>} Productos asociados al oficial de cuenta.
     */
    public abstract getProductosFinancieros: () => Observable<ProductoFinancieroResponseEntity[]>;

    /**
     * Crea un nuevo producto financiero.
     * @param body {Partial<ProductoFinancieroRequestEntity>} Datos de dominio del producto a crear.
     * @returns {Observable<ProductoFinancieroResponseEntity>} Producto creado.
     */
    public abstract postProductoFinanciero: (body: Partial<ProductoFinancieroRequestEntity>) => Observable<ProductoFinancieroResponseEntity>;

    /**
     * Actualiza un producto financiero existente.
     * @param body {Partial<ProductoFinancieroRequestEntity>} Datos de dominio incluyendo el identificador.
     * @returns {Observable<ProductoFinancieroResponseEntity>} Producto actualizado.
     */
    public abstract putProductoFinanciero: (body: Partial<ProductoFinancieroRequestEntity>) => Observable<ProductoFinancieroResponseEntity>;

    /**
     * Elimina un producto financiero por su identificador.
     * @param id {string} Identificador único del producto financiero a eliminar.
     * @returns {Observable<string>} Mensaje de confirmación de la API.
     */
    public abstract deleteProductoFinanciero: (id: string) => Observable<string>;

    /**
     * Verifica si existe un producto financiero según su identificador.
     * @param id {string} Identificador único del producto financiero a consultar.
     * @returns {Observable<boolean>} Valor booleano devuelto directamente por la API.
     */
    public abstract getProductoFinanciero: (id: string) => Observable<boolean>;
}