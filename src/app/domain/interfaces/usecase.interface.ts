/**
 * Interfaz para utilizar en caso de uso
 */
export interface UseCase<T, R>{
    execute(param: T): R;
    execute(): R;
}