/**
 * Entidad Response que representa un producto financiero 
 */
export class ProductoFinancieroResponseEntity {
    /**
     * ID del producto financiero
     */
    public Id: string; 

    /**
     * Nombre del producto financiero
     */
    public Name: string;

    /**
     * Descripcion del producto financiero
     */
    public Description: string;

    /**
     * Logo del producto financiero
     */
    public Logo: string;

    /**
     * Fecha de release del producto financiero
     */
    public Date_release: Date;
    
    /**
     * Fecha de revision del producto financiero
     */
    public Date_revision: Date;

    /**
     * Constructor de entidad
     * @param datos {ProductoFinancieroResponseEntity} datos del producto 
     */
    public constructor(datos: Partial<ProductoFinancieroResponseEntity>) {
        const VALOR_STRING_DEFECTO = '';
        const VALOR_FECHA_DEFECTO = new Date();
        
        this.Id = datos?.Id ?? VALOR_STRING_DEFECTO;
        this.Name = datos?.Name ?? VALOR_STRING_DEFECTO;
        this.Description = datos?.Description ?? VALOR_STRING_DEFECTO;
        this.Logo = datos?.Logo ?? VALOR_STRING_DEFECTO;
        this.Date_release = datos?.Date_release ?? VALOR_FECHA_DEFECTO;
        this.Date_revision = datos?.Date_revision ?? VALOR_FECHA_DEFECTO; 
    }
}