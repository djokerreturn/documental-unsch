import { Component, DestroyRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { ButtonModule } from '@openng/optimus-ui/button';
import { DatePickerModule } from '@openng/optimus-ui/datepicker';
import { InputTextModule } from '@openng/optimus-ui/inputtext';
import { SelectModule } from '@openng/optimus-ui/select';
import { DOCUMENTS, DocumentFilters } from '../../document.model';
import { DocumentList } from '../document-list/document-list';

@Component({
  imports: [
    ButtonModule,
    DatePickerModule,
    DocumentList,
    InputTextModule,
    ReactiveFormsModule,
    SelectModule,
  ],
  selector: 'app-welcome',
  styleUrl: './welcome.css',
  templateUrl: './welcome.html',
})
export class Welcome {
  protected readonly filtersForm = new FormGroup({
    query: new FormControl('', { nonNullable: true }),
    type: new FormControl('', { nonNullable: true }),
    year: new FormControl('', { nonNullable: true }),
    fromDate: new FormControl<Date | null>(null),
    toDate: new FormControl<Date | null>(null),
  });

  protected criteria: DocumentFilters = this.filtersForm.getRawValue();

  protected readonly typeOptions = [
    { label: 'Todos los tipos', value: '' },
    ...Array.from(new Set(DOCUMENTS.map((document) => document.type))).map((type) => ({
      label: type,
      value: type,
    })),
  ];

  protected readonly yearOptions = [
    { label: 'Todos los años', value: '' },
    ...Array.from(new Set(DOCUMENTS.map((document) => document.issueDate.split('/')[2])))
      .sort((left, right) => Number(right) - Number(left))
      .map((year) => ({ label: year, value: year })),
  ];

  constructor(destroyRef: DestroyRef) {
    this.filtersForm.valueChanges
      .pipe(takeUntilDestroyed(destroyRef))
      .subscribe(() => this.applyFilters());
  }

  protected applyFilters(): void {
    this.criteria = this.filtersForm.getRawValue();
  }

  protected clearFilters(): void {
    this.filtersForm.reset({
      query: '',
      type: '',
      year: '',
      fromDate: null,
      toDate: null,
    });
    this.applyFilters();
  }
}
