import { HttpClient, HttpErrorResponse, HttpResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import {
  ExcepcionClienteError,
  ProductoFinancieroRequestEntity,
  ProductoFinancieroResponseEntity,
} from '@domain';
import { catchError, map, Observable, throwError } from 'rxjs';
import { IProductoFinancieroAdapter, ProductoFinancieroApiMapper } from '@application';
import { environment } from '@environment';

/**
 * Implementación HTTP del adaptador para las operaciones de productos financieros.
 */
@Injectable()
export class ProductoFinancieroAdapter implements IProductoFinancieroAdapter {
  private readonly httpClient = inject(HttpClient);
  private readonly baseUrl = environment.apiBaseUrl;
  private readonly apiMapper = new ProductoFinancieroApiMapper();

  /**
   * Obtiene la lista de productos financieros.
   * @returns {Observable<ProductoFinancieroResponseEntity[]>} Productos del oficial de cuenta configurado.
   */
  public getProductosFinancieros(): Observable<ProductoFinancieroResponseEntity[]> {
    return this.httpClient.get<unknown>(this.baseUrl).pipe(
      map((respuesta) => this.apiMapper.toEntities(respuesta)),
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
        observe: 'response',
      })
      .pipe(
        map((respuesta) => this.procesarRespuestaMutacion(respuesta, 'POST')),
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
    const id = body.Id?.trim();
    if (!id) {
      return throwError(() => new Error('Se requiere el ID del producto para actualizarlo.'));
    }

    return this.httpClient
      .put<unknown>(`${this.baseUrl}/${encodeURIComponent(id)}`, this.apiMapper.toApiModel(body), {
        observe: 'response',
      })
      .pipe(
        map((respuesta) => this.procesarRespuestaMutacion(respuesta, 'PUT')),
        catchError((error: unknown) => this.mapearError(error)),
      );
  }

  /**
   * Elimina un producto financiero por su identificador.
   * @param id {string} Identificador único del producto financiero a eliminar.
   * @returns {Observable<string>} Mensaje de confirmación en texto plano.
   */
  public deleteProductoFinanciero(id: string): Observable<string> {
    return this.httpClient
      .delete<unknown>(`${this.baseUrl}/${encodeURIComponent(id)}`)
      .pipe(
        map((respuesta) => this.apiMapper.toDeleteMessage(respuesta)),
        catchError((error: unknown) => this.mapearError(error)),
      );
  }

  /**
   * Verifica si existe un producto financiero según su identificador.
   * @param id {string} Identificador único del producto financiero a consultar.
   * @returns {Observable<boolean>} Valor booleano devuelto directamente por la API.
   */
  public getProductoFinanciero(id: string): Observable<boolean> {
    return this.httpClient
      .get<unknown>(`${this.baseUrl}/verification/${encodeURIComponent(id)}`)
      .pipe(
        map((respuesta) => this.apiMapper.toVerificationResult(respuesta)),
        catchError((error: unknown) => this.mapearError(error)),
      );
  }

  /**
   * Gestiona el estado parcial HTTP y delega el mapeo del cuerpo al mapper de aplicación.
   * @param respuesta {HttpResponse<unknown>} Respuesta HTTP recibida del backend.
   * @param metodo {'POST' | 'PUT'} Método HTTP que produjo la respuesta.
   * @returns {ProductoFinancieroResponseEntity} Entidad del producto creado o actualizado.
   */
  private procesarRespuestaMutacion(
    respuesta: HttpResponse<unknown>,
    metodo: 'POST' | 'PUT',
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

    return this.apiMapper.toMutationEntity(respuesta.body, metodo);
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
