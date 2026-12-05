import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  ActivatedRoute,
  convertToParamMap,
  ParamMap,
  provideRouter,
  Router,
} from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { SearchDocument } from './search-document';
import { MessageService } from '@openng/optimus-ui/api';
import { DOCUMENTS } from '../../document.model';

describe('SearchDocument', () => {
  let component: SearchDocument;
  let fixture: ComponentFixture<SearchDocument>;
  let routeParams: BehaviorSubject<ParamMap>;

  afterEach(() => {
    vi.useRealTimers();
  });

  beforeEach(async () => {
    routeParams = new BehaviorSubject(convertToParamMap({}));
    await TestBed.configureTestingModule({
      imports: [SearchDocument],
      providers: [
        provideRouter([]),
        MessageService,
        {
          provide: ActivatedRoute,
          useValue: { paramMap: routeParams.asObservable() },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(SearchDocument);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should navigate to the matching document regardless of code casing and separators', async () => {
    vi.useFakeTimers();
    const router = TestBed.inject(Router);
    const navigate = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    const compiled = fixture.nativeElement as HTMLElement;
    const input = compiled.querySelector<HTMLInputElement>('#document-number')!;
    const documentNumber = DOCUMENTS[0].number;
    input.value = documentNumber.toLowerCase().replace(/-/g, ' ');
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    compiled.querySelector('form')!.dispatchEvent(
      new Event('submit', { bubbles: true, cancelable: true }),
    );
    await vi.advanceTimersByTimeAsync(2000);
    await vi.advanceTimersByTimeAsync(1200);

    expect(navigate).toHaveBeenCalledWith(['/ver-documento', documentNumber], {
      state: { documentFound: true },
    });
  });

  it('should prefill the document number decoded from the URL route segment', () => {
    routeParams.next(convertToParamMap({ number: 'RR CODE 123' }));
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector<HTMLInputElement>('#document-number')?.value).toBe('RR CODE 123');

    const router = TestBed.inject(Router);
    expect(
      router.serializeUrl(router.createUrlTree(['/verificar-documento', 'RR CODE 123'])),
    ).toContain('RR%20CODE%20123');
  });

  it('should show the QR hint only while the search value matches the route code', () => {
    routeParams.next(convertToParamMap({ number: 'RR-0123-2026-UNSCH' }));
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('[role="status"]')?.textContent).toContain(
      'Código recibido desde el QR',
    );

    const input = compiled.querySelector<HTMLInputElement>('#document-number')!;
    input.value = 'OTRO-CODIGO';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(compiled.querySelector('[role="status"]')).toBeNull();

    input.value = 'rr 0123 2026 unsch';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(compiled.querySelector('[role="status"]')?.textContent).toContain(
      'Código recibido desde el QR',
    );
  });

  it('should show a helpful message when the document number is not found', async () => {
    vi.useFakeTimers();
    const router = TestBed.inject(Router);
    const navigate = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    const compiled = fixture.nativeElement as HTMLElement;
    const input = compiled.querySelector<HTMLInputElement>('#document-number')!;
    input.value = 'RR-9999-2026-UNSCH';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    compiled.querySelector('form')!.dispatchEvent(
      new Event('submit', { bubbles: true, cancelable: true }),
    );
    await vi.advanceTimersByTimeAsync(2000);
    fixture.detectChanges();

    expect(navigate).not.toHaveBeenCalled();
    expect(compiled.querySelector('[role="alert"]')?.textContent).toContain(
      'No encontramos ese documento',
    );
  });
});
