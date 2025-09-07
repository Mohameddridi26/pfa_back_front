import { Component } from '@angular/core';
import { KitchenDashboardComponent } from '../components/kitchen-dashboard/kitchen-dashboard.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [KitchenDashboardComponent],
  template: `<app-kitchen-dashboard></app-kitchen-dashboard>`,
  styles: []
})
export class AppComponent {
  title = 'kitchen-app';
}
