import { Component, OnDestroy, OnInit } from '@angular/core';
import { combineLatest, Subscription } from 'rxjs';
import { DataService, NOTE_MAX_LENGTH } from '../../services/data.service';
import { UiService } from '../../services/ui.service';
import { localDateStr } from '../../services/date-utils';

@Component({
  selector: 'app-today',
  standalone: true,
  imports: [],
  templateUrl: './today.component.html',
  styleUrl: './today.component.css'
})
export class TodayComponent implements OnInit, OnDestroy {
  selectedDate: string = '';
  todayStr: string = '';

  walkRun = false;
  exercise = false;
  moveNote = '';
  wakeUpTime = '';
  wakeNote = '';
  windDownTime = '';
  windNote = '';

  readonly noteMax = NOTE_MAX_LENGTH;

  private sub?: Subscription;

  constructor(public data: DataService, public ui: UiService) {}

  ngOnInit(): void {
    this.todayStr = localDateStr();
    this.sub = combineLatest([this.data.state$, this.ui.selectedDate$]).subscribe(([state, date]) => {
      this.selectedDate = date;
      const entry = state.entries[date];
      this.walkRun = entry?.walkRun ?? false;
      this.exercise = entry?.exercise ?? false;
      this.moveNote = entry?.moveNote ?? '';
      this.wakeUpTime = entry?.wakeUpTime ?? '';
      this.wakeNote = entry?.wakeNote ?? '';
      this.windDownTime = entry?.windDownTime ?? '';
      this.windNote = entry?.windNote ?? '';
    });
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }

  get isToday(): boolean {
    return this.selectedDate === this.todayStr;
  }

  get isYesterday(): boolean {
    const y = new Date();
    y.setDate(y.getDate() - 1);
    return this.selectedDate === localDateStr(y);
  }

  get dateLabel(): string {
    const d = new Date(this.selectedDate + 'T00:00:00');
    const formatted = d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    if (this.isToday) return `${formatted} · Today`;
    if (this.isYesterday) return `${formatted} · Yesterday`;
    return formatted;
  }

  get canGoForward(): boolean {
    return this.selectedDate < this.todayStr;
  }

  goToPrevDay(): void {
    const d = new Date(this.selectedDate + 'T00:00:00');
    d.setDate(d.getDate() - 1);
    this.ui.setSelectedDate(localDateStr(d));
  }

  goToNextDay(): void {
    if (!this.canGoForward) return;
    const d = new Date(this.selectedDate + 'T00:00:00');
    d.setDate(d.getDate() + 1);
    this.ui.setSelectedDate(localDateStr(d));
  }

  onDatePicked(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    if (value) this.ui.setSelectedDate(value);
  }

  toggleWalkRun(): void {
    this.data.setWalkRun(this.selectedDate, !this.walkRun);
  }

  toggleExercise(): void {
    this.data.setExercise(this.selectedDate, !this.exercise);
  }

  onMoveNoteChange(event: Event): void {
    this.data.setMoveNote(this.selectedDate, (event.target as HTMLInputElement).value);
  }

  onWakeUpChange(event: Event): void {
    this.data.setWakeUpTime(this.selectedDate, (event.target as HTMLInputElement).value);
  }

  onWakeNoteChange(event: Event): void {
    this.data.setWakeNote(this.selectedDate, (event.target as HTMLInputElement).value);
  }

  onWindDownChange(event: Event): void {
    this.data.setWindDownTime(this.selectedDate, (event.target as HTMLInputElement).value);
  }

  onWindNoteChange(event: Event): void {
    this.data.setWindNote(this.selectedDate, (event.target as HTMLInputElement).value);
  }
}
