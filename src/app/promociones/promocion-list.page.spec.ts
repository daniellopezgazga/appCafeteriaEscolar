import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PromocionListPage } from './promocion-list.page';

describe('PromocionListPage', () => {
  let component: PromocionListPage;
  let fixture: ComponentFixture<PromocionListPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(PromocionListPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
