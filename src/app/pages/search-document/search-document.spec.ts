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

describe('SearchDocument', () => {
  let component: SearchDocument;
  let fixture: ComponentFixture<SearchDocument>;
  let routeParams: BehaviorSubject<ParamMap>;

  beforeEach(async () => {
    routeParams = new BehaviorSubject(convertToParamMap({}));
    await TestBed.configureTestingModule({
      imports: [SearchDocument],
      providers: [
        provideRouter([]),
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

  it('should navigate to the matching document regardless of code casing and separators', () => {
    const router = TestBed.inject(Router);
    const navigate = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    const compiled = fixture.nativeElement as HTMLElement;
    const input = compiled.querySelector<HTMLInputElement>('#document-number')!;
    input.value = 'rr 0123 2026 unsch';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    compiled.querySelector('form')!.dispatchEvent(
      new Event('submit', { bubbles: true, cancelable: true }),
    );

    expect(navigate).toHaveBeenCalledWith(['/ver-documento', 'RR-0123-2026-UNSCH'], {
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

  it('should show a helpful message when the document number is not found', () => {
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
    fixture.detectChanges();

    expect(navigate).not.toHaveBeenCalled();
    expect(compiled.querySelector('[role="alert"]')?.textContent).toContain(
      'No encontramos ese documento',
    );
  });
});
