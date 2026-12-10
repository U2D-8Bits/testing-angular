/**
 * Interface que representa el modelo de respuesta de un producto financiero 
 */
export class ProductoFinancieroResponseModel {
     /**
     * id del producto financiero
     */
    public id: string; 

    /**
     * Nombre del producto financiero
     */
    public name: string;

    /**
     * Descripcion del producto financiero
     */
    public description: string;

    /**
     * logo del producto financiero
     */
    public logo: string;

    /**
     * Fecha de release del producto financiero
     */
    public date_release: Date;
    
    /**
     * Fecha de revision del producto financiero
     */
    public date_revision: Date;

    /**
     * Constructor de entidad
     * @param datos {ProductoFinancieroResponseModel} datos del producto 
     */
    public constructor(datos: Partial<ProductoFinancieroResponseModel>) {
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