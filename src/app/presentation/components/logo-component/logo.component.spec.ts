import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LogoComponent } from './logo.component';

describe('LogoComponent', () => {
  let component: LogoComponent;
  let fixture: ComponentFixture<LogoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LogoComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(LogoComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display the configured brand name', () => {
    fixture.componentRef.setInput('brandName', 'Financia');
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Financia');
  });

  it('should show the default SVG when the image fails to load', () => {
    fixture.componentRef.setInput('imageSrc', 'https://example.test/logo.png');
    fixture.componentRef.setInput('imageAlt', 'Logo de Tarjeta Oro');
    fixture.componentRef.setInput('brandName', '');
    fixture.detectChanges();

    const image: HTMLImageElement = fixture.nativeElement.querySelector('.brand-image');
    image.dispatchEvent(new Event('error'));
    fixture.detectChanges();

    const fallback: SVGElement | null = fixture.nativeElement.querySelector('svg[role="img"]');
    expect(fixture.nativeElement.querySelector('.brand-image')).toBeNull();
    expect(fallback?.getAttribute('aria-label')).toBe('Logo de Tarjeta Oro');

    fixture.componentRef.setInput('imageSrc', 'https://example.test/otro-logo.png');
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.brand-image')).not.toBeNull();
  });

  it('should show the default SVG when no image source is provided', () => {
    fixture.componentRef.setInput('imageAlt', 'Logo de Tarjeta Oro');
    fixture.componentRef.setInput('brandName', '');
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.brand-image')).toBeNull();
    expect(
      fixture.nativeElement.querySelector('svg[role="img"]')?.getAttribute('aria-label'),
    ).toBe('Logo de Tarjeta Oro');
  });
});
