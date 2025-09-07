import { Component, OnInit } from '@angular/core';
    import { CommonModule } from '@angular/common';
    import { KitchenService } from '../../services/kitchen.service';
    import { Order } from '../../types/order.interface';
    import { FilterTabsComponent, FilterType } from '../filter-tabs/filter-tabs.component';
    import { HeaderComponent } from '../header/header.component';
    import { OrderCardComponent } from '../order-card/order-card.component';
    import { Observable } from 'rxjs';

    @Component({
      selector: 'app-kitchen-dashboard',
      standalone: true,
      imports: [CommonModule, FilterTabsComponent, HeaderComponent, OrderCardComponent],
      template: `
        <div class="dashboard-container">
          <app-header></app-header>
          <div class="filter-section">
            <app-filter-tabs [activeFilter]="activeFilter" (filterChange)="onFilterChange($event)"></app-filter-tabs>
          </div>
          <div class="orders-container" *ngIf="currentOrders$ | async as orders; else loading">
            <div *ngIf="orders.length === 0; else showOrders" class="no-orders">
              <div class="no-orders-content glass-effect fade-in">
                <span class="no-orders-icon">📭</span>
                <h2 class="no-orders-title">Aucune commande</h2>
                <p class="no-orders-message">Il n'y a aucune commande correspondant à ce filtre.</p>
              </div>
            </div>
            <ng-template #showOrders>
              <div class="orders-grid fade-in">
                <app-order-card *ngFor="let order of orders; trackBy: trackByOrderId" 
                                [order]="order" 
                                [readonly]="activeFilter === 'HISTORIQUE'"
                                (statusChange)="onStatusChange($event)" 
                                (cancelTable)="onCancelTable($event)">
                </app-order-card>
              </div>
            </ng-template>
          </div>
          <ng-template #loading>
            <div class="loading-container">
              <div class="spinner"></div>
              <p>Chargement des commandes...</p>
            </div>
          </ng-template>
        </div>
      `,
      styles: [`
        .dashboard-container {
          background: linear-gradient(135deg, 
            rgba(15, 20, 25, 0.95) 0%, 
            rgba(26, 35, 50, 0.95) 100%);
          min-height: 100vh;
          display: flex;
          flex-direction: column;
        }

        .filter-section {
          padding: 20px 40px;
          display: flex;
          gap: 16px;
          align-items: center;
        }

        .orders-container {
          flex: 1;
          padding: 40px;
          display: flex;
          flex-direction: column;
        }

        .orders-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
          gap: 32px;
          margin: 0 auto;
          max-width: 1400px;
          width: 100%;
        }

        .no-orders {
          flex: 1;
          display: flex;
          justify-content: center;
          align-items: center;
        }

        .no-orders-content {
          padding: 48px;
          border-radius: 24px;
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 16px;
          border: 1px solid rgba(255, 255, 255, 0.08);
          background: rgba(255, 255, 255, 0.02);
          backdrop-filter: blur(20px);
          box-shadow: 0 16px 48px rgba(0, 0, 0, 0.3);
          max-width: 500px;
        }

        .no-orders-icon {
          font-size: 64px;
          margin-bottom: 16px;
        }

        .no-orders-title {
          font-size: 28px;
          font-weight: 800;
          color: var(--text-primary);
          margin: 0;
        }

        .no-orders-message {
          font-size: 16px;
          color: var(--text-secondary);
          margin: 0;
        }

        .loading-container {
          flex: 1;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          gap: 24px;
          color: var(--text-secondary);
          font-size: 18px;
        }

        .spinner {
          width: 80px;
          height: 80px;
          border: 8px solid rgba(255, 255, 255, 0.1);
          border-top-color: var(--accent-blue);
          border-radius: 50%;
          animation: spin 1s linear infinite;
          box-shadow: 0 0 20px rgba(0, 212, 255, 0.3);
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        @media (max-width: 768px) {
          .orders-grid {
            grid-template-columns: 1fr;
            gap: 24px;
          }

          .orders-container {
            padding: 24px;
          }

          .filter-section {
            padding: 16px 20px;
          }
        }
      `]
    })
    export class KitchenDashboardComponent implements OnInit {
      filteredOrders$!: Observable<Order[]>;
      historicalOrders$!: Observable<Order[]>;
      activeFilter: FilterType = 'TOUTES';
      currentOrders$!: Observable<Order[]>;

      constructor(private kitchenService: KitchenService) {}

      ngOnInit(): void {
        this.filteredOrders$ = this.kitchenService.getFilteredOrders(this.activeFilter);
        this.historicalOrders$ = this.kitchenService.getHistoricalOrders();
        this.updateCurrentOrders();
        this.historicalOrders$.subscribe(data => console.log('Historical orders:', data));
      }

      onFilterChange(filter: FilterType): void {
        console.log('Filter changed to:', filter);
        this.activeFilter = filter;
        this.updateCurrentOrders();
      }

      updateCurrentOrders(): void {
        console.log('Updating current orders for filter:', this.activeFilter);
        // Utiliser toujours getFilteredOrders pour un filtrage statique uniforme
        this.currentOrders$ = this.kitchenService.getFilteredOrders(this.activeFilter);
        this.currentOrders$.subscribe(data => console.log('Current orders:', data));
      }

      onStatusChange(event: { order: Order, newStatus: string }): void {
        if (this.activeFilter !== 'HISTORIQUE') {
          this.kitchenService.updateOrderStatus(event.order.id, event.newStatus as 'NOUVELLE' | 'EN_COURS' | 'PRETE' | 'SERVIE');
        }
      }

      onCancelTable(tableNumber: number): void {
        if (this.activeFilter !== 'HISTORIQUE') {
          this.kitchenService.orders$.subscribe(orders => {
            const order = orders.find(o => o.tableNumber === tableNumber);
            if (order && order.id) {
              this.kitchenService.deleteOrder(order.id).subscribe();
            }
          });
        }
      }

      trackByOrderId(index: number, order: Order): string {
        return order.id || index.toString();
      }
    }