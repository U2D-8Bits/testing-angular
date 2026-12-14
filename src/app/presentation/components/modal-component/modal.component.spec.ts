import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ModalComponent } from './modal.component';

describe('ModalComponent', () => {
  let component: ModalComponent;
  let fixture: ComponentFixture<ModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ModalComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ModalComponent);
    fixture.componentRef.setInput('message', '¿Confirmas la eliminación?');
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should open the native dialog when requested by the parent', async () => {
    const dialog: HTMLDialogElement = fixture.nativeElement.querySelector('dialog');
    const showModal = vi.fn(() => dialog.setAttribute('open', ''));
    Object.defineProperty(dialog, 'showModal', { configurable: true, value: showModal });

    fixture.componentRef.setInput('open', true);
    fixture.detectChanges();
    await fixture.whenStable();

    expect(showModal).toHaveBeenCalledOnce();
  });

  it('should emit confirmation and cancellation requests', () => {
    const confirmed = vi.fn();
    const cancelled = vi.fn();
    component.confirmed.subscribe(confirmed);
    component.cancelled.subscribe(cancelled);

    const confirmButton: HTMLButtonElement =
      fixture.nativeElement.querySelector('.button--primary');
    const cancelButton: HTMLButtonElement =
      fixture.nativeElement.querySelector('.button--secondary');

    confirmButton.click();
    cancelButton.click();

    expect(confirmed).toHaveBeenCalledOnce();
    expect(cancelled).toHaveBeenCalledOnce();
  });

  it('should prevent the native Escape behavior and notify the parent', () => {
    const cancelled = vi.fn();
    component.cancelled.subscribe(cancelled);
    const dialog: HTMLDialogElement = fixture.nativeElement.querySelector('dialog');
    const event = new Event('cancel', { cancelable: true });

    dialog.dispatchEvent(event);

    expect(event.defaultPrevented).toBe(true);
    expect(cancelled).toHaveBeenCalledOnce();
  });
});
