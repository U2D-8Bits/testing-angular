/**
 * Clase para generar la estrutura de errores personalizado.
 * @returns {ExcepcionClienteError} objeto con la estructura de error personalizado
 */
export class ExcepcionClienteError extends Error {
    /**
     * Estado de la excepcion
     */
    public readonly status: number;
    
    /**
     * Direccion url
     */
    public readonly url: string | undefined;
    
    /**
     * Methodo de excepcion
     */
    public readonly method: string | undefined;
    
    /**
     * Proceso de excepcion
     */
    public readonly process?: number | string;
    
    /**
     * Datos de respuesta de la excepcion
     */
    public readonly responseData?: unknown;

    /**
     * Causa de la excepcion
     */
    public override readonly cause: Error | undefined;

    /**
     * Constructor de la excepcion
     */
    constructor(
        status: number,
        message?: string,
        url?: string,
        method?:string,
        cause?: Error,
        process?: number | string,
        responseData?: unknown
    ){
        super(message ?? `HTTP Error ${status}`);
        this.name = 'ExcepcionCliente';
        this.status = status;
        this.url = url;
        this.method = method;
        this.cause = cause;
        this.process = process;
        this.responseData = responseData;
    }
}