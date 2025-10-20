import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterModule } from '@angular/router';
import { SharedService, EventBusService, AppState } from 'shared';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterModule],
  template: `
    <div class="host-container" [attr.data-theme]="appState.theme">
      <header class="header">
        <div class="header-content">
          <h1>Micro Frontends Host</h1>
          <div class="header-controls">
            <div class="user-info" *ngIf="appState.user">
              👤 {{ appState.user.name }}
            </div>
            <button (click)="toggleTheme()" class="theme-toggle">
              {{ appState.theme === 'light' ? '🌙' : '☀️' }}
            </button>
            <div
              class="notifications-badge"
              *ngIf="appState.notifications.length > 0"
            >
              🔔 {{ appState.notifications.length }}
            </div>
          </div>
        </div>

        <nav class="main-nav">
          <a
            routerLink="/"
            routerLinkActive="active"
            [routerLinkActiveOptions]="{ exact: true }"
            (click)="navigateToRoute('home')"
          >
            🏠 Home
          </a>
          <a
            routerLink="/feature-a"
            routerLinkActive="active"
            (click)="navigateToRoute('feature-a')"
          >
            🔵 Feature A (Standalone)
          </a>
          <a
            routerLink="/feature-b"
            routerLinkActive="active"
            (click)="navigateToRoute('feature-b')"
          >
            🟢 Feature B (NgModule)
          </a>
        </nav>
      </header>

      <main class="main-content">
        <div
          class="notifications-container"
          *ngIf="appState.notifications.length > 0"
        >
          <div
            *ngFor="let notification of appState.notifications"
            class="notification"
            [class]="'notification-' + notification.type"
          >
            <span>{{ notification.message }}</span>
            <button
              (click)="removeNotification(notification.id)"
              class="close-btn"
            >
              ×
            </button>
          </div>
        </div>

        <router-outlet></router-outlet>
      </main>
    </div>
  `,
  styles: [
    `
      .host-container {
        min-height: 100vh;
        font-family: Arial, sans-serif;
        transition: all 0.3s ease;
      }

      .host-container[data-theme='dark'] {
        background-color: #1a202c;
        color: #e2e8f0;
      }

      .header {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        padding: 1rem;
        box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
      }

      .host-container[data-theme='dark'] .header {
        background: linear-gradient(135deg, #2d3748 0%, #4a5568 100%);
      }

      .header-content {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 1rem;
      }

      .header h1 {
        margin: 0;
        font-size: 1.5rem;
        font-weight: 600;
      }

      .header-controls {
        display: flex;
        align-items: center;
        gap: 1rem;
      }

      .user-info {
        font-size: 0.9rem;
        opacity: 0.9;
      }

      .theme-toggle {
        padding: 0.5rem;
        background: rgba(255, 255, 255, 0.2);
        border: 1px solid rgba(255, 255, 255, 0.3);
        color: white;
        border-radius: 4px;
        cursor: pointer;
        font-size: 1rem;
        transition: all 0.2s;
      }

      .theme-toggle:hover {
        background: rgba(255, 255, 255, 0.3);
      }

      .notifications-badge {
        padding: 0.25rem 0.5rem;
        background: #dc3545;
        border-radius: 12px;
        font-size: 0.8rem;
        font-weight: bold;
      }

      .main-nav {
        display: flex;
        gap: 0.5rem;
      }

      .main-nav a {
        padding: 0.75rem 1.5rem;
        text-decoration: none;
        color: rgba(255, 255, 255, 0.9);
        border-radius: 6px;
        transition: all 0.2s;
        background: rgba(255, 255, 255, 0.1);
        border: 1px solid rgba(255, 255, 255, 0.2);
      }

      .main-nav a:hover {
        background: rgba(255, 255, 255, 0.2);
        color: white;
      }

      .main-nav a.active {
        background: rgba(255, 255, 255, 0.3);
        color: white;
        border-color: rgba(255, 255, 255, 0.4);
      }

      .main-content {
        padding: 2rem;
        min-height: calc(100vh - 200px);
      }

      .notifications-container {
        position: fixed;
        top: 1rem;
        right: 1rem;
        z-index: 1000;
        max-width: 300px;
      }

      .notification {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 0.75rem;
        margin-bottom: 0.5rem;
        border-radius: 4px;
        border-left: 4px solid;
        background: white;
        box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        animation: slideIn 0.3s ease;
      }

      @keyframes slideIn {
        from {
          transform: translateX(100%);
          opacity: 0;
        }
        to {
          transform: translateX(0);
          opacity: 1;
        }
      }

      .notification-info {
        border-left-color: #17a2b8;
        background: #d1ecf1;
      }

      .notification-success {
        border-left-color: #28a745;
        background: #d4edda;
      }

      .notification-warning {
        border-left-color: #ffc107;
        background: #fff3cd;
      }

      .notification-error {
        border-left-color: #dc3545;
        background: #f8d7da;
      }

      .close-btn {
        background: transparent;
        border: none;
        font-size: 1.2rem;
        cursor: pointer;
        padding: 0.25rem;
        color: #666;
      }

      .close-btn:hover {
        color: #333;
      }
    `,
  ],
})
export class AppComponent implements OnInit, OnDestroy {
  title = 'Micro Frontends Host';
  appState: AppState = { theme: 'light', notifications: [] };
  private destroy$ = new Subject<void>();

  constructor(
    private sharedService: SharedService,
    private eventBus: EventBusService
  ) {
    console.log('AppComponent constructor called');
  }

  ngOnInit(): void {
    console.log('AppComponent ngOnInit called');

    // Subscribe to shared state changes
    this.sharedService.state$
      .pipe(takeUntil(this.destroy$))
      .subscribe((state) => {
        this.appState = state;
        console.log('Host: State updated', state);
      });

    // Listen for navigation events from micro frontends
    this.eventBus
      .on<{ route: string }>('navigate')
      .pipe(takeUntil(this.destroy$))
      .subscribe((event) => {
        console.log('Host: Navigation event received', event);
        this.sharedService.addNotification({
          type: 'info',
          message: `Navigation to ${event.payload.route} from ${event.source}`,
        });
      });

    // Listen for micro frontend lifecycle events
    this.eventBus
      .on('mf-loaded')
      .pipe(takeUntil(this.destroy$))
      .subscribe((event) => {
        console.log('Host: Micro frontend loaded', event);
        this.sharedService.addNotification({
          type: 'success',
          message: `${event.source} loaded successfully`,
        });
      });

    this.eventBus
      .on<{ message: string }>('mf-error')
      .pipe(takeUntil(this.destroy$))
      .subscribe((event) => {
        console.log('Host: Micro frontend error', event);
        this.sharedService.addNotification({
          type: 'error',
          message: `Error in ${event.source}: ${event.payload.message}`,
        });
      });

    // Initialize with a welcome notification
    this.sharedService.addNotification({
      type: 'info',
      message:
        'Micro Frontends Host initialized with shared library integration',
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  toggleTheme(): void {
    const newTheme = this.appState.theme === 'light' ? 'dark' : 'light';
    this.sharedService.setTheme(newTheme);

    // Broadcast theme change to all micro frontends
    this.eventBus.broadcast('theme-changed', { theme: newTheme }, 'host');
  }

  navigateToRoute(route: string): void {
    // Emit navigation event to inform micro frontends
    this.eventBus.emit('navigate', { route }, 'host');
  }

  removeNotification(id: string): void {
    this.sharedService.removeNotification(id);
  }
}
