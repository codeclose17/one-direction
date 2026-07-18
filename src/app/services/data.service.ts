import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { localDateStr } from './date-utils';

export const NOTE_MAX_LENGTH = 50;

export interface DayEntry {
  date: string;
  walkRun: boolean;
  exercise: boolean;
  moveNote: string;
  wakeUpTime: string | null;
  wakeNote: string;
  windDownTime: string | null;
  windNote: string;
}

export interface AppState {
  entries: { [date: string]: DayEntry };
}

export interface DayCell {
  date: string;
  label: string;
  hasData: boolean;
  walkRun: boolean;
  exercise: boolean;
  moveNote: string;
  wakeUpTime: string | null;
  wakeNote: string;
  windDownTime: string | null;
  windNote: string;
}

export interface WeekAggregate {
  start: Date;
  end: Date;
  summary: string;
  days: DayCell[];
  isCurrentWeek: boolean;
}

export interface MonthWeek {
  weekNum: number;
  days: (DayCell | null)[]; // null = padding cell outside the month
}

export interface MonthAggregate {
  year: number;
  month: number; // 0-11
  label: string;
  weeks: MonthWeek[];
  isCurrentMonth: boolean;
}

function emptyEntry(date: string): DayEntry {
  return {
    date,
    walkRun: false,
    exercise: false,
    moveNote: '',
    wakeUpTime: null,
    wakeNote: '',
    windDownTime: null,
    windNote: ''
  };
}

@Injectable({
  providedIn: 'root'
})
export class DataService {
  private stateSubject = new BehaviorSubject<AppState>({ entries: {} });
  public state$: Observable<AppState> = this.stateSubject.asObservable();

  constructor() {
    this.loadFromStorage();
  }

  getCurrentState(): AppState {
    return this.stateSubject.value;
  }

  private loadFromStorage(): void {
    const saved = localStorage.getItem('bingeCounter');
    if (!saved) return;
    try {
      const parsed = JSON.parse(saved);
      const state = this.isLegacyState(parsed) ? this.migrateLegacyState(parsed) : parsed;
      this.stateSubject.next(state);
    } catch (e) {
      console.error('Failed to load state:', e);
    }
  }

  private isLegacyState(parsed: any): boolean {
    if (!parsed || !parsed.entries) return false;
    const first = Object.values(parsed.entries)[0] as any;
    return !!first && !('walkRun' in first);
  }

  private migrateLegacyState(legacy: any): AppState {
    const entries: { [date: string]: DayEntry } = {};
    const oldEntries = legacy.entries || {};
    const oldDailyLogs = legacy.dailyLogs || {};
    const sourceKeys = new Set([...Object.keys(oldEntries), ...Object.keys(oldDailyLogs)]);

    for (const date of sourceKeys) {
      const oldEntry = oldEntries[date] || oldDailyLogs[date] || {};
      entries[date] = {
        date,
        walkRun: false,
        exercise: !!oldEntry.exerciseMinutes,
        moveNote: '',
        wakeUpTime: oldEntry.wakeUpTime ?? null,
        wakeNote: '',
        windDownTime: oldEntry.windDownTime ?? null,
        windNote: ''
      };
    }

    const migrated: AppState = { entries };
    this.saveToStorage(migrated);
    return migrated;
  }

  private saveToStorage(state: AppState): void {
    localStorage.setItem('bingeCounter', JSON.stringify(state));
  }

  private todayStr(): string {
    return localDateStr();
  }

  private getOrCreateEntry(state: AppState, date: string): DayEntry {
    if (!state.entries[date]) {
      state.entries[date] = emptyEntry(date);
    }
    return state.entries[date];
  }

  getEntry(date: string): DayEntry | null {
    return this.getCurrentState().entries[date] ?? null;
  }

  private truncateNote(note: string): string {
    return note.slice(0, NOTE_MAX_LENGTH);
  }

  setWalkRun(date: string, value: boolean): void {
    const state = this.getCurrentState();
    const entry = this.getOrCreateEntry(state, date);
    entry.walkRun = value;
    this.stateSubject.next({ ...state });
    this.saveToStorage(state);
  }

  setExercise(date: string, value: boolean): void {
    const state = this.getCurrentState();
    const entry = this.getOrCreateEntry(state, date);
    entry.exercise = value;
    this.stateSubject.next({ ...state });
    this.saveToStorage(state);
  }

