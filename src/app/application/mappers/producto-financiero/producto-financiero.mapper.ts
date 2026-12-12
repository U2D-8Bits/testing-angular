import { Mapper, ProductoFinancieroRequestEntity, ProductoFinancieroRequestModel, ProductoFinancieroResponseEntity, ProductoFinancieroResponseModel } from "@domain";

/**
 * Mapper encargado de transformar los datos de solicitud de un producto financiero
 * entre la entidad de dominio y el modelo de infraestructura.
 */
export class ProductoFinancieroRequestMapper extends Mapper<ProductoFinancieroRequestEntity, ProductoFinancieroRequestModel>{
    /**
     * Convierte una entidad de solicitud de producto financiero en un modelo de solicitud.
     * @param param {ProductoFinancieroRequestEntity} Entidad de solicitud de producto financiero de origen.
     * @returns {ProductoFinancieroRequestModel} Modelo de solicitud de producto financiero mapeado.
     */
    public mapFrom(param?: ProductoFinancieroRequestEntity): ProductoFinancieroRequestModel {
        if (!param) {
            return new ProductoFinancieroRequestModel({});
        }

        return new ProductoFinancieroRequestModel({
            id: param.Id,
            name: param.Name,
            logo: param.Logo,
            description: param.Description,
            date_release: param.Date_release,
            date_revision: param.Date_revision
        });
    }

    /**
     * Convierte un modelo de solicitud de producto financiero en una entidad de solicitud.
     * @param param {ProductoFinancieroRequestModel} Modelo de solicitud de producto financiero de origen.
     * @returns {ProductoFinancieroRequestEntity} Entidad de solicitud de producto financiero mapeada.
     */
    public mapTo(param?: ProductoFinancieroRequestModel): ProductoFinancieroRequestEntity {
        if (!param) {
            return new ProductoFinancieroRequestEntity({});
        }

        return new ProductoFinancieroRequestEntity({
            Date_release: param.date_release,
            Date_revision: param.date_revision,
            Description: param.description,
            Id: param.id,
            Logo: param.logo,
            Name: param.name
        });
    }
}

/**
 * Mapper encargado de transformar los datos de respuesta de un producto financiero
 * entre la entidad de dominio y el modelo de infraestructura.
 */
export class ProductoFinancieroResponseMapper extends Mapper<ProductoFinancieroResponseEntity, ProductoFinancieroResponseModel>{
    /**
     * Convierte una entidad de respuesta de producto financiero en un modelo de respuesta.
     * @param param {ProductoFinancieroResponseEntity} Entidad de respuesta de producto financiero de origen.
     * @returns {ProductoFinancieroResponseModel} Modelo de respuesta de producto financiero mapeado.
     */
    public mapFrom(param?: ProductoFinancieroResponseEntity): ProductoFinancieroResponseModel {
        if (!param) {
            return new ProductoFinancieroResponseModel({});
        }

        return new ProductoFinancieroResponseModel({
            date_release: param.Date_release,
            date_revision: param.Date_revision,
            description: param.Description,
            id: param.Id,
            logo: param.Logo,
            name: param.Name
        });
    }

    /**
     * Convierte un modelo de respuesta de producto financiero en una entidad de respuesta.
     * @param param {ProductoFinancieroResponseModel} Modelo de respuesta de producto financiero de origen.
     * @returns {ProductoFinancieroResponseEntity} Entidad de respuesta de producto financiero mapeada.
     */
    public mapTo(param?: ProductoFinancieroResponseModel): ProductoFinancieroResponseEntity {
        if (!param) {
            return new ProductoFinancieroResponseEntity({});
        }

        return new ProductoFinancieroResponseEntity({
            Date_release: param.date_release,
            Date_revision: param.date_revision,
            Description: param.description,
            Id: param.id,
            Logo: param.logo,
            Name: param.name
        });
    }
}