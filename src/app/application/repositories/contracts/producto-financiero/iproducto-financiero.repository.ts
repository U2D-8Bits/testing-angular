import { ProductoFinancieroRequestModel, ProductoFinancieroResponseModel } from "@domain";
import { Observable } from "rxjs";

export abstract class IProductoFinancieroRepository {
    public abstract getProductosFinancieros:() => Observable<ProductoFinancieroResponseModel[]>;

    public abstract postProductoFinanciero:(body: ProductoFinancieroRequestModel) => Observable<ProductoFinancieroResponseModel>;

    public abstract putProductoFinanciero:(body: ProductoFinancieroRequestModel) => Observable<ProductoFinancieroResponseModel>;

    public abstract deleteProductoFinanciero:(id: string) => Observable<string>;

    public abstract getProductoFinanciero:(id: string) => Observable<boolean>;
}