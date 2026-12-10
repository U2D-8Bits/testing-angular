/**
 * Interface que representa una respuesta  
 */
export interface RespuestaEntity <T>{ /**
     * Estado de la respuesta
     */
    esExitoso: boolean;

    /**
     * Datos de la respuesta
     */
    Datos: T;
    
    /**
     * Mensaje de la respuesta
     */
    Mensaje: string;
    
    /**
     * Codigo de la respuesta
     */
    Codigo: string;
    
    /**
     * Errores de la respuesta
     */ string;
    Errores: any;
}