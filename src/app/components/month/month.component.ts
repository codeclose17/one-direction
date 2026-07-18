import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { DataService, MonthAggregate, DayCell } from '../../services/data.service';
import { UiService } from '../../services/ui.service';
import { localDateStr } from '../../services/date-utils';

@Component({
  selector: 'app-month',
  standalone: true,
  imports: [],
  templateUrl: './month.component.html',
  styleUrl: './month.component.css'
})
export class MonthComponent implements OnInit, OnDestroy {
  offset = 0;
  month!: MonthAggregate;
  todayStr = '';
  private sub?: Subscription;

  constructor(public data: DataService, public ui: UiService) {}

  ngOnInit(): void {
    this.todayStr = localDateStr();
    this.sub = this.data.state$.subscribe(() => this.refresh());
    this.refresh();
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }

  private refresh(): void {
    this.month = this.data.getMonthAggregate(this.offset);
  }

  goToPrevMonth(): void {
    this.offset--;
    this.refresh();
  }

  goToNextMonth(): void {
    if (this.offset >= 0) return;
    this.offset++;
    this.refresh();
  }

  isToday(cell: DayCell | null): boolean {
    return !!cell && cell.date === this.todayStr;
  }

  isFuture(cell: DayCell | null): boolean {
    return !!cell && cell.date > this.todayStr;
  }

  openDay(cell: DayCell | null): void {
    if (!cell || this.isFuture(cell)) return;
    this.ui.openDate(cell.date);
  }

  dayNum(cell: DayCell | null): string {
    if (!cell) return '';
    return String(parseInt(cell.date.slice(8, 10), 10));
  }
}
