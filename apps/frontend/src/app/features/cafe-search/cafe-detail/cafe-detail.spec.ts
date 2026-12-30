import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { CafeDetail } from './cafe-detail';

describe('CafeDetail', () => {
  let component: CafeDetail;
  let fixture: ComponentFixture<CafeDetail>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CafeDetail],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(CafeDetail);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('links to the cafe details page', async () => {
    fixture.componentRef.setInput('cafe', {
      id: 'abc',
      name: 'Test',
      lat: 40.4,
      lng: 49.8,
      address: 'Baku',
      phone: null,
      website: null,
      openingHours: null,
    });
    await fixture.whenStable();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('a[href="/cafes/abc"]')).not.toBeNull();
  });
});
