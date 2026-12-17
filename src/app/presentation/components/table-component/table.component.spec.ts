import { ComponentFixture, TestBed } from '@angular/core/testing';
import type { TableColumn, TableRow } from '@domain';
import { TablePreferencesStore } from './table-preferences.store';
import { TableComponent } from './table.component';

describe('TableComponent', () => {
  let component: TableComponent;
  let fixture: ComponentFixture<TableComponent>;

  const columns: TableColumn[] = [
    { key: 'initials', label: 'Logo', avatar: true },
    { key: 'name', label: 'Nombre del producto' },
    { key: 'releaseDate', label: 'Fecha de liberación', tooltip: 'Fecha de salida del producto' },
  ];

  const rows: TableRow[] = [
    { initials: 'JG', name: 'Tarjeta Oro', releaseDate: '01/01/2025' },
    { initials: 'LM', name: 'Cuenta Ahorro', releaseDate: '02/01/2025' },
    { initials: 'AR', name: 'Crédito Personal', releaseDate: '03/01/2025' },
    { initials: 'CP', name: 'Tarjeta Básica', releaseDate: '04/01/2025' },
    { initials: 'NV', name: 'Cuenta Nómina', releaseDate: '05/01/2025' },
    { initials: 'EG', name: 'Tarjeta Viajes', releaseDate: '06/01/2025' },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TableComponent],
    }).compileComponents();

    TestBed.inject(TablePreferencesStore).setPageSize(5);
    fixture = TestBed.createComponent(TableComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('columns', columns);
    fixture.componentRef.setInput('rows', rows);
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should filter rows by the search term', () => {
    const search: HTMLInputElement = fixture.nativeElement.querySelector('input[type="search"]');
    search.value = 'ahorro';
    search.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    const body = fixture.nativeElement.querySelector('tbody') as HTMLElement;

    expect(body.textContent).toContain('Cuenta Ahorro');
    expect(body.textContent).not.toContain('Tarjeta Oro');
  });

  it('should render image columns with the reusable logo component', () => {
    fixture.componentRef.setInput('columns', [
      { key: 'logo', label: 'Logo', image: true, imageAltKey: 'name' },
    ]);
    fixture.componentRef.setInput('rows', [
      { logo: 'https://example.test/logo.png', name: 'Tarjeta Oro' },
    ]);
    fixture.detectChanges();

    const logo: HTMLElement = fixture.nativeElement.querySelector('app-logo-component');
    const image: HTMLImageElement | null = logo.querySelector('img');

    expect(image?.getAttribute('src')).toBe('https://example.test/logo.png');
    expect(image?.alt).toBe('Logo de Tarjeta Oro');
  });

  it('should show all rows after increasing page size and emit the add request', () => {
    const addRequested = jest.fn();
    component.addRequested.subscribe(addRequested);

    const pageSize: HTMLSelectElement = fixture.nativeElement.querySelector(
      'app-select-component select',
    );
    pageSize.value = '10';
    pageSize.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    const body = fixture.nativeElement.querySelector('tbody') as HTMLElement;
    const addButton: HTMLButtonElement =
      fixture.nativeElement.querySelector('.data-table__add button');
    addButton.click();

    expect(body.textContent).toContain('Tarjeta Viajes');
    expect(fixture.nativeElement.querySelectorAll('.data-table__row')).toHaveLength(6);
    expect(addRequested).toHaveBeenCalledTimes(1);
  });

  it('should emit the selected row and context-menu action', () => {
    const rowActionRequested = jest.fn();
    component.rowActionRequested.subscribe(rowActionRequested);
    const rowAction: HTMLButtonElement = fixture.nativeElement.querySelector(
      '.data-table__row-action button',
    );

    rowAction.click();
    fixture.detectChanges();

    const editAction: HTMLButtonElement = fixture.nativeElement.querySelector('[role="menuitem"]');
    editAction.click();

    expect(rowActionRequested).toHaveBeenCalledWith({
      row: rows[0],
      action: { id: 'edit', label: 'Editar' },
    });
  });

  it('should update the page size using the reusable select component', () => {
    const pageSize: HTMLSelectElement = fixture.nativeElement.querySelector(
      'app-select-component select',
    );
    pageSize.value = '10';
    pageSize.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    expect(pageSize.value).toBe('10');
    expect(fixture.nativeElement.querySelectorAll('.data-table__row')).toHaveLength(6);
  });

  it('should preserve the selected page size after the table component is destroyed', () => {
    const preferences = TestBed.inject(TablePreferencesStore);
    const pageSize: HTMLSelectElement = fixture.nativeElement.querySelector(
      'app-select-component select',
    );
    pageSize.value = '10';
    pageSize.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    expect(preferences.pageSize()).toBe(10);
    expect(fixture.debugElement.injector.get(TablePreferencesStore)).toBe(preferences);

    fixture.destroy();
    fixture = TestBed.createComponent(TableComponent);
    fixture.componentRef.setInput('columns', columns);
    fixture.componentRef.setInput('rows', rows);
    fixture.detectChanges();

    const restoredPageSize: HTMLSelectElement = fixture.nativeElement.querySelector(
      'app-select-component select',
    );

    expect(TestBed.inject(TablePreferencesStore)).toBe(preferences);
    expect(fixture.debugElement.injector.get(TablePreferencesStore).pageSize()).toBe(10);
    expect(restoredPageSize.value).toBe('10');
  });
});
