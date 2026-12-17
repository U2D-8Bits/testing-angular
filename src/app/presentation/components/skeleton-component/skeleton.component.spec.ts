import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SkeletonComponent } from './skeleton.component';

describe('SkeletonComponent', () => {
  let fixture: ComponentFixture<SkeletonComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SkeletonComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(SkeletonComponent);
    fixture.detectChanges();
  });

  it('should render a hidden placeholder with configurable dimensions', () => {
    fixture.componentRef.setInput('width', '48%');
    fixture.componentRef.setInput('height', '40px');
    fixture.componentRef.setInput('borderRadius', '50%');
    fixture.detectChanges();

    const placeholder: HTMLElement = fixture.nativeElement.querySelector('.skeleton');

    expect(fixture.nativeElement.getAttribute('aria-hidden')).toBe('true');
    expect(placeholder.style.width).toBe('48%');
    expect(placeholder.style.height).toBe('40px');
    expect(placeholder.style.borderRadius).toBe('50%');
  });
});
