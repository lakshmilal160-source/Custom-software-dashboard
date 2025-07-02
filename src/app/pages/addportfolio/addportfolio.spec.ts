import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Addportfolio } from './addportfolio';

describe('Addportfolio', () => {
  let component: Addportfolio;
  let fixture: ComponentFixture<Addportfolio>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Addportfolio]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Addportfolio);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
