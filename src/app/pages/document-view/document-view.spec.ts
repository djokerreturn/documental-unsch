import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Location } from '@angular/common';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { DocumentView } from './document-view';

describe('DocumentView', () => {
  let component: DocumentView;
  let fixture: ComponentFixture<DocumentView>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DocumentView],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: convertToParamMap({ number: 'RR-0123-2026-UNSCH' }),
            },
          },
        },
        { provide: Location, useValue: { getState: () => ({ documentFound: true }) } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(DocumentView);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display the matching document and its PDF preview', () => {
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('#document-number')?.textContent).toContain(
      'RR-0123-2026-UNSCH',
    );
    expect(compiled.querySelector('iframe')?.getAttribute('title')).toContain(
      'RR-0123-2026-UNSCH',
    );
    expect(compiled.querySelector('[role="status"]')?.textContent).toContain(
      'Documento encontrado',
    );
  });
});