  setMoveNote(date: string, note: string): void {
    const state = this.getCurrentState();
    const entry = this.getOrCreateEntry(state, date);
    entry.moveNote = this.truncateNote(note);
    this.stateSubject.next({ ...state });
    this.saveToStorage(state);
  }

  setWakeUpTime(date: string, time: string): void {
    const state = this.getCurrentState();
    const entry = this.getOrCreateEntry(state, date);
    entry.wakeUpTime = time;
    this.stateSubject.next({ ...state });
    this.saveToStorage(state);
  }

  setWakeNote(date: string, note: string): void {
    const state = this.getCurrentState();
    const entry = this.getOrCreateEntry(state, date);
    entry.wakeNote = this.truncateNote(note);
    this.stateSubject.next({ ...state });
    this.saveToStorage(state);
  }

  setWindDownTime(date: string, time: string): void {
    const state = this.getCurrentState();
    const entry = this.getOrCreateEntry(state, date);
    entry.windDownTime = time;
    this.stateSubject.next({ ...state });
    this.saveToStorage(state);
  }

  setWindNote(date: string, note: string): void {
    const state = this.getCurrentState();
    const entry = this.getOrCreateEntry(state, date);
    entry.windNote = this.truncateNote(note);
    this.stateSubject.next({ ...state });
    this.saveToStorage(state);
  }

  private buildDayCell(date: string, label: string): DayCell {
    const entry = this.getEntry(date);
    return {
      date,
      label,
      hasData: !!entry,
      walkRun: entry?.walkRun ?? false,
      exercise: entry?.exercise ?? false,
      moveNote: entry?.moveNote ?? '',
      wakeUpTime: entry?.wakeUpTime ?? null,
      wakeNote: entry?.wakeNote ?? '',
      windDownTime: entry?.windDownTime ?? null,
      windNote: entry?.windNote ?? ''
    };
  }

  // ---- Week aggregation (Sat–Fri) ----

  getWeekRange(offset: number = 0): { start: Date; end: Date } {
    const now = new Date();
    const dayOfWeek = now.getDay();
    const start = new Date(now);
    start.setDate(now.getDate() - (dayOfWeek === 6 ? 7 : (dayOfWeek + 1) % 7));
    start.setHours(0, 0, 0, 0);
    start.setDate(start.getDate() + offset * 7);
    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    return { start, end };
  }

  getWeekSummary(offset: number = 0): string {
    const { start, end } = this.getWeekRange(offset);
    return `${start.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${end.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
  }

  getWeekAggregate(offset: number = 0): WeekAggregate {
    const { start, end } = this.getWeekRange(offset);
    const dayNames = ['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
    const days: DayCell[] = [];

    for (let i = 0; i < 7; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      const dateStr = localDateStr(d);
      days.push(this.buildDayCell(dateStr, dayNames[i]));
    }

    return {
      start,
      end,
      summary: this.getWeekSummary(offset),
      days,
      isCurrentWeek: offset === 0
    };
  }

  // ---- Month aggregation (real calendar month, Sun-start weeks) ----

  getMonthAggregate(monthOffset: number = 0): MonthAggregate {
    const now = new Date();
    const base = new Date(now.getFullYear(), now.getMonth() + monthOffset, 1);
    const year = base.getFullYear();
    const month = base.getMonth();
    const label = base.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

    const firstOfMonth = new Date(year, month, 1);
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    const cells: (DayCell | null)[] = [];
    const leadingBlanks = firstOfMonth.getDay();
    for (let i = 0; i < leadingBlanks; i++) cells.push(null);

    for (let d = 1; d <= daysInMonth; d++) {
      const date = new Date(year, month, d);
      const dateStr = localDateStr(date);
      cells.push(this.buildDayCell(dateStr, dayNames[date.getDay()]));
    }

    while (cells.length % 7 !== 0) cells.push(null);

    const weeks: MonthWeek[] = [];
    for (let w = 0; w < cells.length / 7; w++) {
      weeks.push({ weekNum: w + 1, days: cells.slice(w * 7, w * 7 + 7) });
    }

    return {
      year,
      month,
      label,
      weeks,
      isCurrentMonth: monthOffset === 0
    };
  }
}
