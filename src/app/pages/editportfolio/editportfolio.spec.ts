import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Editportfolio } from './editportfolio';

describe('Editportfolio', () => {
  let component: Editportfolio;
  let fixture: ComponentFixture<Editportfolio>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Editportfolio]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Editportfolio);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
