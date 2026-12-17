import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ContextMenuComponent } from './context-menu.component';

describe('ContextMenuComponent', () => {
  let component: ContextMenuComponent;
  let fixture: ComponentFixture<ContextMenuComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ContextMenuComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ContextMenuComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit the action selected from its menu', () => {
    const actions = [
      { id: 'edit', label: 'Editar' },
      { id: 'delete', label: 'Eliminar', destructive: true },
    ];
    const selected = jest.fn();
    fixture.componentRef.setInput('actions', actions);
    component.selected.subscribe(selected);
    fixture.detectChanges();

    const trigger: HTMLButtonElement = fixture.nativeElement.querySelector(
      '[aria-label="Abrir menú de acciones"]',
    );
    trigger.click();
    fixture.detectChanges();

    const menu: HTMLElement = fixture.nativeElement.querySelector('[role="menu"]');
    expect(menu.style.top).not.toBe('');
    expect(menu.style.left).not.toBe('');
    expect(fixture.nativeElement.classList.contains('context-menu--open')).toBe(true);

    const editAction: HTMLButtonElement = fixture.nativeElement.querySelector('[role="menuitem"]');
    editAction.click();

    expect(selected).toHaveBeenCalledWith(actions[0]);
  });
});
