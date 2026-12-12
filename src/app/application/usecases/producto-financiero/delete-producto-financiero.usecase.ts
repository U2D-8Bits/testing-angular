import { HttpStatusCode } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { ExcepcionClienteError, UseCase } from "@domain";
import { catchError, map, Observable, throwError } from "rxjs";
import { IProductoFinancieroRepository } from "../../repositories";

/**
 * Caso de uso encargado de eliminar un producto financiero por su identificador.
 */
@Injectable()
export class DeleteProductoFinancieroUseCase implements UseCase<string, Observable<string>> {

    private readonly iProductoFinancieroRepository = inject(IProductoFinancieroRepository);

    /**
     * Ejecuta la eliminación de un producto financiero validando su identificador.
     * @param id {string} Identificador único del producto financiero a eliminar.
     * @returns {Observable<string>} Observable con el mensaje de confirmación de eliminación.
     */
    public execute(id?: string): Observable<string> {
        if (!id?.trim()) {
            return throwError(() => new ExcepcionClienteError(
                HttpStatusCode.BadRequest,
                'El identificador del producto financiero es requerido para eliminar.'
            ));
        }

        return this.iProductoFinancieroRepository.deleteProductoFinanciero(id.trim()).pipe(
            map((respuesta) => this.validarRespuesta(respuesta)),
            catchError(this.manejarError)
        );
    }

    /**
     * Valida que la respuesta de eliminación contenga un mensaje de confirmación.
     * @param respuesta {string} Mensaje retornado por el repositorio tras la eliminación.
     * @returns {string} Mensaje de confirmación validado.
     */
    private validarRespuesta(respuesta: string): string {
        if (!respuesta?.trim()) {
            return 'Producto eliminado correctamente.';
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
