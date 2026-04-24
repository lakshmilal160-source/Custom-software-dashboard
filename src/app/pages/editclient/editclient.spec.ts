import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Editclient } from './editclient';

describe('Editclient', () => {
  let component: Editclient;
  let fixture: ComponentFixture<Editclient>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Editclient]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Editclient);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
