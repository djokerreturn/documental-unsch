import { Component, inject } from '@angular/core';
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
  protected loading = false;

  protected readonly searchForm = new FormGroup({
    number: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
  });
  protected readonly examples = DOCUMENTS.slice(0, 3).map((document) => document.number);
  protected feedback: { type: 'error'; message: string } | null = null;

  constructor() {
    this.route.paramMap.pipe(takeUntilDestroyed()).subscribe((params) => {
      this.searchForm.controls.number.setValue(params.get('number') ?? '');
      this.feedback = null;
    });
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

    const delay = Math.floor(Math.random() * 501) + 500;

    setTimeout(() => {
      const normalizedNumber = this.normalizeNumber(enteredNumber);

      const document = DOCUMENTS.find(
        (item) => this.normalizeNumber(item.number) === normalizedNumber,
      );

      this.loading = false;

      if (!document) {
        this.feedback = {
          type: 'error',
          message: 'No encontramos ese documento. Verifica el código e inténtalo nuevamente.',
        };
        return;
      }

      this.messageService.add({
        severity: 'success',
        summary: 'Documento encontrado',
        detail: `La resolución ${document.number} fue encontrada. Preparando visualización...`,
        life: 2500,
      });

      setTimeout(() => {
        void this.router.navigate(['/ver-documento', document.number], {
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
