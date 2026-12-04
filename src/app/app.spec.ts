import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { DocumentList } from './pages/document-list/document-list';

describe('DocumentList', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DocumentList],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should render the repository and paginate the documents', async () => {
    const fixture = TestBed.createComponent(DocumentList);
    fixture.componentRef.setInput('criteria', {
      query: '',
      type: '',
      year: '',
      fromDate: null,
      toDate: null,
    });
    fixture.detectChanges();
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelectorAll('tbody tr')).toHaveLength(3);
    expect(
      compiled.querySelector('[aria-label="Paginación de documentos"]')?.textContent,
    ).toContain('1–3 de 5');

    compiled.querySelector<HTMLButtonElement>('[aria-label="Página siguiente"]')!.click();
    fixture.detectChanges();
    expect(compiled.querySelectorAll('tbody tr')).toHaveLength(2);
    expect(
      compiled.querySelector('[aria-label="Paginación de documentos"]')?.textContent,
    ).toContain('4–5 de 5');
  });

  it('should search all relevant fields without requiring accents or word order', async () => {
    const fixture = TestBed.createComponent(DocumentList);
    fixture.componentRef.setInput('criteria', {
      query: 'matricula reglamento',
      type: '',
      year: '',
      fromDate: null,
      toDate: null,
    });
    fixture.detectChanges();
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelectorAll('tbody tr')).toHaveLength(1);
    expect(compiled.querySelector('tbody tr')?.textContent).toContain('RCU-0087-2026-UNSCH');
  });

  it('should combine type, year, and inclusive date filters', async () => {
    const fixture = TestBed.createComponent(DocumentList);
    fixture.componentRef.setInput('criteria', {
      query: '',
      type: 'Resolución Rectoral',
      year: '2026',
      fromDate: new Date(2026, 9, 17),
      toDate: new Date(2026, 10, 30),
    });
    fixture.detectChanges();
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelectorAll('tbody tr')).toHaveLength(1);
    expect(compiled.querySelector('tbody tr')?.textContent).toContain('RR-0123-2026-UNSCH');
  });

  it('should open the available PDF in a modal', async () => {
    const fixture = TestBed.createComponent(DocumentList);
    fixture.componentRef.setInput('criteria', {
      query: '',
      type: '',
      year: '',
      fromDate: null,
      toDate: null,
    });
    fixture.detectChanges();
    await fixture.whenStable();

    const compiled = fixture.nativeElement as HTMLElement;
    compiled
      .querySelector<HTMLButtonElement>(
        '[aria-label="Visualizar PDF de RR-0123-2026-UNSCH"]',
      )!
      .click();
    fixture.detectChanges();
    await fixture.whenStable();

    const dialog = document.body.querySelector('[role="dialog"]');
    expect(dialog).not.toBeNull();
    expect(dialog?.querySelector('iframe')?.getAttribute('title')).toContain(
      'RR-0123-2026-UNSCH',
    );
  });
});
