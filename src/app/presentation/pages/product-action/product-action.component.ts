import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import {
  NonNullableFormBuilder,
  Validators,
  type AbstractControl,
  type AsyncValidatorFn,
  type ValidationErrors,
  type ValidatorFn,
} from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { IProductoFinancieroInteractor } from '@application';
import { ProductoFinancieroRequestModel, RoutesEnum } from '@domain';
import { catchError, finalize, map, of, switchMap, timer } from 'rxjs';
import { ButtonComponent } from '../../components/button-component/button.component';
import { InputComponent } from '../../components/input-component/input.component';

/**
 * Campos editables del formulario de registro.
 */
type ProductActionField = 'id' | 'name' | 'description' | 'logo' | 'date_release';

/**
 * Página para registrar productos financieros con validación de disponibilidad del identificador.
 */
@Component({
  imports: [ButtonComponent, InputComponent],
  selector: 'app-product-action',
  styleUrl: './product-action.component.css',
  templateUrl: './product-action.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductActionComponent {
  private readonly interactor = inject(IProductoFinancieroInteractor);
  private readonly router = inject(Router);
  private readonly formBuilder = inject(NonNullableFormBuilder);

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
    id: this.formBuilder.control('', {
      validators: [this.validarLongitudTexto(3, 10)],
      asyncValidators: [this.validarDisponibilidadId],
    }),
    name: this.formBuilder.control('', {
      validators: [this.validarLongitudTexto(5, 100)],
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
  protected readonly enviarDeshabilitado = computed(
    () => this.estadoFormulario() !== 'VALID' || this.enviando(),
  );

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
    this.form.reset({
      id: '',
      name: '',
      description: '',
      logo: '',
      date_release: '',
    });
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
    this.interactor
      .postProductoFinanciero(request)
      .pipe(finalize(() => this.enviando.set(false)))
      .subscribe({
        next: () => {
          void this.router.navigate(['/', RoutesEnum.HOME]);
        },
        error: (error: unknown) => this.errorSolicitud.set(this.obtenerMensajeError(error)),
      });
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
