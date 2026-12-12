import { HttpStatusCode } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { ExcepcionClienteError, UseCase } from "@domain";
import { catchError, map, Observable, throwError } from "rxjs";
import { IProductoFinancieroRepository } from "../../repositories";

/**
 * Caso de uso para verificar si existe un producto financiero por su identificador.
 */
@Injectable()
export class GetProductoFinancieroUseCase implements UseCase<string, Observable<boolean>> {

    private readonly iProductoFinancieroRepository = inject(IProductoFinancieroRepository);

    /**
     * Ejecuta la verificación de existencia de un producto financiero.
     * @param id {string} Identificador único del producto financiero a consultar.
     * @returns {Observable<boolean>} Observable booleano que indica si el producto existe.
     */
    public execute(id?: string): Observable<boolean> {
        if (!id?.trim()) {
            return throwError(() => new ExcepcionClienteError(
                HttpStatusCode.BadRequest,
                'El identificador del producto financiero es requerido.'
            ));
        }

        return this.iProductoFinancieroRepository.getProductoFinanciero(id.trim()).pipe(
            map((respuesta) => this.validarRespuesta(respuesta)),
            catchError(this.manejarError)
        );
    }

    /**
     * Valida y normaliza la respuesta booleana proveniente del repositorio.
     * @param respuesta {boolean} Resultado de la verificación de existencia.
     * @returns {boolean} Valor booleano validado.
     */
    private validarRespuesta(respuesta: boolean): boolean {
        return Boolean(respuesta);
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
