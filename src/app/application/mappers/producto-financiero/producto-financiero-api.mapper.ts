import {
  ProductoFinancieroRequestEntity,
  ProductoFinancieroResponseEntity,
  type ProductoFinancieroApiProductModel,
} from '@domain';

/**
 * Convierte entre el modelo del contrato de API y las entidades de productos financieros.
 */
export class ProductoFinancieroApiMapper {
  /**
   * Valida y convierte una respuesta de producto de la API a una entidad.
   * @param valor {unknown} Valor recibido en el cuerpo de la respuesta HTTP.
   * @returns {ProductoFinancieroResponseEntity} Entidad validada del producto financiero.
   */
  public toEntity(valor: unknown): ProductoFinancieroResponseEntity {
    const producto = this.validarProducto(valor);

    return new ProductoFinancieroResponseEntity({
      Id: producto.id,
      Name: producto.name,
      Description: producto.description,
      Logo: producto.logo,
      Date_release: this.parsearFecha(producto.date_release, 'date_release', producto.id),
      Date_revision: this.parsearFecha(producto.date_revision, 'date_revision', producto.id),
    });
  }

  /**
   * Valida y convierte una lista devuelta por la API a entidades.
   * @param respuesta {unknown} Cuerpo recibido desde el endpoint de productos.
   * @returns {ProductoFinancieroResponseEntity[]} Entidades validadas del listado.
   */
  public toEntities(respuesta: unknown): ProductoFinancieroResponseEntity[] {
    if (
      typeof respuesta !== 'object' ||
      respuesta === null ||
      !('data' in respuesta) ||
      !Array.isArray(respuesta.data)
    ) {
      throw new Error('La respuesta del backend no contiene una lista de productos válida.');
    }

    return respuesta.data.map((producto: unknown) => this.toEntity(producto));
  }

  /**
   * Valida la respuesta envuelta devuelta al crear o actualizar un producto.
   * @param respuesta {unknown} Cuerpo recibido desde el endpoint de mutación.
   * @param metodo {string} Método HTTP que produjo la respuesta.
   * @returns {ProductoFinancieroResponseEntity} Entidad validada del producto mutado.
   */
  public toMutationEntity(
    respuesta: unknown,
    metodo: 'POST' | 'PUT',
  ): ProductoFinancieroResponseEntity {
    if (typeof respuesta !== 'object' || respuesta === null || !('data' in respuesta)) {
      throw new Error(`La respuesta ${metodo} del backend debe contener un producto.`);
    }

    return this.toEntity(respuesta.data);
  }

  /**
   * Valida y obtiene el mensaje de confirmación de una eliminación.
   * @param respuesta {unknown} Cuerpo recibido desde el endpoint de eliminación.
   * @returns {string} Mensaje de confirmación devuelto por el backend.
   */
  public toDeleteMessage(respuesta: unknown): string {
    if (
      typeof respuesta !== 'object' ||
      respuesta === null ||
      !('message' in respuesta) ||
      typeof respuesta.message !== 'string'
    ) {
      throw new Error('La respuesta DELETE del backend no contiene un mensaje válido.');
    }

    return respuesta.message;
  }

  /**
   * Valida el resultado del endpoint de verificación de identificador.
   * @param respuesta {unknown} Cuerpo recibido desde el endpoint de verificación.
   * @returns {boolean} Indica si el identificador ya existe.
   */
  public toVerificationResult(respuesta: unknown): boolean {
    if (typeof respuesta !== 'boolean') {
      throw new Error('La respuesta de verificación del backend no es válida.');
    }

    return respuesta;
  }

  /**
   * Convierte una entidad de solicitud al modelo esperado por la API.
   * @param producto {Partial<ProductoFinancieroRequestEntity>} Entidad que se enviará al backend.
   * @returns {ProductoFinancieroApiProductModel} Modelo de solicitud con los campos del API.
   */
  public toApiModel(
    producto: Partial<ProductoFinancieroRequestEntity>,
  ): ProductoFinancieroApiProductModel {
    return {
      id: producto.Id ?? '',
      name: producto.Name ?? '',
      description: producto.Description ?? '',
      logo: producto.Logo ?? '',
      date_release: this.formatearFecha(producto.Date_release),
      date_revision: this.formatearFecha(producto.Date_revision),
    };
  }

  /**
   * Comprueba que el valor recibido cumpla la estructura del modelo de API.
   * @param valor {unknown} Valor sin validar recibido desde el backend.
   * @returns {ProductoFinancieroApiProductModel} Modelo de API validado.
   */
  private validarProducto(valor: unknown): ProductoFinancieroApiProductModel {
    if (
      typeof valor !== 'object' ||
      valor === null ||
      !('id' in valor) ||
      !('name' in valor) ||
      !('description' in valor) ||
      !('logo' in valor) ||
      !('date_release' in valor) ||
      !('date_revision' in valor) ||
      typeof valor.id !== 'string' ||
      typeof valor.name !== 'string' ||
      typeof valor.description !== 'string' ||
      typeof valor.logo !== 'string' ||
      typeof valor.date_release !== 'string' ||
      typeof valor.date_revision !== 'string'
    ) {
      throw new Error('La respuesta del backend contiene un producto financiero inválido.');
    }

    return {
      id: valor.id,
      name: valor.name,
      description: valor.description,
      logo: valor.logo,
      date_release: valor.date_release,
      date_revision: valor.date_revision,
    };
  }

  /**
   * Convierte una fecha de API a una fecha local sin alterar el día calendario.
   * @param valor {string} Fecha serializada recibida del backend.
   * @param campo {string} Nombre del campo con fecha.
   * @param id {string} Identificador del producto asociado.
   * @returns {Date} Fecha local válida.
   */
  private parsearFecha(valor: string, campo: string, id: string): Date {
    const coincidencia = /^(\d{4})-(\d{2})-(\d{2})(?:T.*)?$/.exec(valor);
    if (!coincidencia) {
      throw new Error(`El producto ${id} contiene una fecha inválida en ${campo}.`);
    }

    const [, anio, mes, dia] = coincidencia;
    const fecha = new Date(Number(anio), Number(mes) - 1, Number(dia));
    if (
      fecha.getFullYear() !== Number(anio) ||
      fecha.getMonth() !== Number(mes) - 1 ||
      fecha.getDate() !== Number(dia)
    ) {
      throw new Error(`El producto ${id} contiene una fecha inválida en ${campo}.`);
    }

    return fecha;
  }

  /**
   * Serializa una fecha local como date-only, formato aceptado por el backend.
   * @param fecha {Date | undefined} Fecha que se enviará al backend.
   * @returns {string} Fecha con formato YYYY-MM-DD.
   */
  private formatearFecha(fecha: Date | undefined): string {
    if (!fecha || Number.isNaN(fecha.getTime())) {
      throw new Error('No se puede enviar una fecha de producto inválida.');
    }

    const anio = fecha.getFullYear();
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    const dia = String(fecha.getDate()).padStart(2, '0');
    return `${anio}-${mes}-${dia}`;
  }
}
