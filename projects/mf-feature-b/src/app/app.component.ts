import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'mfb-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet],
  template: `
    <div class="container">
      <h1>Micro Frontend Feature B</h1>
      <p>This is a standalone micro frontend application.</p>
      <router-outlet></router-outlet>
    </div>
  `,
  styles: [
    `
      .container {
        padding: 20px;
        border: 2px solid #28a745;
        border-radius: 8px;
        margin: 10px;
      }
      h1 {
        color: #28a745;
      }
    `,
  ],
})
export class AppComponent {
  title = 'mf-feature-b';
}
