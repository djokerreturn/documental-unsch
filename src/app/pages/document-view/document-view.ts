import { Component, inject } from '@angular/core';
import { Location } from '@angular/common';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DOCUMENTS } from '../../document.model';

@Component({
  imports: [RouterLink],
  selector: 'app-document-view',
  styleUrl: './document-view.css',
  templateUrl: './document-view.html',
})
export class DocumentView {
  private readonly route = inject(ActivatedRoute);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly location = inject(Location);

  protected readonly document = DOCUMENTS.find(
    (item) => item.number === this.route.snapshot.paramMap.get('number'),
  );
  protected readonly foundFromSearch = this.wasFoundBySearch();
  protected readonly pdfUrl: SafeResourceUrl | null = this.document?.pdfUrl
    ? this.sanitizer.bypassSecurityTrustResourceUrl(this.document.pdfUrl)
    : null;

  private wasFoundBySearch(): boolean {
    const state = this.location.getState();
    return (
      state !== null &&
      typeof state === 'object' &&
      'documentFound' in state &&
      state.documentFound === true
    );
  }
}
