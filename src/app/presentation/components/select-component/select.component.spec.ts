import { ComponentFixture, TestBed } from '@angular/core/testing';
import type { SelectOption } from '@domain';
import { SelectComponent } from './select.component';

describe('SelectComponent', () => {
  let component: SelectComponent;
  let fixture: ComponentFixture<SelectComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SelectComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(SelectComponent);
    fixture.componentRef.setInput('label', 'Filas por página');
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit the selected option', () => {
    const options: SelectOption[] = [
      { value: '5', label: '5 filas' },
      { value: '10', label: '10 filas' },
    ];
    const valueChange = jest.fn();
    fixture.componentRef.setInput('options', options);
    component.valueChange.subscribe(valueChange);
    fixture.detectChanges();

    const select: HTMLSelectElement = fixture.nativeElement.querySelector('select');
    select.value = '10';
    select.dispatchEvent(new Event('change'));

    expect(valueChange).toHaveBeenCalledWith('10');
  });
});
