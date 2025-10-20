import { Injectable } from '@angular/core';
import { Subject, Observable, filter, map } from 'rxjs';

export interface MicroFrontendEvent<T = any> {
  source: string;
  target?: string;
  type: string;
  payload: T;
  timestamp: number;
}

@Injectable({
  providedIn: 'root',
})
export class EventBusService {
  private eventSubject = new Subject<MicroFrontendEvent>();
  private events$ = this.eventSubject.asObservable();

  constructor() {
    console.log('EventBusService initialized');
  }

  /**
   * Emit an event to the event bus
   */
  emit<T>(event: string, payload: T, source: string, target?: string): void {
    const microFrontendEvent: MicroFrontendEvent<T> = {
      source,
      target,
      type: event,
      payload,
      timestamp: Date.now(),
    };

    console.log('EventBus: Emitting event', microFrontendEvent);
    this.eventSubject.next(microFrontendEvent);
  }

  /**
   * Listen for events of a specific type
   */
  on<T>(eventType: string): Observable<MicroFrontendEvent<T>> {
    return this.events$.pipe(
      filter((event) => event.type === eventType),
      map((event) => event as MicroFrontendEvent<T>)
    );
  }

  /**
   * Listen for events targeted to a specific micro frontend
   */
  onTarget<T>(
    eventType: string,
    target: string
  ): Observable<MicroFrontendEvent<T>> {
    return this.events$.pipe(
      filter(
        (event) =>
          event.type === eventType &&
          (event.target === target || event.target === undefined)
      ),
      map((event) => event as MicroFrontendEvent<T>)
    );
  }

  /**
   * Listen for events from a specific source
   */
  onSource<T>(
    eventType: string,
    source: string
  ): Observable<MicroFrontendEvent<T>> {
    return this.events$.pipe(
      filter((event) => event.type === eventType && event.source === source),
      map((event) => event as MicroFrontendEvent<T>)
    );
  }

  /**
   * Broadcast an event to all micro frontends
   */
  broadcast<T>(event: string, payload: T, source: string): void {
    this.emit(event, payload, source);
  }

  /**
   * Get all events as an observable (for debugging/monitoring)
   */
  getAllEvents(): Observable<MicroFrontendEvent> {
    return this.events$;
  }
}
