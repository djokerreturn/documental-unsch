import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Location } from '@angular/common';
import { PLATFORM_ID } from '@angular/core';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { afterEach, vi } from 'vitest';
import { DocumentView } from './document-view';

describe('DocumentView', () => {
  let component: DocumentView;
  let fixture: ComponentFixture<DocumentView>;

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  beforeEach(async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({ ok: true, status: 200 } as Response),
    );
    await TestBed.configureTestingModule({
      imports: [DocumentView],
      providers: [
        provideRouter([]),
        { provide: PLATFORM_ID, useValue: 'browser' },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: convertToParamMap({
                number: 'CERTIFICADO-A-144-2025-UNSCH-FCSA',
              }),
            },
          },
        },
        { provide: Location, useValue: { getState: () => ({ documentFound: true }) } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(DocumentView);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
    await Promise.resolve();
    fixture.detectChanges();
    expect(vi.mocked(globalThis.fetch)).toHaveBeenCalled();
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(Reflect.get(component, 'pdfAvailability')).toBe('available');
      expect(Reflect.get(component, 'pdfUrl')).toBeTruthy();
      expect(fixture.nativeElement.querySelector('iframe')).not.toBeNull();
    });
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display the matching document and its PDF preview', () => {
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('#document-number')?.textContent).toContain(
      'CERTIFICADO-A-144-2025-UNSCH-FCSA',
    );
    expect(compiled.querySelector('iframe')?.getAttribute('title')).toContain(
      'CERTIFICADO-A-144-2025-UNSCH-FCSA',
    );
    expect(compiled.querySelector('[role="status"]')?.textContent).toContain(
      'Documento encontrado',
    );
  });

  it('should show a message when the PDF is missing', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({ ok: false, status: 404 } as Response),
    );
    component.ngOnInit();
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(Reflect.get(component, 'pdfAvailability')).toBe('missing');
    });

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('iframe')).toBeNull();
    expect(compiled.textContent).toContain('No se encontró el archivo PDF solicitado.');
  });
});
