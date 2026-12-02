import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PedidoListPage } from './pedido-list.page';

describe('PedidoListPage', () => {
  let component: PedidoListPage;
  let fixture: ComponentFixture<PedidoListPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(PedidoListPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
