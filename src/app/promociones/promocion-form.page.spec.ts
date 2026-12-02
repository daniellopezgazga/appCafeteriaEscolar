import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PromocionFormPage } from './promocion-form.page';

describe('PromocionFormPage', () => {
  let component: PromocionFormPage;
  let fixture: ComponentFixture<PromocionFormPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(PromocionFormPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
