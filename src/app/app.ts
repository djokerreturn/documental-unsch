import { Component } from '@angular/core';
import { ToastModule } from '@openng/optimus-ui/toast';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, ToastModule],
  templateUrl: './app.html',
})
export class App {}
