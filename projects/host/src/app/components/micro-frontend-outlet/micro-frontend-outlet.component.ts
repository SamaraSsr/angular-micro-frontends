import {
  Component,
  Input,
  OnInit,
  OnDestroy,
  AfterViewInit,
  ViewChild,
  ViewContainerRef,
  ComponentRef,
  Injector,
} from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-micro-frontend-outlet',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="micro-frontend-outlet">
      <!-- Loading State -->
      <div *ngIf="isLoading" class="loading-container">
        <div class="loading-spinner"></div>
        <div class="loading-text">
          <h4>Loading {{ microFrontendName }}...</h4>
        </div>
      </div>

      <!-- Error State -->
      <div *ngIf="hasError" class="error-container">
        <div class="error-content">
          <h4>Failed to Load {{ microFrontendName }}</h4>
          <p>{{ errorMessage }}</p>
          <button (click)="retryLoad()" class="retry-button">Retry</button>
        </div>
      </div>

      <!-- Dynamic Component Container -->
      <div
        #dynamicContainer
        class="dynamic-content"
        [style.display]="isLoading || hasError ? 'none' : 'block'"
      ></div>
    </div>
  `,
  styles: [
    `
      .micro-frontend-outlet {
        width: 100%;
        min-height: 300px;
        border-radius: 8px;
        background-color: #ffffff;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        position: relative;
      }

      .loading-container {
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 3rem;
        text-align: center;
      }

      .loading-spinner {
        width: 40px;
        height: 40px;
        border: 4px solid #f3f3f3;
        border-top: 4px solid #007bff;
        border-radius: 50%;
        animation: spin 1s linear infinite;
        margin-right: 2rem;
      }

      @keyframes spin {
        0% {
          transform: rotate(0deg);
        }
        100% {
          transform: rotate(360deg);
        }
      }

      .loading-text h4 {
        color: #007bff;
        margin: 0;
      }

      .error-container {
        padding: 3rem;
        text-align: center;
        background-color: #fff5f5;
      }

      .error-content h4 {
        color: #dc3545;
        margin: 0 0 1rem 0;
      }

      .retry-button {
        padding: 0.75rem 1.5rem;
        background-color: #007bff;
        color: white;
        border: none;
        border-radius: 4px;
        cursor: pointer;
        font-weight: 500;
      }

      .retry-button:hover {
        background-color: #0056b3;
      }

      .dynamic-content {
        min-height: 250px;
        width: 100%;
      }
    `,
  ],
})
export class MicroFrontendOutletComponent
  implements OnInit, AfterViewInit, OnDestroy
{
  @Input() microFrontendName!: string;

  @ViewChild('dynamicContainer', { read: ViewContainerRef })
  dynamicContainer!: ViewContainerRef;

  isLoading = false;
  hasError = false;
  errorMessage = '';
  private componentRef: ComponentRef<any> | null = null;

  constructor(private injector: Injector) {}

  ngOnInit(): void {
    console.log(
      'MicroFrontendOutletComponent initialized:',
      this.microFrontendName
    );
  }

  ngAfterViewInit(): void {
    if (this.microFrontendName) {
      setTimeout(() => {
        this.loadMicroFrontend();
      }, 0);
    }
  }

  ngOnDestroy(): void {
    this.cleanup();
  }

  async loadMicroFrontend(): Promise<void> {
    if (this.isLoading) return;

    this.startLoading();

    try {
      const config = this.getMicroFrontendConfig(this.microFrontendName);
      if (!config) {
        throw new Error(
          `Configuration not found for ${this.microFrontendName}`
        );
      }

      const module = await this.loadRemoteModule(config);
      await this.createComponent(module);
      this.onLoadSuccess();
    } catch (error) {
      this.onLoadError(error as Error);
    }
  }

  private startLoading(): void {
    this.isLoading = true;
    this.hasError = false;
    this.errorMessage = '';
    console.log('Loading micro frontend:', this.microFrontendName);
  }

  private async loadRemoteModule(config: any): Promise<any> {
    const { loadRemoteModule } = await import(
      '@angular-architects/module-federation'
    );

    const module = await loadRemoteModule({
      type: 'module',
      remoteEntry: config.remoteEntry,
      exposedModule: config.exposedModule,
    });

    console.log('Remote module loaded:', Object.keys(module));
    return module;
  }

  private async createComponent(module: any): Promise<void> {
    if (!this.dynamicContainer) {
      throw new Error('Dynamic container not available');
    }

    // Clear existing component
    this.dynamicContainer.clear();

    // Find the component to load
    const componentToLoad =
      module.EntryComponent ||
      module.AppComponent ||
      module.default ||
      module[Object.keys(module)[0]];

    if (!componentToLoad) {
      throw new Error('No component found in the loaded module');
    }

    // Create the component
    this.componentRef = this.dynamicContainer.createComponent(componentToLoad, {
      injector: this.injector,
    });

    console.log('Component created successfully');
  }

  private onLoadSuccess(): void {
    this.isLoading = false;
    this.hasError = false;
    console.log('Micro frontend loaded successfully:', this.microFrontendName);
  }

  private onLoadError(error: Error): void {
    this.isLoading = false;
    this.hasError = true;
    this.errorMessage = error.message;
    console.error('Failed to load micro frontend:', error);
  }

  retryLoad(): void {
    this.cleanup();
    this.loadMicroFrontend();
  }

  private cleanup(): void {
    if (this.componentRef) {
      this.componentRef.destroy();
      this.componentRef = null;
    }

    if (this.dynamicContainer) {
      this.dynamicContainer.clear();
    }
  }

  private getMicroFrontendConfig(name: string): any {
    const configs: { [key: string]: any } = {
      'mf-feature-a': {
        remoteEntry: 'http://localhost:4201/remoteEntry.js',
        exposedModule: './Component',
      },
      'mf-feature-b': {
        remoteEntry: 'http://localhost:4202/remoteEntry.js',
        exposedModule: './Module',
      },
    };

    return configs[name] || null;
  }
}
