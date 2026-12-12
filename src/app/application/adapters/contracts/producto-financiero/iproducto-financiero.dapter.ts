import { ProductoFinancieroRequestEntity, ProductoFinancieroResponseEntity, RespuestaEntity } from "@domain";
import { Observable } from "rxjs";

/**
 * Contrato abstracto del adaptador para las operaciones de productos financieros.
 */
export abstract class IProductoFinancieroAdapter {
 
    /**
     * Obtiene la lista de productos financieros.
     * @returns Observable con la respuesta y el listado de productos financieros.
     */
    public abstract getProductosFinancieros:() => Observable<RespuestaEntity<ProductoFinancieroResponseEntity[]>>;

    /**
     * Crea un nuevo producto financiero.
     * @param body {Partial<ProductoFinancieroRequestEntity>} Datos del producto financiero a registrar.
     * @returns Observable con la respuesta y el producto financiero creado.
     */
    public abstract postProductoFinanciero: (body: Partial<ProductoFinancieroRequestEntity>) => Observable<RespuestaEntity<ProductoFinancieroResponseEntity>>;

    /**
     * Actualiza un producto financiero existente.
     * @param body {Partial<ProductoFinancieroRequestEntity>} Datos del producto financiero a actualizar.
     * @returns Observable con la respuesta y el producto financiero actualizado.
     */
    public abstract putProductoFinanciero: (body: Partial<ProductoFinancieroRequestEntity>) => Observable<RespuestaEntity<ProductoFinancieroResponseEntity>>;

    /**
     * Elimina un producto financiero por su identificador.
     * @param id {string} Identificador único del producto financiero a eliminar.
     * @returns Observable con la respuesta de la eliminación del producto financiero.
     */
    public abstract deleteProductoFinanciero: (id: string) => Observable<RespuestaEntity<string>>; 

    /**
     * Verifica si existe un producto financiero según su identificador.
     * @param id {string} Identificador único del producto financiero a consultar.
     * @returns Observable con la respuesta booleana que indica si el producto existe.
     */
    public abstract getProductoFinanciero: (id: string) => Observable<RespuestaEntity<boolean>>;
}