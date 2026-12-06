import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ButtonModule } from '@openng/optimus-ui/button';
import { InputTextModule } from '@openng/optimus-ui/inputtext';
import { DOCUMENTS } from '../../document.model';
import { MessageService } from '@openng/optimus-ui/api';

@Component({
  imports: [ButtonModule, InputTextModule, ReactiveFormsModule, RouterLink],
  selector: 'app-search-document',
  styleUrl: './search-document.css',
  templateUrl: './search-document.html'
})
export class SearchDocument {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private messageService = inject(MessageService);
  private readonly changeDetectorRef = inject(ChangeDetectorRef);
  protected loading = false;

  protected readonly searchForm = new FormGroup({
    number: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
  });
  numeroAleatorio: number = this.obtenerAleatorio(0, 390);
  protected readonly examples = DOCUMENTS.slice(this.numeroAleatorio, this.numeroAleatorio + 3).map((document) => document.number);
  protected feedback: { type: 'error'; message: string } | null = null;
  protected routeDocumentNumber: string | null = null;

  constructor() {
    this.route.paramMap.pipe(takeUntilDestroyed()).subscribe((params) => {
      const routeNumber = params.get('number')?.trim() || null;
      this.routeDocumentNumber = routeNumber;
      this.searchForm.controls.number.setValue(routeNumber ?? '');
      this.feedback = null;
    });
  }

  private obtenerAleatorio(min: number, max: number): number {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  generarNumero(): void {
    this.numeroAleatorio = this.obtenerAleatorio(0, 200);
  }

  protected get isRouteDocumentNumberInSearch(): boolean {
    if (!this.routeDocumentNumber) return false;

    const enteredNumber = this.searchForm.controls.number.value.trim();
    if (!enteredNumber) return false;

    return this.normalizeNumber(enteredNumber) === this.normalizeNumber(this.routeDocumentNumber);
  }

  protected searchDocument(): void {
    const enteredNumber = this.searchForm.controls.number.value.trim();

    if (!enteredNumber) {
      this.feedback = {
        type: 'error',
        message: 'Ingresa el número del documento para buscarlo.',
      };
      return;
    }

    if (this.loading) return;

    this.loading = true;
    this.feedback = null;
    this.changeDetectorRef.markForCheck(); // Refresca el spinner de inmediato

    // Simulamos la latencia del backend (500ms a 1000ms)
    const delay = Math.floor(Math.random() * 501) + 500;

    setTimeout(() => {
      const normalizedNumber = this.normalizeNumber(enteredNumber);

      const foundDocument = DOCUMENTS.find(
        (item) => this.normalizeNumber(item.number) === normalizedNumber,
      );

      this.loading = false;

      if (!foundDocument) {
        this.feedback = {
          type: 'error',
          message: 'No encontramos ese documento. Verifica el código e inténtalo nuevamente.',
        };
        this.changeDetectorRef.markForCheck(); // 🔑 Clave: avisa a Angular del cambio
        return;
      }

      this.messageService.add({
        severity: 'success',
        summary: 'Documento encontrado',
        detail: `El documento ${foundDocument.number} fue encontrado. Preparando visualización...`,
        life: 2500,
      });
      this.changeDetectorRef.markForCheck();

      // Pequeña espera extra antes de navegar para que se lea el mensaje
      setTimeout(() => {
        void this.router.navigate(['/ver-documento', foundDocument.number], {
          state: { documentFound: true },
        });
      }, 1200);
    }, delay);
  }

  protected clearFeedback(): void {
    this.feedback = null;
  }

  private normalizeNumber(number: string): string {
    return number.trim().toLocaleUpperCase().replace(/[\s-]+/g, '');
  }
}
