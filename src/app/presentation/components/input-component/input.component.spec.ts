import { ComponentFixture, TestBed } from '@angular/core/testing';
import { InputComponent } from './input.component';

describe('InputComponent', () => {
  let component: InputComponent;
  let fixture: ComponentFixture<InputComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [InputComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(InputComponent);
    fixture.componentRef.setInput('inputId', 'product-name');
    fixture.componentRef.setInput('label', 'Nombre');
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show the error state and associate the message with the input', () => {
    fixture.componentRef.setInput('errorMessage', 'Este campo es requerido');
    fixture.detectChanges();

    const input: HTMLInputElement = fixture.nativeElement.querySelector('input');
    const error: HTMLElement = fixture.nativeElement.querySelector('[role="alert"]');

    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-describedby')).toBe('product-name-error');
    expect(error.textContent).toContain('Este campo es requerido');
  });

  it('should emit the edited value', () => {
    const emittedValues: string[] = [];
    component.valueChange.subscribe((value) => emittedValues.push(value));

    const input: HTMLInputElement = fixture.nativeElement.querySelector('input');
    input.value = 'Tarjeta Oro';
    input.dispatchEvent(new Event('input'));

    expect(emittedValues).toEqual(['Tarjeta Oro']);
  });

  it('should emit when the field loses focus', () => {
    const blurred = jest.fn();
    component.blurred.subscribe(blurred);

    const input: HTMLInputElement = fixture.nativeElement.querySelector('input');
    input.dispatchEvent(new Event('blur'));

    expect(blurred).toHaveBeenCalledTimes(1);
  });
});
