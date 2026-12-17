import { HttpStatusCode } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import {
  ExcepcionClienteError,
  ProductoFinancieroRequestModel,
  ProductoFinancieroResponseModel,
} from '@domain';
import { firstValueFrom, of, throwError } from 'rxjs';
import { IProductoFinancieroRepository } from '../../repositories';
import { DeleteProductoFinancieroUseCase } from './delete-producto-financiero.usecase';
import { GetProductoFinancieroUseCase } from './get-producto-financiero.usecase';
import { GetProductosFinancierosUseCase } from './get-productos-financieros.usecase';
import { PostProductoFinancieroUseCase } from './post-producto-financiero.usecase';
import { PutProductoFinancieroUseCase } from './put-producto-financiero.usecase';

describe('Producto financiero use cases', () => {
  const producto = new ProductoFinancieroResponseModel({ id: 'prd-01', name: 'Tarjeta Oro' });
  const solicitud = new ProductoFinancieroRequestModel({ id: 'prd-01', name: 'Tarjeta Oro' });
  const repositoryMock = {
    getProductosFinancieros: jest.fn(() => of([producto])),
    postProductoFinanciero: jest.fn((_body: ProductoFinancieroRequestModel) => of(producto)),
    putProductoFinanciero: jest.fn((_body: ProductoFinancieroRequestModel) => of(producto)),
    deleteProductoFinanciero: jest.fn((_id: string) => of('Eliminado')),
    getProductoFinanciero: jest.fn((_id: string) => of(true)),
  };

  beforeEach(() => {
    repositoryMock.getProductosFinancieros.mockReset().mockReturnValue(of([producto]));
    repositoryMock.postProductoFinanciero.mockReset().mockReturnValue(of(producto));
    repositoryMock.putProductoFinanciero.mockReset().mockReturnValue(of(producto));
    repositoryMock.deleteProductoFinanciero.mockReset().mockReturnValue(of('Eliminado'));
    repositoryMock.getProductoFinanciero.mockReset().mockReturnValue(of(true));

    TestBed.configureTestingModule({
      providers: [
        DeleteProductoFinancieroUseCase,
        GetProductoFinancieroUseCase,
        GetProductosFinancierosUseCase,
        PostProductoFinancieroUseCase,
        PutProductoFinancieroUseCase,
        { provide: IProductoFinancieroRepository, useValue: repositoryMock },
      ],
    });
  });

  it('obtiene listas vacías y con productos, y propaga errores del repositorio', async () => {
    const useCase = TestBed.inject(GetProductosFinancierosUseCase);
    await expect(firstValueFrom(useCase.execute())).resolves.toEqual([producto]);

    repositoryMock.getProductosFinancieros.mockReturnValueOnce(of([]));
    await expect(firstValueFrom(useCase.execute())).resolves.toEqual([]);

    const errorCliente = new ExcepcionClienteError(HttpStatusCode.BadRequest, 'Inválido');
    repositoryMock.getProductosFinancieros.mockReturnValueOnce(throwError(() => errorCliente));
    await expect(firstValueFrom(useCase.execute())).rejects.toBe(errorCliente);

    repositoryMock.getProductosFinancieros.mockReturnValueOnce(
      throwError(() => new Error('falló')),
    );
    await expect(firstValueFrom(useCase.execute())).rejects.toMatchObject({
      status: HttpStatusCode.InternalServerError,
      message: 'falló',
    });
    const errorSinMensaje = new Error();
    Object.defineProperty(errorSinMensaje, 'message', { value: undefined });
    repositoryMock.getProductosFinancieros.mockReturnValueOnce(throwError(() => errorSinMensaje));
    await expect(firstValueFrom(useCase.execute())).rejects.toMatchObject({
      status: HttpStatusCode.InternalServerError,
      message: HttpStatusCode.InternalServerError.toString(),
    });
  });

  it('valida el identificador de consulta y convierte la respuesta a booleano', async () => {
    const useCase = TestBed.inject(GetProductoFinancieroUseCase);
    await expect(firstValueFrom(useCase.execute(' prd-01 '))).resolves.toBe(true);
    expect(repositoryMock.getProductoFinanciero).toHaveBeenCalledWith('prd-01');

    repositoryMock.getProductoFinanciero.mockReturnValueOnce(of(false));
    await expect(firstValueFrom(useCase.execute('prd-01'))).resolves.toBe(false);
    await expect(firstValueFrom(useCase.execute('  '))).rejects.toMatchObject({
      status: HttpStatusCode.BadRequest,
    });

    const errorCliente = new ExcepcionClienteError(HttpStatusCode.NotFound, 'No existe');
    repositoryMock.getProductoFinanciero.mockReturnValueOnce(throwError(() => errorCliente));
    await expect(firstValueFrom(useCase.execute('prd-01'))).rejects.toBe(errorCliente);

    repositoryMock.getProductoFinanciero.mockReturnValueOnce(throwError(() => new Error('falló')));
    await expect(firstValueFrom(useCase.execute('prd-01'))).rejects.toMatchObject({
      status: HttpStatusCode.InternalServerError,
      message: 'falló',
    });
    const errorSinMensaje = new Error();
    Object.defineProperty(errorSinMensaje, 'message', { value: undefined });
    repositoryMock.getProductoFinanciero.mockReturnValueOnce(throwError(() => errorSinMensaje));
    await expect(firstValueFrom(useCase.execute('prd-01'))).rejects.toMatchObject({
      status: HttpStatusCode.InternalServerError,
      message: HttpStatusCode.InternalServerError.toString(),
    });
  });

  it('valida la creación y normaliza respuestas y errores', async () => {
    const useCase = TestBed.inject(PostProductoFinancieroUseCase);
    await expect(firstValueFrom(useCase.execute(solicitud))).resolves.toBe(producto);
    await expect(firstValueFrom(useCase.execute(undefined))).rejects.toMatchObject({
      status: HttpStatusCode.BadRequest,
    });

    repositoryMock.postProductoFinanciero.mockReturnValueOnce(
      of(new ProductoFinancieroResponseModel({})),
    );
    await expect(firstValueFrom(useCase.execute(solicitud))).rejects.toMatchObject({
      status: HttpStatusCode.InternalServerError,
    });

    const errorCliente = new ExcepcionClienteError(HttpStatusCode.Conflict, 'Duplicado');
    repositoryMock.postProductoFinanciero.mockReturnValueOnce(throwError(() => errorCliente));
    await expect(firstValueFrom(useCase.execute(solicitud))).rejects.toBe(errorCliente);

    repositoryMock.postProductoFinanciero.mockReturnValueOnce(throwError(() => new Error('falló')));
    await expect(firstValueFrom(useCase.execute(solicitud))).rejects.toMatchObject({
      status: HttpStatusCode.InternalServerError,
      message: 'falló',
    });
    const errorSinMensaje = new Error();
    Object.defineProperty(errorSinMensaje, 'message', { value: undefined });
    repositoryMock.postProductoFinanciero.mockReturnValueOnce(throwError(() => errorSinMensaje));
    await expect(firstValueFrom(useCase.execute(solicitud))).rejects.toMatchObject({
      status: HttpStatusCode.InternalServerError,
      message: HttpStatusCode.InternalServerError.toString(),
    });
  });

  it('valida la actualización y normaliza respuestas y errores', async () => {
    const useCase = TestBed.inject(PutProductoFinancieroUseCase);
    await expect(firstValueFrom(useCase.execute(solicitud))).resolves.toBe(producto);
    await expect(firstValueFrom(useCase.execute(undefined))).rejects.toMatchObject({
      status: HttpStatusCode.BadRequest,
    });
    await expect(
      firstValueFrom(useCase.execute(new ProductoFinancieroRequestModel({ id: ' ' }))),
    ).rejects.toMatchObject({ status: HttpStatusCode.BadRequest });

    repositoryMock.putProductoFinanciero.mockReturnValueOnce(
      of(new ProductoFinancieroResponseModel({})),
    );
    await expect(firstValueFrom(useCase.execute(solicitud))).rejects.toMatchObject({
      status: HttpStatusCode.InternalServerError,
    });

    const errorCliente = new ExcepcionClienteError(HttpStatusCode.Conflict, 'Conflicto');
    repositoryMock.putProductoFinanciero.mockReturnValueOnce(throwError(() => errorCliente));
    await expect(firstValueFrom(useCase.execute(solicitud))).rejects.toBe(errorCliente);

    repositoryMock.putProductoFinanciero.mockReturnValueOnce(throwError(() => new Error('falló')));
    await expect(firstValueFrom(useCase.execute(solicitud))).rejects.toMatchObject({
      status: HttpStatusCode.InternalServerError,
      message: 'falló',
    });
    const errorSinMensaje = new Error();
    Object.defineProperty(errorSinMensaje, 'message', { value: undefined });
    repositoryMock.putProductoFinanciero.mockReturnValueOnce(throwError(() => errorSinMensaje));
    await expect(firstValueFrom(useCase.execute(solicitud))).rejects.toMatchObject({
      status: HttpStatusCode.InternalServerError,
      message: HttpStatusCode.InternalServerError.toString(),
    });
  });

  it('valida la eliminación, su mensaje y los errores del repositorio', async () => {
    const useCase = TestBed.inject(DeleteProductoFinancieroUseCase);
    await expect(firstValueFrom(useCase.execute(' prd-01 '))).resolves.toBe('Eliminado');
    expect(repositoryMock.deleteProductoFinanciero).toHaveBeenCalledWith('prd-01');

    repositoryMock.deleteProductoFinanciero.mockReturnValueOnce(of(' '));
    await expect(firstValueFrom(useCase.execute('prd-01'))).resolves.toBe(
      'Producto eliminado correctamente.',
    );
    await expect(firstValueFrom(useCase.execute(undefined))).rejects.toMatchObject({
      status: HttpStatusCode.BadRequest,
    });
    await expect(firstValueFrom(useCase.execute(' '))).rejects.toMatchObject({
      status: HttpStatusCode.BadRequest,
    });

    const errorCliente = new ExcepcionClienteError(HttpStatusCode.NotFound, 'No existe');
    repositoryMock.deleteProductoFinanciero.mockReturnValueOnce(throwError(() => errorCliente));
    await expect(firstValueFrom(useCase.execute('prd-01'))).rejects.toBe(errorCliente);

    repositoryMock.deleteProductoFinanciero.mockReturnValueOnce(
      throwError(() => new Error('falló')),
    );
    await expect(firstValueFrom(useCase.execute('prd-01'))).rejects.toMatchObject({
      status: HttpStatusCode.InternalServerError,
      message: 'falló',
    });
    const errorSinMensaje = new Error();
    Object.defineProperty(errorSinMensaje, 'message', { value: undefined });
    repositoryMock.deleteProductoFinanciero.mockReturnValueOnce(throwError(() => errorSinMensaje));
    await expect(firstValueFrom(useCase.execute('prd-01'))).rejects.toMatchObject({
      status: HttpStatusCode.InternalServerError,
      message: HttpStatusCode.InternalServerError.toString(),
    });
  });
});
