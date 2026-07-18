import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { localDateStr } from './date-utils';

export type Tab = 'today' | 'week' | 'month';

@Injectable({
  providedIn: 'root'
})
export class UiService {
  private activeTabSubject = new BehaviorSubject<Tab>('today');
  public activeTab$: Observable<Tab> = this.activeTabSubject.asObservable();

  private selectedDateSubject = new BehaviorSubject<string>(this.todayStr());
  public selectedDate$: Observable<string> = this.selectedDateSubject.asObservable();

  private todayStr(): string {
    return localDateStr();
  }

  get activeTab(): Tab {
    return this.activeTabSubject.value;
  }

  get selectedDate(): string {
    return this.selectedDateSubject.value;
  }

  switchTab(tab: Tab): void {
    this.activeTabSubject.next(tab);
  }

  setSelectedDate(date: string): void {
    this.selectedDateSubject.next(date);
  }

  /** Navigate to Today tab with a specific date selected (used by Week/Month cell taps). */
  openDate(date: string): void {
    this.selectedDateSubject.next(date);
    this.activeTabSubject.next('today');
  }
}
