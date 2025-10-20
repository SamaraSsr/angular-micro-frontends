import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-entry',
  imports: [],
  template: `<p>MFA entry works!</p>`,
  styleUrl: './entry.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EntryComponent {}
export default EntryComponent;
