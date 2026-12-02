import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PedidoEntregaPage } from './pedido-entrega.page';

describe('PedidoEntregaPage', () => {
  let component: PedidoEntregaPage;
  let fixture: ComponentFixture<PedidoEntregaPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(PedidoEntregaPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
