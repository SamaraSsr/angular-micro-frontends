import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedComponent, EventBusService } from 'shared';
import { MicroFrontendOutletComponent } from '../components/micro-frontend-outlet/micro-frontend-outlet.component';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, SharedComponent, MicroFrontendOutletComponent],
  template: `
    <div class="home-container">
      <h2>Welcome to the Micro Frontends Architecture Demo</h2>
      <p>This is the host application that orchestrates multiple micro frontends with shared library integration.</p>
      
      <div class="shared-demo">
        <h3>Shared Library Integration</h3>
        <p>The component below demonstrates shared state management and event communication:</p>
        <lib-shared></lib-shared>
      </div>
      
      <div class="micro-frontends-demo">
        <h3>🚀 Micro Frontend Outlets</h3>
        <p>The components below demonstrate micro frontend loading:</p>
        
        <div class="outlets-grid">
          <div class="outlet-section">
            <h4>🔵 Feature A (Standalone Component)</h4>
            <app-micro-frontend-outlet microFrontendName="mf-feature-a">
            </app-micro-frontend-outlet>
          </div>
          
          <div class="outlet-section">
            <h4>🟢 Feature B (NgModule)</h4>
            <app-micro-frontend-outlet microFrontendName="mf-feature-b">
            </app-micro-frontend-outlet>
          </div>
        </div>
        
        <div class="test-controls">
          <button (click)="testEventBus('feature-a')" class="test-btn">Test Event Bus → Feature A</button>
          <button (click)="testEventBus('feature-b')" class="test-btn">Test Event Bus → Feature B</button>
        </div>
      </div>
      
      <div class="info">
        <h3>Architecture Overview</h3>
        <ul>
          <li>Host application serves as the shell with shared library integration</li>
          <li>Micro frontends are loaded dynamically via Module Federation</li>
          <li>Event bus enables communication between micro frontends</li>
          <li>Shared state management across all applications</li>
          <li>Theme synchronization and notification system</li>
        </ul>
      </div>
      
      <div class="event-log" *ngIf="eventLog.length > 0">
        <h3>Event Bus Activity</h3>
        <div class="log-entries">
          <div *ngFor="let log of eventLog" class="log-entry">
            <span class="timestamp">{{ log.timestamp | date:'HH:mm:ss' }}</span>
            <span class="event-type">{{ log.type }}</span>
            <span class="event-source">from {{ log.source }}</span>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .home-container {
      max-width: 1000px;
      margin: 0 auto;
    }
    
    .shared-demo {
      margin: 2rem 0;
      padding: 1.5rem;
      border: 2px solid #007bff;
      border-radius: 8px;
      background-color: #f8f9ff;
    }
    
    .shared-demo h3 {
      margin-top: 0;
      color: #007bff;
    }
    
    .micro-frontends-demo {
      margin: 2rem 0;
      padding: 2rem;
      border: 2px solid #007bff;
      border-radius: 8px;
      background-color: #f8f9ff;
    }
    
    .micro-frontends-demo h3 {
      margin-top: 0;
      color: #007bff;
    }
    
    .outlets-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 2rem;
      margin: 2rem 0;
    }
    
    .outlet-section h4 {
      color: #495057;
      margin-bottom: 1rem;
      padding: 0.5rem 1rem;
      background-color: #f8f9fa;
      border-radius: 4px;
      border-left: 4px solid #007bff;
    }
    
    .test-controls {
      display: flex;
      gap: 1rem;
      justify-content: center;
      margin-top: 2rem;
      padding-top: 1rem;
      border-top: 1px solid #dee2e6;
    }
    
    .test-btn {
      padding: 0.75rem 1.5rem;
      background: #007bff;
      color: white;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      font-weight: 500;
      transition: background 0.2s;
    }
    
    .test-btn:hover {
      background: #0056b3;
    }
    
    .info {
      margin-top: 2rem;
      padding: 1.5rem;
      background-color: #e9ecef;
      border-radius: 8px;
    }
    
    .info h3 {
      margin-top: 0;
    }
    
    .info ul {
      margin-bottom: 0;
    }
    
    .event-log {
      margin-top: 2rem;
      padding: 1.5rem;
      background-color: #f8f9fa;
      border-radius: 8px;
      border-left: 4px solid #17a2b8;
    }
    
    .event-log h3 {
      margin-top: 0;
      color: #17a2b8;
    }
    
    .log-entries {
      max-height: 200px;
      overflow-y: auto;
    }
    
    .log-entry {
      display: flex;
      gap: 1rem;
      padding: 0.5rem;
      border-bottom: 1px solid #dee2e6;
      font-family: monospace;
      font-size: 0.9rem;
    }
    
    .timestamp {
      color: #6c757d;
      min-width: 80px;
    }
    
    .event-type {
      font-weight: bold;
      color: #495057;
      min-width: 120px;
    }
    
    .event-source {
      color: #007bff;
    }
    
    /* Dark theme support */
    :host-context([data-theme="dark"]) .shared-demo {
      background-color: #2d3748;
      border-color: #4299e1;
    }
    
    :host-context([data-theme="dark"]) .micro-frontends-demo {
      background-color: #2d3748;
      border-color: #4299e1;
      color: #e2e8f0;
    }
    
    :host-context([data-theme="dark"]) .outlet-section h4 {
      background-color: #4a5568;
      color: #e2e8f0;
    }
    
    :host-context([data-theme="dark"]) .info {
      background-color: #2d3748;
      color: #e2e8f0;
    }
    
    :host-context([data-theme="dark"]) .event-log {
      background-color: #2d3748;
      color: #e2e8f0;
    }
    
    @media (max-width: 768px) {
      .outlets-grid {
        grid-template-columns: 1fr;
      }
      
      .test-controls {
        flex-direction: column;
        align-items: center;
      }
    }
  `]
})
export class HomeComponent implements OnInit, OnDestroy {
  eventLog: Array<{timestamp: Date, type: string, source: string}> = [];
  private destroy$ = new Subject<void>();

  constructor(private eventBus: EventBusService) {}

  ngOnInit(): void {
    // Listen to all events for logging
    this.eventBus.getAllEvents()
      .pipe(takeUntil(this.destroy$))
      .subscribe(event => {
        this.eventLog.unshift({
          timestamp: new Date(event.timestamp),
          type: event.type,
          source: event.source
        });
        
        // Keep only last 10 events
        if (this.eventLog.length > 10) {
          this.eventLog = this.eventLog.slice(0, 10);
        }
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  testEventBus(target: string): void {
    this.eventBus.emit('test-communication', {
      message: `Test message for ${target}`,
      timestamp: new Date()
    }, 'home-component', target);
  }
}
