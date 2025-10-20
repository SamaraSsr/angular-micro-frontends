import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedService, AppState, Notification } from './shared.service';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'lib-shared',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="shared-component">
      <div class="header">
        <h3>Shared Component</h3>
        <div class="controls">
          <button (click)="toggleTheme()" class="theme-toggle">
            {{ state.theme === 'light' ? '🌙' : '☀️' }} 
            {{ state.theme === 'light' ? 'Dark' : 'Light' }} Mode
          </button>
          <button (click)="addTestNotification()" class="add-notification">
            ➕ Add Notification
          </button>
        </div>
      </div>
      
      <div class="user-info" *ngIf="state.user">
        <h4>Current User</h4>
        <p><strong>Name:</strong> {{ state.user.name }}</p>
        <p><strong>Email:</strong> {{ state.user.email }}</p>
      </div>
      
      <div class="notifications" *ngIf="state.notifications.length > 0">
        <h4>Notifications ({{ state.notifications.length }})</h4>
        <div class="notification-list">
          <div 
            *ngFor="let notification of state.notifications" 
            class="notification"
            [class]="'notification-' + notification.type"
          >
            <span class="notification-message">{{ notification.message }}</span>
            <button (click)="removeNotification(notification.id)" class="remove-btn">×</button>
          </div>
        </div>
        <button (click)="clearAllNotifications()" class="clear-all">Clear All</button>
      </div>
      
      <div class="demo-actions">
        <h4>Demo Actions</h4>
        <button (click)="simulateLogin()" class="demo-btn">Simulate Login</button>
        <button (click)="simulateLogout()" class="demo-btn">Simulate Logout</button>
      </div>
    </div>
  `,
  styles: [`
    .shared-component {
      padding: 1rem;
      border: 1px solid #ddd;
      border-radius: 8px;
      margin: 1rem 0;
      background: var(--bg-color, #fff);
      color: var(--text-color, #333);
    }
    
    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1rem;
      padding-bottom: 0.5rem;
      border-bottom: 1px solid #eee;
    }
    
    .controls {
      display: flex;
      gap: 0.5rem;
    }
    
    button {
      padding: 0.5rem 1rem;
      border: 1px solid #ddd;
      border-radius: 4px;
      background: #f8f9fa;
      cursor: pointer;
      transition: all 0.2s;
    }
    
    button:hover {
      background: #e9ecef;
    }
    
    .theme-toggle {
      background: #007bff;
      color: white;
      border-color: #007bff;
    }
    
    .theme-toggle:hover {
      background: #0056b3;
    }
    
    .user-info {
      margin: 1rem 0;
      padding: 1rem;
      background: #f8f9fa;
      border-radius: 4px;
    }
    
    .notifications {
      margin: 1rem 0;
    }
    
    .notification-list {
      margin: 0.5rem 0;
    }
    
    .notification {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0.5rem;
      margin: 0.25rem 0;
      border-radius: 4px;
      border-left: 4px solid;
    }
    
    .notification-info {
      background: #d1ecf1;
      border-left-color: #17a2b8;
    }
    
    .notification-success {
      background: #d4edda;
      border-left-color: #28a745;
    }
    
    .notification-warning {
      background: #fff3cd;
      border-left-color: #ffc107;
    }
    
    .notification-error {
      background: #f8d7da;
      border-left-color: #dc3545;
    }
    
    .remove-btn {
      background: transparent;
      border: none;
      font-size: 1.2rem;
      cursor: pointer;
      padding: 0.25rem;
    }
    
    .demo-actions {
      margin-top: 1rem;
      padding-top: 1rem;
      border-top: 1px solid #eee;
    }
    
    .demo-btn {
      margin-right: 0.5rem;
      background: #28a745;
      color: white;
      border-color: #28a745;
    }
    
    .demo-btn:hover {
      background: #218838;
    }
    
    .clear-all {
      background: #dc3545;
      color: white;
      border-color: #dc3545;
    }
    
    .clear-all:hover {
      background: #c82333;
    }
    
    /* Dark theme styles */
    :host-context([data-theme="dark"]) .shared-component {
      --bg-color: #2d3748;
      --text-color: #e2e8f0;
      background: var(--bg-color);
      color: var(--text-color);
      border-color: #4a5568;
    }
    
    :host-context([data-theme="dark"]) .user-info {
      background: #4a5568;
    }
    
    :host-context([data-theme="dark"]) button {
      background: #4a5568;
      color: #e2e8f0;
      border-color: #718096;
    }
    
    :host-context([data-theme="dark"]) button:hover {
      background: #718096;
    }
  `]
})
export class SharedComponent implements OnInit, OnDestroy {
  state: AppState = { theme: 'light', notifications: [] };
  private destroy$ = new Subject<void>();

  constructor(private sharedService: SharedService) {}

  ngOnInit(): void {
    this.sharedService.state$
      .pipe(takeUntil(this.destroy$))
      .subscribe(state => {
        this.state = state;
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  toggleTheme(): void {
    const newTheme = this.state.theme === 'light' ? 'dark' : 'light';
    this.sharedService.setTheme(newTheme);
  }

  addTestNotification(): void {
    const types: Array<'info' | 'success' | 'warning' | 'error'> = ['info', 'success', 'warning', 'error'];
    const messages = [
      'This is a test notification',
      'Operation completed successfully',
      'Please check your input',
      'An error occurred'
    ];
    
    const randomType = types[Math.floor(Math.random() * types.length)];
    const randomMessage = messages[Math.floor(Math.random() * messages.length)];
    
    this.sharedService.addNotification({
      type: randomType,
      message: randomMessage
    });
  }

  removeNotification(id: string): void {
    this.sharedService.removeNotification(id);
  }

  clearAllNotifications(): void {
    this.sharedService.clearNotifications();
  }

  simulateLogin(): void {
    this.sharedService.setUser({
      id: '1',
      name: 'John Doe',
      email: 'john.doe@example.com'
    });
    this.sharedService.addNotification({
      type: 'success',
      message: 'Successfully logged in!'
    });
  }

  simulateLogout(): void {
    this.sharedService.setUser(undefined);
    this.sharedService.addNotification({
      type: 'info',
      message: 'Successfully logged out!'
    });
  }
}
