import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { DocumentList } from './document-list';

describe('DocumentList', () => {
  let component: DocumentList;
  let fixture: ComponentFixture<DocumentList>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DocumentList],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(DocumentList);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show only the first five page numbers', () => {
    fixture.detectChanges();

    const pageNumbers = Array.from(
      fixture.nativeElement.querySelectorAll(
        'nav[aria-label="Paginación de documentos"] button[aria-label^="Página"]',
      ),
      (button: HTMLButtonElement) => button.textContent?.trim(),
    ).filter((text) => /^\d+$/.test(text ?? ''));

    expect(pageNumbers).toEqual(['1', '2', '3', '4', '5']);
  });

  it('should move the page window and show ellipses when reaching page five', () => {
    fixture.detectChanges();
    fixture.nativeElement.querySelector('button[aria-label="Página 5"]').click();
    fixture.detectChanges();

    const nav = fixture.nativeElement.querySelector(
      'nav[aria-label="Paginación de documentos"]',
    );
    const pageNumbers = Array.from(
      nav.querySelectorAll('button[aria-label^="Página"]'),
      (button: HTMLButtonElement) => button.textContent?.trim(),
    ).filter((text) => /^\d+$/.test(text ?? ''));
    const ellipses = nav.querySelectorAll('span[aria-hidden="true"]');

    expect(pageNumbers).toEqual(['5', '6', '7', '8', '9']);
    expect(ellipses.length).toBe(2);
  });
});
