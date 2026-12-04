import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Welcome } from './welcome';

describe('Welcome', () => {
  let component: Welcome;
  let fixture: ComponentFixture<Welcome>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Welcome],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(Welcome);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render Optimus search and filters above the document list', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const search = compiled.querySelector('#document-search');
    const filterPanel = compiled.querySelector('[aria-label="Filtros de documentos"]');
    const documentList = compiled.querySelector('app-document-list');

    expect(search).toBeTruthy();
    expect(compiled.querySelector('p-select')).toBeTruthy();
    expect(compiled.querySelector('p-datepicker')).toBeTruthy();
    expect(
      filterPanel !== null &&
        documentList !== null &&
        Boolean(
          filterPanel.compareDocumentPosition(documentList) & Node.DOCUMENT_POSITION_FOLLOWING,
        ),
    ).toBe(true);
  });

  it('should filter the document list as the reactive search value changes', async () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const search = compiled.querySelector<HTMLInputElement>('#document-search')!;

    search.value = 'matricula reglamento';
    search.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(compiled.querySelectorAll('app-document-list tbody tr')).toHaveLength(1);
    expect(compiled.querySelector('app-document-list tbody tr')?.textContent).toContain(
      'RCU-0087-2026-UNSCH',
    );
  });
});
