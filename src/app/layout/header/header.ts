import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { ButtonModule } from '@openng/optimus-ui/button';

@Component({
  imports: [ButtonModule],
  selector: 'app-header',
  styleUrl: './header.css',
  templateUrl: './header.html',
})
export class Header {
  
  private readonly router = inject(Router);

  navigateVeryfyDocument(): void {
    this.router.navigate(['/verificar-documento']);
  }
}
