import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface AppState {
  user?: {
    id: string;
    name: string;
    email: string;
  };
  theme: 'light' | 'dark';
  notifications: Notification[];
}

export interface Notification {
  id: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  timestamp: Date;
}

@Injectable({
  providedIn: 'root'
})
export class SharedService {
  private stateSubject = new BehaviorSubject<AppState>({
    theme: 'light',
    notifications: []
  });

  public state$ = this.stateSubject.asObservable();

  constructor() {
    console.log('SharedService initialized');
  }

  getState(): AppState {
    return this.stateSubject.value;
  }

  updateState(partialState: Partial<AppState>): void {
    const currentState = this.stateSubject.value;
    const newState = { ...currentState, ...partialState };
    this.stateSubject.next(newState);
  }

  setUser(user: AppState['user']): void {
    this.updateState({ user });
  }

  setTheme(theme: AppState['theme']): void {
    this.updateState({ theme });
    document.body.setAttribute('data-theme', theme);
  }

  addNotification(notification: Omit<Notification, 'id' | 'timestamp'>): void {
    const newNotification: Notification = {
      ...notification,
      id: Date.now().toString(),
      timestamp: new Date()
    };
    
    const currentNotifications = this.getState().notifications;
    this.updateState({ 
      notifications: [...currentNotifications, newNotification] 
    });

    // Auto-remove notification after 5 seconds
    setTimeout(() => {
      this.removeNotification(newNotification.id);
    }, 5000);
  }

  removeNotification(id: string): void {
    const currentNotifications = this.getState().notifications;
    const filteredNotifications = currentNotifications.filter(n => n.id !== id);
    this.updateState({ notifications: filteredNotifications });
  }

  clearNotifications(): void {
    this.updateState({ notifications: [] });
  }
}
