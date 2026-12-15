import { HttpClient, HttpErrorResponse, HttpHeaders, HttpParams, HttpResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import {
  ExcepcionClienteError,
  ProductoFinancieroRequestEntity,
  ProductoFinancieroResponseEntity,
} from '@domain';
import { catchError, map, Observable, throwError } from 'rxjs';
import { IProductoFinancieroAdapter } from '@application';
import { environment } from '@environment';
import { ProductoFinancieroApiMapper } from './producto-financiero-api.mapper';
import { ProductoFinancieroApiProductModel } from './producto-financiero-api.model';

/**
 * Implementación HTTP del adaptador para las operaciones de productos financieros.
 */
@Injectable()
export class ProductoFinancieroAdapter implements IProductoFinancieroAdapter {
  private readonly httpClient = inject(HttpClient);
  private readonly baseUrl = environment.apiBaseUrl;
  private readonly headers = new HttpHeaders({ authorId: environment.authorId });
  private readonly apiMapper = new ProductoFinancieroApiMapper();

  /**
   * Obtiene la lista de productos financieros.
   * @returns {Observable<ProductoFinancieroResponseEntity[]>} Productos del oficial de cuenta configurado.
   */
  public getProductosFinancieros(): Observable<ProductoFinancieroResponseEntity[]> {
    return this.httpClient.get<unknown>(this.baseUrl, { headers: this.headers }).pipe(
      map((respuesta) => this.mapearListaProductos(respuesta)),
      catchError((error: unknown) => this.mapearError(error)),
    );
  }

  /**
   * Crea un nuevo producto financiero.
   * @param body {Partial<ProductoFinancieroRequestEntity>} Entidad del producto que se va a crear.
   * @returns {Observable<ProductoFinancieroResponseEntity>} Producto creado por el backend.
   */
  public postProductoFinanciero(
    body: Partial<ProductoFinancieroRequestEntity>,
  ): Observable<ProductoFinancieroResponseEntity> {
    return this.httpClient
      .post<unknown>(this.baseUrl, this.apiMapper.toApiModel(body), {
        headers: this.headers,
        observe: 'response',
      })
      .pipe(
        map((respuesta) => this.mapearProductoMutado(respuesta, 'POST')),
        catchError((error: unknown) => this.mapearError(error)),
      );
  }

  /**
   * Actualiza un producto financiero existente.
   * @param body {Partial<ProductoFinancieroRequestEntity>} Entidad del producto que se va a actualizar.
   * @returns {Observable<ProductoFinancieroResponseEntity>} Producto actualizado por el backend.
   */
  public putProductoFinanciero(
    body: Partial<ProductoFinancieroRequestEntity>,
  ): Observable<ProductoFinancieroResponseEntity> {
    return this.httpClient
      .put<unknown>(this.baseUrl, this.apiMapper.toApiModel(body), {
        headers: this.headers,
        observe: 'response',
      })
      .pipe(
        map((respuesta) => this.mapearProductoMutado(respuesta, 'PUT')),
        catchError((error: unknown) => this.mapearError(error)),
      );
  }

  /**
   * Elimina un producto financiero por su identificador.
   * @param id {string} Identificador único del producto financiero a eliminar.
   * @returns {Observable<string>} Mensaje de confirmación en texto plano.
   */
  public deleteProductoFinanciero(id: string): Observable<string> {
    const params = new HttpParams().set('id', id);
    return this.httpClient
      .delete(this.baseUrl, { headers: this.headers, params, responseType: 'text' })
      .pipe(catchError((error: unknown) => this.mapearError(error)));
  }

  /**
   * Verifica si existe un producto financiero según su identificador.
   * @param id {string} Identificador único del producto financiero a consultar.
   * @returns {Observable<boolean>} Valor booleano devuelto directamente por la API.
   */
  public getProductoFinanciero(id: string): Observable<boolean> {
    const params = new HttpParams().set('id', id);
    return this.httpClient
      .get<boolean>(`${this.baseUrl}/verification`, { params })
      .pipe(catchError((error: unknown) => this.mapearError(error)));
  }

  /**
   * Valida y mapea la lista devuelta por el endpoint de consulta.
   * @param respuesta {unknown} Cuerpo JSON recibido desde el backend.
   * @returns {ProductoFinancieroResponseEntity[]} Entidades de productos mapeadas.
   */
  private mapearListaProductos(respuesta: unknown): ProductoFinancieroResponseEntity[] {
    if (!Array.isArray(respuesta)) {
      throw new Error('La respuesta del backend no contiene una lista de productos válida.');
    }

    return respuesta.map((producto: unknown) =>
      this.apiMapper.toEntity(this.validarProductoApi(producto)),
    );
  }

  /**
   * Valida la respuesta de creación o actualización y extrae el producto único.
   * @param respuesta {HttpResponse<unknown>} Respuesta HTTP recibida del backend.
   * @param metodo {string} Método HTTP que produjo la respuesta.
   * @returns {ProductoFinancieroResponseEntity} Entidad del producto creado o actualizado.
   */
  private mapearProductoMutado(
    respuesta: HttpResponse<unknown>,
    metodo: string,
  ): ProductoFinancieroResponseEntity {
    if (respuesta.status === 206) {
      throw new ExcepcionClienteError(
        respuesta.status,
        this.obtenerMensaje(respuesta.body),
        respuesta.url ?? undefined,
        metodo,
        undefined,
        undefined,
        respuesta.body,
      );
    }

    if (!Array.isArray(respuesta.body) || respuesta.body.length !== 1) {
      throw new Error(`La respuesta ${metodo} del backend debe contener un producto.`);
    }

    return this.apiMapper.toEntity(this.validarProductoApi(respuesta.body[0]));
  }

  /**
   * Comprueba que un valor cumpla el contrato HTTP de producto.
   * @param valor {unknown} Valor recibido desde el backend.
   * @returns {ProductoFinancieroApiProductModel} Registro validado del backend.
   */
  private validarProductoApi(valor: unknown): ProductoFinancieroApiProductModel {
    if (
      typeof valor !== 'object' ||
      valor === null ||
      !('id' in valor) ||
      !('name' in valor) ||
      !('description' in valor) ||
      !('logo' in valor) ||
      !('date_release' in valor) ||
      !('date_revision' in valor) ||
      typeof valor.id !== 'string' ||
      typeof valor.name !== 'string' ||
      typeof valor.description !== 'string' ||
      typeof valor.logo !== 'string' ||
      typeof valor.date_release !== 'string' ||
      typeof valor.date_revision !== 'string'
    ) {
      throw new Error('La respuesta del backend contiene un producto financiero inválido.');
    }

    return {
      id: valor.id,
      name: valor.name,
      description: valor.description,
      logo: valor.logo,
      date_release: valor.date_release,
      date_revision: valor.date_revision,
    };
  }

  /**
   * Convierte errores HTTP del backend conservando status y cuerpo originales.
   * @param error {unknown} Error emitido por HttpClient.
   * @returns {Observable<never>} Flujo que termina con el error normalizado.
   */
  private mapearError(error: unknown): Observable<never> {
    if (error instanceof ExcepcionClienteError) {
      return throwError(() => error);
    }

    if (error instanceof HttpErrorResponse) {
      return throwError(
        () =>
          new ExcepcionClienteError(
            error.status,
            this.obtenerMensaje(error.error) || error.message,
            error.url ?? undefined,
            undefined,
            error,
            undefined,
            error.error,
          ),
      );
    }

    return throwError(() =>
      error instanceof Error ? error : new Error('Ocurrió un error inesperado al acceder al backend.'),
    );
  }

  /**
   * Obtiene un mensaje legible de los distintos formatos de error del backend.
   * @param cuerpo {unknown} Cuerpo de error devuelto por el backend.
   * @returns {string} Mensaje de error legible.
   */
  private obtenerMensaje(cuerpo: unknown): string {
    if (typeof cuerpo === 'string') {
      return cuerpo;
    }

    if (typeof cuerpo !== 'object' || cuerpo === null) {
      return '';
    }

    if ('message' in cuerpo && typeof cuerpo.message === 'string') {
      return cuerpo.message;
    }

    return Object.entries(cuerpo)
      .filter((entry): entry is [string, string] => typeof entry[1] === 'string')
      .map(([campo, mensaje]) => `${campo}: ${mensaje}`)
      .join(' ');
  }
}
