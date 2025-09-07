import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { HttpClientModule } from '@angular/common/http';
import { AppComponent } from './app.component';
import { KitchenDashboardComponent } from '../components/kitchen-dashboard/kitchen-dashboard.component';
import { OrderCardComponent } from '../components/order-card/order-card.component';
import { FilterTabsComponent } from '../components/filter-tabs/filter-tabs.component';
import { HeaderComponent } from '../components/header/header.component';
import { KitchenService } from '../services/kitchen.service';

@NgModule({
  declarations: [
    AppComponent,
    KitchenDashboardComponent,
    OrderCardComponent,
    FilterTabsComponent,
    HeaderComponent
  ],
  imports: [
    BrowserModule,
    HttpClientModule
  ],
  providers: [KitchenService],
  bootstrap: [AppComponent]
})
export class AppModule { }
