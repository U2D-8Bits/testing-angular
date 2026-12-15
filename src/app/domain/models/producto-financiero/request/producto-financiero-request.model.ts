/**
 * Modelo de aplicación para solicitar cambios en un producto financiero.
 */
export class ProductoFinancieroRequestModel {
    /**
     * Identificador del producto financiero.
     */
    public id: string; 

    /**
     * Nombre del producto financiero.
     */
    public name: string;

    /**
     * Descripción del producto financiero.
     */
    public description: string;

    /**
     * Logo del producto financiero.
     */
    public logo: string;

    /**
     * Fecha de liberación del producto financiero.
     */
    public date_release: Date;
    
    /**
     * Fecha de revisión del producto financiero.
     */
    public date_revision: Date;

    /**
     * Crea el modelo de solicitud.
     * @param datos {Partial<ProductoFinancieroRequestModel>} Datos iniciales del producto.
     */
    public constructor(datos: Partial<ProductoFinancieroRequestModel>) {
        const VALOR_STRING_DEFECTO = '';
        const VALOR_FECHA_DEFECTO = new Date();
        
        this.id = datos?.id ?? VALOR_STRING_DEFECTO;
        this.name = datos?.name ?? VALOR_STRING_DEFECTO;
        this.description = datos?.description ?? VALOR_STRING_DEFECTO;
        this.logo = datos?.logo ?? VALOR_STRING_DEFECTO;
        this.date_release = datos?.date_release ?? VALOR_FECHA_DEFECTO;
        this.date_revision = datos?.date_revision ?? VALOR_FECHA_DEFECTO; 
    }
}