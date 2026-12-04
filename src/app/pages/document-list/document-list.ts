import { Component, inject, input } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { DialogModule } from '@openng/optimus-ui/dialog';
import { DocumentFilters, DocumentRecord, DOCUMENTS } from '../../document.model';

@Component({
  selector: 'app-document-list',
  imports: [DialogModule],
  templateUrl: './document-list.html',
})
export class DocumentList {
  private readonly sanitizer = inject(DomSanitizer);

  readonly criteria = input<DocumentFilters>({
    query: '',
    type: '',
    year: '',
    fromDate: null,
    toDate: null,
  });
  protected currentPage = 1;
  protected pageSize = 10;
  protected readonly pageSizes = [10, 20, 50];
  protected pdfDialogVisible = false;
  protected selectedDocument: DocumentRecord | null = null;
  protected selectedPdfUrl: SafeResourceUrl | null = null;
  private readonly documents = DOCUMENTS;
  private previousCriteria = '';

  protected get filteredDocuments(): DocumentRecord[] {
    const filters = this.criteria();
    const tokens = this.normalize(filters.query).split(/\s+/).filter(Boolean);
    const fromDate = filters.fromDate ? this.dateKey(filters.fromDate) : '';
    const toDate = filters.toDate ? this.dateKey(filters.toDate) : '';

    return this.documents.filter((document) => {
      const issueDate = this.issueDateKey(document.issueDate);
      const searchableText = this.normalize(
        [
          document.number,
          document.issueDate,
          document.type,
          document.department,
          document.description,
        ].join(' '),
      );

      return (
        (!filters.type || document.type === filters.type) &&
        (!filters.year || document.issueDate.split('/')[2] === filters.year) &&
        (!fromDate || issueDate >= fromDate) &&
        (!toDate || issueDate <= toDate) &&
        tokens.every((token) => searchableText.includes(token))
      );
    });
  }

  protected get pagedDocuments(): DocumentRecord[] {
    this.resetPageWhenCriteriaChanges();
    const start = (this.currentPage - 1) * this.pageSize;
    return this.filteredDocuments.slice(start, start + this.pageSize);
  }

  protected get totalPages(): number {
    return Math.max(1, Math.ceil(this.filteredDocuments.length / this.pageSize));
  }

  protected get pageNumbers(): number[] {
    const visiblePageCount = 5;
    const lastStart = Math.max(1, this.totalPages - visiblePageCount + 1);
    const start =
      this.currentPage < visiblePageCount
        ? 1
        : Math.min(this.currentPage, lastStart);
    const count = Math.min(visiblePageCount, this.totalPages - start + 1);

    return Array.from({ length: count }, (_, index) => start + index);
  }

  protected get firstVisibleDocument(): number {
    return this.filteredDocuments.length === 0 ? 0 : (this.currentPage - 1) * this.pageSize + 1;
  }

  protected get lastVisibleDocument(): number {
    return Math.min(this.currentPage * this.pageSize, this.filteredDocuments.length);
  }

  protected goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
    }
  }

  protected updatePageSize(size: number): void {
    this.pageSize = size;
    this.currentPage = 1;
  }

  protected onPageSizeChange(event: Event): void {
    const target = event.target;
    if (target instanceof HTMLSelectElement) {
      this.updatePageSize(Number(target.value));
    }
  }

  protected openPdf(document: DocumentRecord): void {
    if (!document.pdfUrl) {
      return;
    }

    this.selectedDocument = document;
    this.selectedPdfUrl = this.sanitizer.bypassSecurityTrustResourceUrl(document.pdfUrl);
    this.pdfDialogVisible = true;
  }

  protected closePdfDialog(): void {
    this.pdfDialogVisible = false;
    this.selectedDocument = null;
    this.selectedPdfUrl = null;
  }

  private normalize(value: string): string {
    return value
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLocaleLowerCase()
      .trim();
  }

  private issueDateKey(issueDate: string): string {
    const [day, month, year] = issueDate.split('/');
    return `${year}-${month}-${day}`;
  }

  private dateKey(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  private resetPageWhenCriteriaChanges(): void {
    const serialized = JSON.stringify(this.criteria());
    if (serialized !== this.previousCriteria) {
      this.previousCriteria = serialized;
      this.currentPage = 1;
    }
  }
}
