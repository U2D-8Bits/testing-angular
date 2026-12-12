import { inject, Injectable } from "@angular/core";
import { ProductoFinancieroRequestEntity, ProductoFinancieroResponseEntity, RespuestaEntity } from "@domain";
import { Observable } from "rxjs";
import { IProductoFinancieroAdapter } from "@application";
import { HttpClient } from "@angular/common/http";
import { environment } from "@environment";

/**
 * Contrato abstracto del adaptador para las operaciones de productos financieros.
 */
@Injectable()
export class ProductoFinancieroAdapter implements IProductoFinancieroAdapter {

    private readonly httpClient = inject(HttpClient);
    private baseUrl = environment.apiBaseUrl;
 
    /**
     * Obtiene la lista de productos financieros.
     * @returns Observable con la respuesta y el listado de productos financieros.
     */
    public getProductosFinancieros(): Observable<RespuestaEntity<ProductoFinancieroResponseEntity[]>>{
        return this.httpClient.get<RespuestaEntity<ProductoFinancieroResponseEntity[]>>(this.baseUrl)
    }

    /**
     * Crea un nuevo producto financiero.
     * @param body {Partial<ProductoFinancieroRequestEntity>} Datos del producto financiero a registrar.
     * @returns Observable con la respuesta y el producto financiero creado.
     */
    public postProductoFinanciero(body: Partial<ProductoFinancieroRequestEntity>): Observable<RespuestaEntity<ProductoFinancieroResponseEntity>>{
        return this.httpClient.post<RespuestaEntity<ProductoFinancieroResponseEntity>>(this.baseUrl, body);
    }

    /**
     * Actualiza un producto financiero existente.
     * @param body {Partial<ProductoFinancieroRequestEntity>} Datos del producto financiero a actualizar.
     * @returns Observable con la respuesta y el producto financiero actualizado.
     */
    public putProductoFinanciero(body: Partial<ProductoFinancieroRequestEntity>): Observable<RespuestaEntity<ProductoFinancieroResponseEntity>>{
        const { Id, ...datosRestantes } = body;     
        return this.httpClient.put<RespuestaEntity<ProductoFinancieroResponseEntity>>(`${this.baseUrl}/${Id}`, datosRestantes);
    }

    /**
     * Elimina un producto financiero por su identificador.
     * @param id {string} Identificador único del producto financiero a eliminar.
     * @returns Observable con la respuesta de la eliminación del producto financiero.
     */
    public deleteProductoFinanciero(id: string): Observable<RespuestaEntity<string>>{
        return this.httpClient.delete<RespuestaEntity<string>>(`${this.baseUrl}/${id}`);
    }

    /**
     * Verifica si existe un producto financiero según su identificador.
     * @param id {string} Identificador único del producto financiero a consultar.
     * @returns Observable con la respuesta booleana que indica si el producto existe.
     */
    public getProductoFinanciero(id: string): Observable<RespuestaEntity<boolean>>{
        return this.httpClient.get<RespuestaEntity<boolean>>(`${this.baseUrl}/${id}`)
    }
}