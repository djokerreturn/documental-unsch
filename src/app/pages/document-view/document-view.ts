import { isPlatformBrowser, Location } from '@angular/common';
import { ChangeDetectorRef, Component, inject, OnInit, PLATFORM_ID } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DOCUMENTS } from '../../document.model';
import { checkPdfAvailability, PdfAvailability } from '../../pdf-availability';

@Component({
  imports: [RouterLink],
  selector: 'app-document-view',
  styleUrl: './document-view.css',
  templateUrl: './document-view.html',
})
export class DocumentView implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly location = inject(Location);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly changeDetector = inject(ChangeDetectorRef);

  protected readonly document = DOCUMENTS.find(
    (item) => item.number === this.route.snapshot.paramMap.get('number'),
  );
  protected readonly foundFromSearch = this.wasFoundBySearch();
  protected readonly pdfUrl: SafeResourceUrl | null = this.document?.pdfUrl
    ? this.sanitizer.bypassSecurityTrustResourceUrl(this.document.pdfUrl)
    : null;
  protected pdfAvailability: PdfAvailability = this.document?.pdfUrl ? 'checking' : 'missing';

  ngOnInit(): void {
    if (!isPlatformBrowser(this.platformId) || !this.document?.pdfUrl) {
      return;
    }

    void this.loadPdfAvailability(this.document.pdfUrl);
  }

  private wasFoundBySearch(): boolean {
    const state = this.location.getState();
    return (
      state !== null &&
      typeof state === 'object' &&
      'documentFound' in state &&
      state.documentFound === true
    );
  }

  private async loadPdfAvailability(url: string): Promise<void> {
    this.pdfAvailability = await checkPdfAvailability(url);
    this.changeDetector.markForCheck();
  }
}
