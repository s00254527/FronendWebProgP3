import { Component, signal ,inject} from '@angular/core';
import { RouterOutlet,RouterLink } from '@angular/router';
import {MatButtonModule} from '@angular/material/button';
import {AuthCustom} from './core/auth/auth-custom';



@Component({
  selector: 'app-root',
  imports: [RouterOutlet,RouterLink,MatButtonModule],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  protected readonly title = signal('Project P3');
  protected auth = inject(AuthCustom);
}
