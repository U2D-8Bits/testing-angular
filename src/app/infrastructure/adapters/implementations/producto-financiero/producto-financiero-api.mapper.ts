import { ProductoFinancieroRequestEntity, ProductoFinancieroResponseEntity } from '@domain';
import { ProductoFinancieroApiProductModel } from './producto-financiero-api.model';

/**
 * Convierte entre las entidades de dominio y el contrato HTTP del backend.
 */
export class ProductoFinancieroApiMapper {
  /**
   * Convierte un registro recibido de la API a entidad de dominio.
   * @param producto {ProductoFinancieroApiProductModel} Registro HTTP del backend.
   * @returns {ProductoFinancieroResponseEntity} Entidad de producto financiero.
   */
  public toEntity(producto: ProductoFinancieroApiProductModel): ProductoFinancieroResponseEntity {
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
   * Convierte una entidad de solicitud al formato JSON requerido por el backend.
   * @param producto {Partial<ProductoFinancieroRequestEntity>} Entidad que se enviará al backend.
   * @returns {ProductoFinancieroApiProductModel} Cuerpo JSON con propiedades y fechas del API.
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
   * Convierte una fecha HTTP a una fecha local sin alterar el día calendario.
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
