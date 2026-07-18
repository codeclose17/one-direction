import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { DataService, WeekAggregate } from '../../services/data.service';
import { UiService } from '../../services/ui.service';

@Component({
  selector: 'app-week',
  standalone: true,
  imports: [],
  templateUrl: './week.component.html',
  styleUrl: './week.component.css'
})
export class WeekComponent implements OnInit, OnDestroy {
  offset = 0;
  week!: WeekAggregate;
  private sub?: Subscription;

  constructor(public data: DataService, public ui: UiService) {}

  ngOnInit(): void {
    this.sub = this.data.state$.subscribe(() => this.refresh());
    this.refresh();
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }

  private refresh(): void {
    this.week = this.data.getWeekAggregate(this.offset);
  }

  goToPrevWeek(): void {
    this.offset--;
    this.refresh();
  }

  goToNextWeek(): void {
    if (this.offset >= 0) return;
    this.offset++;
    this.refresh();
  }

  openDay(date: string): void {
    this.ui.openDate(date);
  }

  formatTime(time: string | null): string {
    if (!time) return '–';
    const [h, m] = time.split(':').map(Number);
    const period = h < 12 ? 'AM' : 'PM';
    const hour12 = h % 12 === 0 ? 12 : h % 12;
    return `${hour12}:${String(m).padStart(2, '0')} ${period}`;
  }
}
