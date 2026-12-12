import { HttpStatusCode } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { ExcepcionClienteError, ProductoFinancieroRequestModel, ProductoFinancieroResponseModel, UseCase } from "@domain";
import { catchError, map, Observable, throwError } from "rxjs";
import { IProductoFinancieroRepository } from "../../repositories";

/**
 * Caso de uso encargado de actualizar un producto financiero existente.
 */
@Injectable()
export class PutProductoFinancieroUseCase implements UseCase<ProductoFinancieroRequestModel, Observable<ProductoFinancieroResponseModel>> {

    private readonly iProductoFinancieroRepository = inject(IProductoFinancieroRepository);

    /**
     * Ejecuta la actualización de un producto financiero validando que incluya identificador.
     * @param body {ProductoFinancieroRequestModel} Datos del producto financiero a actualizar.
     * @returns {Observable<ProductoFinancieroResponseModel>} Observable con el producto financiero actualizado.
     */
    public execute(body?: ProductoFinancieroRequestModel): Observable<ProductoFinancieroResponseModel> {
        if (!body || !body.id?.trim()) {
            return throwError(() => new ExcepcionClienteError(
                HttpStatusCode.BadRequest,
                'El identificador del producto financiero es requerido para actualizar.'
            ));
        }

        return this.iProductoFinancieroRepository.putProductoFinanciero(body).pipe(
            map((respuesta) => this.validarRespuesta(respuesta)),
            catchError(this.manejarError)
        );
    }

    /**
     * Valida que la respuesta del repositorio contenga el producto financiero actualizado.
     * @param respuesta {ProductoFinancieroResponseModel} Producto financiero retornado tras la actualización.
     * @returns {ProductoFinancieroResponseModel} Producto financiero validado.
     */
    private validarRespuesta(respuesta: ProductoFinancieroResponseModel): ProductoFinancieroResponseModel {
        if (!respuesta || !respuesta.id) {
            throw new ExcepcionClienteError(
                HttpStatusCode.InternalServerError,
                'La respuesta del producto financiero actualizado es inválida.'
            );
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

        return throwError(() => new ExcepcionClienteError(
            HttpStatusCode.InternalServerError,
            error.message ?? HttpStatusCode.InternalServerError.toString()
        ));
    };
}
