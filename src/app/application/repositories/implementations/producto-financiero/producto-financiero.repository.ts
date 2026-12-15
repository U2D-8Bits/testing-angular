import { inject, Injectable } from "@angular/core";
import { ProductoFinancieroRequestModel, ProductoFinancieroResponseModel } from '@domain';
import { map, Observable } from "rxjs";
import { IProductoFinancieroRepository } from "../../contracts";
import { IProductoFinancieroAdapter } from "../../../adapters";
import {
  ProductoFinancieroRequestMapper,
  ProductoFinancieroResponseMapper,
} from '../../../mappers';

/**
 * Implementación del repositorio para la gestión de productos financieros.
 */
@Injectable()
export class ProductoFinancieroRepository implements IProductoFinancieroRepository {

    private readonly productoFinancieroAdapter = inject(IProductoFinancieroAdapter);
    
    private readonly productoFinancieroRequestMapper = new ProductoFinancieroRequestMapper();
    private readonly productoFinancieroResponseMapper = new ProductoFinancieroResponseMapper();
    
    /**
     * Obtiene la lista de productos financieros y los mapea al modelo de respuesta.
     * @returns {Observable<ProductoFinancieroResponseModel[]>} Observable con el listado de productos financieros mapeados.
     */
    public getProductosFinancieros(): Observable<ProductoFinancieroResponseModel[]> {
        return this.productoFinancieroAdapter.getProductosFinancieros().pipe(
            map((entidades) =>
                entidades.map((producto) => this.productoFinancieroResponseMapper.mapFrom(producto))
            )
        );
    }

    /**
     * Crea un nuevo producto financiero enviando la entidad mapeada y retornando el modelo de respuesta.
     * @param body {ProductoFinancieroRequestModel} Modelo con los datos del producto financiero a registrar.
     * @returns {Observable<ProductoFinancieroResponseModel>} Observable con el producto financiero creado.
     */
    public postProductoFinanciero(body: ProductoFinancieroRequestModel): Observable<ProductoFinancieroResponseModel> {
        const bodyEntity = this.productoFinancieroRequestMapper.mapTo(body);

        return this.productoFinancieroAdapter.postProductoFinanciero(bodyEntity).pipe(
            map((respuesta) => this.productoFinancieroResponseMapper.mapFrom(respuesta))
        );
    }

    /**
     * Actualiza un producto financiero existente enviando la entidad mapeada y retornando el modelo de respuesta.
     * @param body {ProductoFinancieroRequestModel} Modelo con los datos del producto financiero a actualizar.
     * @returns {Observable<ProductoFinancieroResponseModel>} Observable con el producto financiero actualizado.
     */
    public putProductoFinanciero(body: ProductoFinancieroRequestModel): Observable<ProductoFinancieroResponseModel> {
        const bodyEntity = this.productoFinancieroRequestMapper.mapTo(body);

        return this.productoFinancieroAdapter.putProductoFinanciero(bodyEntity).pipe(
            map((respuesta) => this.productoFinancieroResponseMapper.mapFrom(respuesta))
        );
    }

    /**
     * Elimina un producto financiero por su identificador.
     * @param id {string} Identificador único del producto financiero a eliminar.
     * @returns {Observable<string>} Observable con el mensaje de confirmación de la eliminación.
     */
    public deleteProductoFinanciero(id: string): Observable<string> {
        return this.productoFinancieroAdapter.deleteProductoFinanciero(id);
    }

    /**
     * Verifica si existe un producto financiero según su identificador.
     * @param id {string} Identificador único del producto financiero a consultar.
     * @returns {Observable<boolean>} Observable que indica si el producto financiero existe.
     */
    public getProductoFinanciero(id: string): Observable<boolean> {
        return this.productoFinancieroAdapter.getProductoFinanciero(id);
    }
}
