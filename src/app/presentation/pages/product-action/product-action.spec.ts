import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProductActionComponent } from './product-action.component';

describe('ProductActionComponent', () => {
  let component: ProductActionComponent;
  let fixture: ComponentFixture<ProductActionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductActionComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductActionComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
