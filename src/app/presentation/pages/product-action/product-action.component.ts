import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  OnDestroy,
  OnInit,
  signal,
} from '@angular/core';
import {
  NonNullableFormBuilder,
  Validators,
  type AbstractControl,
  type AsyncValidatorFn,
  type ValidationErrors,
  type ValidatorFn,
} from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { IProductoFinancieroInteractor } from '@application';
import {
  ProductoFinancieroRequestModel,
  RoutesEnum,
  type ProductoFinancieroResponseModel,
} from '@domain';
import { catchError, finalize, map, of, Subscription, switchMap, timer } from 'rxjs';
import { ButtonComponent } from '../../components/button-component/button.component';
import { InputComponent } from '../../components/input-component/input.component';
import { SkeletonComponent } from '../../components/skeleton-component/skeleton.component';

/**
 * Campos editables del formulario de registro.
 */
type ProductActionField = 'id' | 'name' | 'description' | 'logo' | 'date_release';

/**
 * Página para registrar productos financieros con validación de disponibilidad del identificador.
 */
@Component({
  imports: [ButtonComponent, InputComponent, SkeletonComponent],
  selector: 'app-product-action',
  styleUrl: './product-action.component.css',
  templateUrl: './product-action.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductActionComponent implements OnInit, OnDestroy {
  private readonly interactor = inject(IProductoFinancieroInteractor);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly formBuilder = inject(NonNullableFormBuilder);
  private readonly idEdicion = this.route.snapshot.paramMap.get('id');
  private readonly suscripciones = new Subscription();

  protected readonly modoEdicion = signal(this.idEdicion !== null);
  protected readonly cargandoProducto = signal(false);
  protected readonly errorCargaProducto = signal<string | null>(null);
  private readonly productoOriginal = signal<ProductoFinancieroResponseModel | null>(null);
  /**
   * Campos de marcador de posición que imitan el formulario durante la carga de edición.
   */
  protected readonly camposSkeleton: readonly number[] = [0, 1, 2, 3, 4, 5];

  private readonly validarDisponibilidadId: AsyncValidatorFn = (control: AbstractControl) => {
    const id = String(control.value ?? '').trim();

    return timer(400).pipe(
      switchMap(() => this.interactor.getProductoFinanciero(id)),
      map((existe) => (existe ? { idAlreadyExists: true } : null)),
      catchError(() => of({ idVerificationFailed: true })),
    );
  };

  private readonly validarFechaLiberacion: ValidatorFn = (control: AbstractControl) => {
    const fecha = String(control.value ?? '');
    if (!fecha) {
      return null;
    }

    return fecha < this.obtenerFechaActualLocal() ? { dateInPast: true } : null;
  };

  /**
   * Formulario tipado para crear un producto financiero.
   */
  public readonly form = this.formBuilder.group({
    id: this.formBuilder.control(
      { value: '', disabled: this.modoEdicion() },
      {
        validators: [this.validarLongitudTexto(3, 10)],
        asyncValidators: [this.validarDisponibilidadId],
      },
    ),
    name: this.formBuilder.control('', {
      validators: [this.validarLongitudTexto(6, 100)],
    }),
    description: this.formBuilder.control('', {
      validators: [this.validarLongitudTexto(10, 200)],
    }),
    logo: this.formBuilder.control('', {
      validators: [Validators.required, Validators.pattern(/^https?:\/\/\S+$/i)],
    }),
    date_release: this.formBuilder.control('', {
      validators: [Validators.required, this.validarFechaLiberacion],
    }),
  });

  private readonly estadoFormulario = toSignal(this.form.statusChanges, {
    initialValue: this.form.status,
  });
  private readonly estadoInteraccion = toSignal(this.form.valueChanges, {
    initialValue: this.form.getRawValue(),
  });
  private readonly fechaLiberacion = toSignal(this.form.controls.date_release.valueChanges, {
    initialValue: this.form.controls.date_release.value,
  });

  protected readonly fechaRevision = computed(() =>
    this.calcularFechaRevision(this.fechaLiberacion()),
  );
  protected readonly verificandoId = computed(() => {
    this.estadoFormulario();
    return this.form.controls.id.pending;
  });
  protected readonly enviando = signal(false);
  protected readonly errorSolicitud = signal<string | null>(null);
  protected readonly reiniciarDeshabilitado = computed(() => {
    this.estadoInteraccion();
    return (
      this.form.pristine ||
      this.cargandoProducto() ||
      this.enviando() ||
      this.errorCargaProducto() !== null
    );
  });
  protected readonly enviarDeshabilitado = computed(() => {
    this.estadoInteraccion();
    return (
      this.form.pristine ||
      this.estadoFormulario() !== 'VALID' ||
      this.enviando() ||
      this.cargandoProducto() ||
      this.errorCargaProducto() !== null
    );
  });

  /**
   * Inicia la carga del producto cuando la página se abre en modo edición.
   */
  public ngOnInit(): void {
    if (this.idEdicion) {
      this.cargarProducto(this.idEdicion);
    }
  }

  /**
   * Cancela las peticiones y suscripciones iniciadas por el componente.
   */
  public ngOnDestroy(): void {
    this.suscripciones.unsubscribe();
  }

  /**
   * Regresa a la tabla de productos sin guardar cambios pendientes.
   */
  protected volverATabla(): void {
    void this.router.navigate(['/', RoutesEnum.HOME]);
  }

  /**
   * Actualiza un campo del formulario y marca la interacción como modificada.
   * @param campo {ProductActionField} Clave del campo actualizado.
   * @param valor {string} Nuevo valor escrito por el usuario.
   */
  protected actualizarCampo(campo: ProductActionField, valor: string): void {
    this.form.controls[campo].setValue(valor);
    this.form.controls[campo].markAsDirty();
    this.errorSolicitud.set(null);
  }

  /**
   * Marca como visitado el campo que acaba de perder el foco.
   * @param campo {ProductActionField} Clave del campo visitado.
   */
  protected marcarVisitado(campo: ProductActionField): void {
    this.form.controls[campo].markAsTouched();
  }

  /**
   * Devuelve el mensaje correspondiente al error visible de un campo.
   * @param campo {ProductActionField} Clave del campo que se consulta.
   * @returns {string} Mensaje de validación o una cadena vacía si no hay error visible.
   */
  protected obtenerErrorCampo(campo: ProductActionField): string {
    const control = this.form.controls[campo];
    if (!control.touched && !control.dirty) {
      return '';
    }

    const errores = control.errors;
    if (!errores) {
      return '';
    }

    if (errores['required']) {
      return 'Este campo es requerido.';
    }
    if (errores['minlength']) {
      return `Debe tener al menos ${errores['minlength'].requiredLength} caracteres.`;
    }
    if (errores['maxlength']) {
      return `No debe superar ${errores['maxlength'].requiredLength} caracteres.`;
    }
    if (errores['idAlreadyExists']) {
      return 'Este ID ya está registrado.';
    }
    if (errores['idVerificationFailed']) {
      return 'No se pudo verificar el ID. Intenta nuevamente.';
    }
    if (errores['pattern']) {
      return 'Ingresa una URL válida que comience con http:// o https://.';
    }
    if (errores['dateInPast']) {
      return 'La fecha de liberación debe ser hoy o una fecha posterior.';
    }

    return '';
  }

  /**
   * Restablece los valores, errores y estados de interacción del formulario.
   */
  protected reiniciarFormulario(): void {
    const producto = this.productoOriginal();
    if (this.modoEdicion() && producto) {
      this.form.reset(this.obtenerValoresFormulario(producto));
      this.form.controls.id.disable({ emitEvent: false });
    } else {
      this.form.reset({
        id: '',
        name: '',
        description: '',
        logo: '',
        date_release: '',
      });
    }

    this.errorSolicitud.set(null);
  }

  /**
   * Valida y envía el producto financiero al interactor.
   * @param event {Event} Evento de envío HTML del formulario.
   */
  protected enviarFormulario(event: Event): void {
    event.preventDefault();
    this.form.markAllAsTouched();

    if (this.form.invalid || this.form.pending || this.enviando()) {
      return;
    }

    const valores = this.form.getRawValue();
    const fechaRevision = this.fechaRevision();
    if (!fechaRevision) {
      this.errorSolicitud.set('Selecciona una fecha de liberación válida.');
      return;
    }

    const request = new ProductoFinancieroRequestModel({
      id: valores.id.trim(),
      name: valores.name.trim(),
      description: valores.description.trim(),
      logo: valores.logo.trim(),
      date_release: this.convertirFechaLocal(valores.date_release),
      date_revision: this.convertirFechaLocal(fechaRevision),
    });

    this.errorSolicitud.set(null);
    this.enviando.set(true);
    const operacion = this.modoEdicion()
      ? this.interactor.putProductoFinanciero(request)
      : this.interactor.postProductoFinanciero(request);

    this.suscripciones.add(
      operacion.pipe(finalize(() => this.enviando.set(false))).subscribe({
        next: () => {
          void this.router.navigate(['/', RoutesEnum.HOME]);
        },
        error: (error: unknown) => this.errorSolicitud.set(this.obtenerMensajeError(error)),
      }),
    );
  }

  /**
   * Busca y carga los datos del producto que corresponde al identificador de la ruta.
   * @param id {string} Identificador del producto que se editará.
   */
  private cargarProducto(id: string): void {
    this.cargandoProducto.set(true);
    this.suscripciones.add(
      this.interactor
        .getProductosFinancieros()
        .pipe(finalize(() => this.cargandoProducto.set(false)))
        .subscribe({
          next: (productos) => {
            const producto = productos.find((item) => item.id === id);
            if (!producto) {
              this.errorCargaProducto.set('No se encontró el producto que deseas editar.');
              return;
            }

            this.productoOriginal.set(producto);
            this.form.reset(this.obtenerValoresFormulario(producto));
            this.form.controls.id.disable({ emitEvent: false });
          },
          error: (error: unknown) => this.errorCargaProducto.set(this.obtenerMensajeError(error)),
        }),
    );
  }

  /**
   * Prepara los valores del producto para cargarlos en el formulario.
   * @param producto {ProductoFinancieroResponseModel} Producto original recibido de la aplicación.
   * @returns {{ id: string; name: string; description: string; logo: string; date_release: string }} Valores compatibles con el formulario.
   */
  private obtenerValoresFormulario(producto: ProductoFinancieroResponseModel): {
    id: string;
    name: string;
    description: string;
    logo: string;
    date_release: string;
  } {
    return {
      id: producto.id,
      name: producto.name,
      description: producto.description,
      logo: producto.logo,
      date_release: this.formatearFechaInput(producto.date_release),
    };
  }

  /**
   * Crea una validación de longitud que ignora espacios al inicio y al final.
   * @param longitudMinima {number} Cantidad mínima de caracteres significativos.
   * @param longitudMaxima {number} Cantidad máxima de caracteres significativos.
   * @returns {ValidatorFn} Validador compatible con Reactive Forms.
   */
  private validarLongitudTexto(longitudMinima: number, longitudMaxima: number): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const longitud = String(control.value ?? '').trim().length;
      if (longitud === 0) {
        return { required: true };
      }
      if (longitud < longitudMinima) {
        return { minlength: { requiredLength: longitudMinima, actualLength: longitud } };
      }
      if (longitud > longitudMaxima) {
        return { maxlength: { requiredLength: longitudMaxima, actualLength: longitud } };
      }

      return null;
    };
  }

  /**
   * Calcula la fecha de revisión un año después de la fecha de liberación.
   * @param fechaLiberacion {string} Fecha de liberación en formato ISO de fecha.
   * @returns {string} Fecha de revisión en formato ISO o una cadena vacía.
   */
  private calcularFechaRevision(fechaLiberacion: string): string {
    if (!fechaLiberacion) {
      return '';
    }

    const fecha = new Date(`${fechaLiberacion}T00:00:00.000Z`);
    if (Number.isNaN(fecha.getTime())) {
      return '';
    }

    fecha.setUTCFullYear(fecha.getUTCFullYear() + 1);
    return fecha.toISOString().slice(0, 10);
  }

  /**
   * Convierte una fecha de calendario a una fecha local sin desplazar el día al serializarla.
   * @param fechaIso {string} Fecha de calendario en formato YYYY-MM-DD.
   * @returns {Date} Fecha local con el mismo año, mes y día.
   */
  private convertirFechaLocal(fechaIso: string): Date {
    const [anio, mes, dia] = fechaIso.split('-').map(Number);
    return new Date(anio, mes - 1, dia);
  }

  /**
   * Formatea una fecha local para asignarla a un campo HTML de tipo date.
   * @param fecha {Date} Fecha que se mostrará en el formulario.
   * @returns {string} Fecha en formato YYYY-MM-DD.
   */
  private formatearFechaInput(fecha: Date): string {
    const anio = fecha.getFullYear();
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    const dia = String(fecha.getDate()).padStart(2, '0');

    return `${anio}-${mes}-${dia}`;
  }

  /**
   * Obtiene la fecha del calendario local, que es la que utiliza el campo HTML de tipo fecha.
   * @returns {string} Fecha actual en formato ISO de fecha.
   */
  private obtenerFechaActualLocal(): string {
    const hoy = new Date();
    const anio = hoy.getFullYear();
    const mes = String(hoy.getMonth() + 1).padStart(2, '0');
    const dia = String(hoy.getDate()).padStart(2, '0');

    return `${anio}-${mes}-${dia}`;
  }

  /**
   * Convierte un error del interactor en un mensaje visible.
   * @param error {unknown} Error emitido durante el registro.
   * @returns {string} Mensaje legible para el usuario.
   */
  private obtenerMensajeError(error: unknown): string {
    if (error instanceof Error && error.message.trim()) {
      return error.message;
    }

    return 'No fue posible registrar el producto financiero.';
  }
}
