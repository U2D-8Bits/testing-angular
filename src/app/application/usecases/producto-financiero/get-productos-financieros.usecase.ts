import { HttpStatusCode } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { ExcepcionClienteError, ProductoFinancieroResponseModel, UseCase } from '@domain';
import { catchError, map, Observable, throwError } from 'rxjs';
import { IProductoFinancieroRepository } from '../../repositories';

/**
 * Caso de uso para obtener todos los productos financieros.
 */
@Injectable()
export class GetProductosFinancierosUseCase implements UseCase<
  string,
  Observable<ProductoFinancieroResponseModel[]>
> {
  private readonly iProductoFinancieroRepository = inject(IProductoFinancieroRepository);

  /**
   * Ejecuta la consulta de todos los productos financieros.
   * @returns {Observable<ProductoFinancieroResponseModel[]>} Observable con el listado de productos financieros.
   */
  public execute(): Observable<ProductoFinancieroResponseModel[]> {
    return this.iProductoFinancieroRepository.getProductosFinancieros().pipe(
      map((respuesta) => this.validarRespuesta(respuesta)),
      catchError(this.manejarError),
    );
  }

  /**
   * Valida que la respuesta contenga un arreglo válido de productos financieros.
   * @param respuesta {ProductoFinancieroResponseModel[]} Listado de productos obtenido del repositorio.
   * @returns {ProductoFinancieroResponseModel[]} Arreglo validado de productos financieros.
   */
  private validarRespuesta(
    respuesta: ProductoFinancieroResponseModel[],
  ): ProductoFinancieroResponseModel[] {
    if (!respuesta?.length) {
      return [];
    }

    return respuesta;
  }

  /**
   * Normaliza los errores producidos durante la ejecución hacia una instancia de ExcepcionClienteError.
   * @param error {Error} Error capturado en el flujo reactivo.
   * @returns {Observable<never>} Observable con el error normalizado.
   */
  private readonly manejarError = (error: Error): Observable<never> => {
    if (error instanceof ExcepcionClienteError) {
      return throwError(() => error);
    }

    return throwError(
      () =>
        new ExcepcionClienteError(
          HttpStatusCode.InternalServerError,
          error.message ?? HttpStatusCode.InternalServerError.toString(),
        ),
    );
  };
}
