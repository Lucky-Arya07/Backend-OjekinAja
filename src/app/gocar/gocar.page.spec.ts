import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GocarPage } from './gocar.page';

describe('GocarPage', () => {
  let component: GocarPage;
  let fixture: ComponentFixture<GocarPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(GocarPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
