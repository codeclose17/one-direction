import { Component } from '@angular/core';
import { TodayComponent } from './components/today/today.component';
import { WeekComponent } from './components/week/week.component';
import { MonthComponent } from './components/month/month.component';
import { UiService } from './services/ui.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [TodayComponent, WeekComponent, MonthComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  constructor(public ui: UiService) {}
}
