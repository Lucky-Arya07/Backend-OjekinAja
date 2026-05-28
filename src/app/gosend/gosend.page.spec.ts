import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GosendPage } from './gosend.page';

describe('GosendPage', () => {
  let component: GosendPage;
  let fixture: ComponentFixture<GosendPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(GosendPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
