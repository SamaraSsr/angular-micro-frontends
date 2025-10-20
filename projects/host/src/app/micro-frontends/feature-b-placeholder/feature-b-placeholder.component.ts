import { Component } from '@angular/core';

@Component({
  selector: 'app-feature-b-placeholder',
  standalone: true,
  template: `
    <div class="placeholder">
      <h2>Feature B Placeholder</h2>
      <p>This will be replaced with the actual micro frontend in later tasks.</p>
      <p>Module Federation configuration will be added to load the remote micro frontend.</p>
    </div>
  `,
  styles: [`
    .placeholder {
      padding: 2rem;
      border: 2px dashed #28a745;
      border-radius: 8px;
      text-align: center;
      background-color: #f8f9fa;
    }
  `]
})
export class FeatureBPlaceholderComponent {}
