import { Injectable } from '@angular/core';
    import { BehaviorSubject, interval, map, switchMap, of, Observable, catchError, throwError } from 'rxjs';
    import { HttpClient } from '@angular/common/http';
    import { Order, KitchenStats } from '../types/order.interface';
    import { FilterType } from '../components/filter-tabs/filter-tabs.component';

    @Injectable({
      providedIn: 'root'
    })
    export class KitchenService {
      private apiUrl = 'http://localhost:8081/api'; // Ajuste selon la racine de ton contrôleur
      private ordersSubject = new BehaviorSubject<Order[]>([]);
      private statsSubject = new BehaviorSubject<KitchenStats>({
        totalActive: 0,
        averageTime: 0,
        systemStatus: 'OFF',
        newOrders: 0,
        inProgress: 0,
        ready: 0
      });

      orders$ = this.ordersSubject.asObservable();
      stats$ = this.statsSubject.asObservable();

      constructor(private http: HttpClient) {
        this.fetchOrders();
        interval(60000).subscribe(() => {
          this.fetchOrders();
        });
      }

      private fetchOrders(): void {
        this.http.get<Order[]>(`${this.apiUrl}/orders`).subscribe({
          next: (orders) => {
            this.ordersSubject.next(orders);
            this.statsSubject.next(this.calculateStats(orders));
          },
          error: (err) => {
            console.error('Failed to fetch orders', err);
            this.ordersSubject.next([]);
            this.statsSubject.next({
              totalActive: 0,
              averageTime: 0,
              systemStatus: 'OFF',
              newOrders: 0,
              inProgress: 0,
              ready: 0
            });
          }
        });
      }

      getHistoricalOrders(): Observable<Order[]> {
        console.log('Fetching historical orders from:', `${this.apiUrl}/orders/history`);
        return this.http.get<any[]>(`${this.apiUrl}/orders/history`).pipe(
          map(data => {
            console.log('Historical orders received (raw):', data);
            console.log('Data type:', typeof data, 'Is array:', Array.isArray(data));
            if (!Array.isArray(data)) {
              console.warn('Historical orders data is not an array:', data);
              return [];
            }
            if (data.length === 0) {
              console.warn('No historical orders found in response');
              return [];
            }
            const mappedOrders = data.map((item: any) => ({
              _id: item['_id'] || item['id'] || Math.random().toString(),
              id: item['id'] || item['_id'] || Math.random().toString(),
              tableNumber: item['tableNumber'] || 0,
              status: this.normalizeHistoricalStatus(item['status'] || 'SERVIE') as 'NOUVELLE' | 'EN_COURS' | 'PRETE' | 'SERVIE',
              items: (item['items'] || []).map((i: any) => ({
                id: i['id'] || Math.random().toString(),
                name: i['name'] || 'Item inconnu',
                quantity: i['quantity'] || 1,
                category: i['category'] || 'MAIN' as 'MAIN' | 'APPETIZER' | 'DESSERT' | 'DRINK',
                specialNotes: i['specialNotes'] || '',
                type: i['type'] || ''
              })),
              timeElapsed: item['timeElapsed'] || 0,
              estimatedTime: item['estimatedTime'] || 15,
              specialNotes: item['specialNotes'] || [],
              isUrgent: item['isUrgent'] || false,
              createdAt: item['createdAt'] ? new Date(item['createdAt']) : new Date(),
              updatedAt: item['updatedAt'] ? new Date(item['updatedAt']) : new Date()
            }));
            console.log('Mapped historical orders:', mappedOrders);
            return mappedOrders;
          }),
          catchError(error => {
            console.error('Error fetching historical orders:', error);
            // Return empty array instead of throwing error to prevent UI breaking
            return of([]);
          })
        );
      }

      private calculateStats(orders: Order[]): KitchenStats {
        const activeOrders = orders.filter(o => o.status !== 'SERVIE');
        return {
          totalActive: activeOrders.length,
          averageTime: activeOrders.length > 0 ? 11 : 0,
          systemStatus: 'ON',
          newOrders: orders.filter(o => o.status === 'NOUVELLE').length,
          inProgress: orders.filter(o => o.status === 'EN_COURS').length,
          ready: orders.filter(o => o.status === 'PRETE').length
        };
      }

      private normalizeStatus(status: string): string {
        return status
          .toUpperCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .replace('É', 'E')
          .replace('Ê', 'E');
      }

      private normalizeHistoricalStatus(status: string): string {
        if (!status) return 'SERVIE';
        // Handle both "serviee" and "SERVIE" variations
        const normalized = status.toLowerCase().trim();
        if (normalized === 'serviee' || normalized === 'servie') {
          return 'SERVIE';
        }
        return status.toUpperCase();
      }

      getFilteredOrders(filter: FilterType): Observable<Order[]> {
        return this.orders$.pipe(
          map(orders => {
            switch (filter) {
              case 'NOUVELLES':
                return orders.filter(o => this.normalizeStatus(o.status) === 'NOUVELLE');
              case 'EN_COURS':
                return orders.filter(o => this.normalizeStatus(o.status) === 'EN_COURS');
              case 'PRETES':
                return orders.filter(o => this.normalizeStatus(o.status) === 'PRETE');
              case 'HISTORIQUE':
                // Filtrage statique: afficher toutes les commandes avec statut SERVIE ou serviee
                return orders.filter(o => {
                  const normalizedStatus = o.status.toLowerCase().trim();
                  return normalizedStatus === 'servie' || normalizedStatus === 'serviee';
                });
              default:
                return orders.filter(o => this.normalizeStatus(o.status) !== 'SERVIE');
            }
          })
        );
      }

      updateOrderStatus(orderId: string, newStatus: 'NOUVELLE' | 'EN_COURS' | 'PRETE' | 'SERVIE'): void {
        this.http.patch<Order>(`${this.apiUrl}/orders/${orderId}/status`, { status: newStatus }).subscribe({
          next: (updatedOrder) => {
            this.fetchOrders();
          },
          error: (err) => {
            console.error('Erreur lors de la mise à jour du statut', err);
          }
        });
      }

      deleteOrder(orderId: string): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/orders/${orderId}`).pipe(
          switchMap(() => {
            this.fetchOrders();
            return of(void 0);
          })
        );
      }

      private getElapsedMinutes(order: Order): number {
        if (!order.createdAt) return 0;
        const created = new Date(order.createdAt).getTime();
        const now = Date.now();
        return Math.max(0, Math.floor((now - created) / 60000));
      }
    }