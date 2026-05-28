import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GoridePage } from './goride.page';

describe('GoridePage', () => {
  let component: GoridePage;
  let fixture: ComponentFixture<GoridePage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(GoridePage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
