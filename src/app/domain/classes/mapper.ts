/**
 * Clase abstracta de Mapper
 */
export abstract class Mapper<I, O> {
    /**
     * Metodo que mapea el objeto de entrada para retornar uno de salida
     * @param param {I} objeto de entrada
     * @returns {O} objeto de salida0
     */
    public abstract mapFrom(param?: I): O;

    /**
     * Metodo que mapea el objeto de tipo O hacia uno de tipo I
     * @param param {O} objeto de tipo O
     * @returns {I} Objeto de tipo I
     */
    public abstract mapTo(param?: O): I;
}