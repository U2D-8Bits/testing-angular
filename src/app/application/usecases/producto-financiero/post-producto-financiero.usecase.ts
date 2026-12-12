import { HttpStatusCode } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { ExcepcionClienteError, ProductoFinancieroRequestModel, ProductoFinancieroResponseModel, UseCase } from "@domain";
import { catchError, map, Observable, throwError } from "rxjs";
import { IProductoFinancieroRepository } from "../../repositories";

/**
 * Caso de uso encargado de registrar un nuevo producto financiero.
 */
@Injectable()
export class PostProductoFinancieroUseCase implements UseCase<ProductoFinancieroRequestModel, Observable<ProductoFinancieroResponseModel>> {

    private readonly iProductoFinancieroRepository = inject(IProductoFinancieroRepository);

    /**
     * Ejecuta el registro de un producto financiero validando los datos requeridos.
     * @param body {ProductoFinancieroRequestModel} Datos del producto financiero a registrar.
     * @returns {Observable<ProductoFinancieroResponseModel>} Observable con el producto financiero creado.
     */
    public execute(body?: ProductoFinancieroRequestModel): Observable<ProductoFinancieroResponseModel> {
        if (!body) {
            return throwError(() => new ExcepcionClienteError(
                HttpStatusCode.BadRequest,
                'Los datos del producto financiero son requeridos.'
            ));
        }

        return this.iProductoFinancieroRepository.postProductoFinanciero(body).pipe(
            map((respuesta) => this.validarRespuesta(respuesta)),
            catchError(this.manejarError)
        );
    }

    /**
     * Valida que la respuesta del repositorio contenga un producto financiero válido.
     * @param respuesta {ProductoFinancieroResponseModel} Producto financiero retornado tras la creación.
     * @returns {ProductoFinancieroResponseModel} Producto financiero validado.
     */
    private validarRespuesta(respuesta: ProductoFinancieroResponseModel): ProductoFinancieroResponseModel {
        if (!respuesta || !respuesta.id) {
            throw new ExcepcionClienteError(
                HttpStatusCode.InternalServerError,
                'La respuesta del producto financiero creado es inválida.'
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
