import { Component, EventEmitter, Input, Output, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';

export type FilterType = 'TOUTES' | 'NOUVELLES' | 'EN_COURS' | 'PRETES' | 'HISTORIQUE';

@Component({
  selector: 'app-filter-tabs',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="filter-tabs-container">
      <div class="filter-tabs">
        <button 
          *ngFor="let tab of tabs; trackBy: trackByKey" 
          [ngClass]="['filter-tab', 'glass-effect', tab.key]"
          [class.active]="tab.key === activeFilter"
          (click)="onFilterChange(tab.key)">
          <div class="tab-icon-wrapper">
            <span class="tab-icon">{{ tab.icon }}</span>
            <div class="icon-bg" [class]="'bg-' + tab.key.toLowerCase()"></div>
          </div>
          <div class="tab-content">
            <span class="tab-label">{{ tab.label }}</span>
          </div>
          <div class="tab-indicator" [class]="'indicator-' + tab.key.toLowerCase()"></div>
        </button>
      </div>
    </div>
  `,
  styles: [`
    .filter-tabs-container {
      background: linear-gradient(135deg, 
        rgba(15, 20, 25, 0.95) 0%, 
        rgba(26, 35, 50, 0.95) 100%);
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
      padding: 24px 40px;
      position: relative;
      overflow: hidden;
    }

    .filter-tabs-container::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: 
        radial-gradient(circle at 25% 25%, rgba(0, 212, 255, 0.05) 0%, transparent 50%),
        radial-gradient(circle at 75% 75%, rgba(255, 107, 53, 0.05) 0%, transparent 50%);
      pointer-events: none;
    }

    .filter-tabs {
      display: flex;
      gap: 16px;
      position: relative;
      z-index: 2;
      max-width: 1400px;
      margin: 0 auto;
    }

    .filter-tab {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 18px 24px;
      border-radius: 16px;
      color: var(--text-secondary);
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
      text-transform: uppercase;
      letter-spacing: 0.8px;
      position: relative;
      overflow: hidden;
      border: 1px solid rgba(255, 255, 255, 0.08);
      min-width: 160px;
    }

    .filter-tab::before {
      content: '';
      position: absolute;
      top: 0;
      left: -100%;
      width: 100%;
      height: 100%;
      background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.1), transparent);
      transition: left 0.6s;
    }

    .filter-tab:hover::before {
      left: 100%;
    }

    .filter-tab:hover {
      transform: translateY(-3px) scale(1.02);
      box-shadow: 0 12px 40px rgba(0, 0, 0, 0.3);
      border-color: rgba(255, 255, 255, 0.2);
    }

    .filter-tab.active {
      color: var(--text-primary);
      transform: translateY(-2px);
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
    }

    .filter-tab.active[class*="TOUTES"] {
      background: linear-gradient(135deg, rgba(0, 212, 255, 0.2), rgba(171, 71, 188, 0.2));
      border-color: var(--accent-blue);
    }

    .filter-tab.active[class*="NOUVELLES"] {
      background: linear-gradient(135deg, rgba(255, 107, 53, 0.2), rgba(255, 140, 66, 0.2));
      border-color: var(--accent-orange);
    }

    .filter-tab.active[class*="EN_COURS"] {
      background: linear-gradient(135deg, rgba(0, 212, 255, 0.2), rgba(0, 153, 204, 0.2));
      border-color: var(--accent-blue);
    }

    .filter-tab.active[class*="PRETES"] {
      background: linear-gradient(135deg, rgba(0, 230, 118, 0.2), rgba(0, 200, 83, 0.2));
      border-color: var(--accent-green);
    }

    .filter-tab.active[class*="HISTORIQUE"] {
      background: linear-gradient(135deg, rgba(147, 51, 234, 0.2), rgba(168, 85, 247, 0.2));
      border-color: var(--accent-purple);
    }

    .tab-icon-wrapper {
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      width: 40px;
      height: 40px;
      border-radius: 10px;
      background: rgba(255, 255, 255, 0.05);
    }

    .tab-icon {
      font-size: 18px;
      z-index: 2;
      position: relative;
    }

    .icon-bg {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      border-radius: inherit;
      opacity: 0;
      transition: opacity 0.3s ease;
    }

    .filter-tab.active .icon-bg {
      opacity: 0.3;
    }

    .bg-toutes { background: linear-gradient(135deg, var(--accent-blue), var(--accent-purple)); }
    .bg-nouvelles { background: linear-gradient(135deg, var(--accent-orange), #ff8c42); }
    .bg-en_cours { background: linear-gradient(135deg, var(--accent-blue), #0099cc); }
    .bg-pretes { background: linear-gradient(135deg, var(--accent-green), #00c853); }
    .bg-historique { background: linear-gradient(135deg, var(--accent-purple), #a855f7); }

    .tab-content {
      display: flex;
      flex-direction: column;
      gap: 4px;
      flex: 1;
    }

    .tab-label {
      font-weight: 700;
      line-height: 1;
    }

    .tab-count {
      background: rgba(255, 255, 255, 0.15);
      color: var(--text-primary);
      border-radius: 12px;
      padding: 4px 10px;
      font-size: 11px;
      font-weight: 800;
      min-width: 24px;
      text-align: center;
      backdrop-filter: blur(10px);
      border: 1px solid rgba(255, 255, 255, 0.1);
      align-self: flex-start;
    }

    .filter-tab.active .tab-count {
      background: rgba(255, 255, 255, 0.25);
      border-color: rgba(255, 255, 255, 0.3);
    }

    .tab-indicator {
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      height: 3px;
      opacity: 0;
      transition: opacity 0.3s ease;
    }

    .filter-tab.active .tab-indicator {
      opacity: 1;
    }

    .indicator-toutes { background: linear-gradient(90deg, var(--accent-blue), var(--accent-purple)); }
    .indicator-nouvelles { background: linear-gradient(90deg, var(--accent-orange), #ff8c42); }
    .indicator-en_cours { background: linear-gradient(90deg, var(--accent-blue), #0099cc); }
    .indicator-pretes { background: linear-gradient(90deg, var(--accent-green), #00c853); }
    .indicator-historique { background: linear-gradient(90deg, var(--accent-purple), #a855f7); }

    @media (max-width: 768px) {
      .filter-tabs-container {
        padding: 16px 20px;
      }

      .filter-tabs {
        gap: 8px;
      }

      .filter-tab {
        padding: 12px 16px;
        min-width: unset;
        flex: 1;
      }

      .tab-icon-wrapper {
        width: 32px;
        height: 32px;
      }

      .tab-icon {
        font-size: 16px;
      }

      .tab-label {
        font-size: 12px;
      }
    }
  `]
})
export class FilterTabsComponent {
  @Input() activeFilter: FilterType = 'TOUTES';
  @Output() filterChange = new EventEmitter<FilterType>();

  tabs = [
    { key: 'TOUTES', label: 'Toutes', icon: '📋' },
    { key: 'NOUVELLES', label: 'Nouvelles', icon: '🆕' },
    { key: 'EN_COURS', label: 'En cours', icon: '⚙️' },
    { key: 'PRETES', label: 'Prêtes', icon: '✅' },
    { key: 'HISTORIQUE', label: 'Historique', icon: '📚' }
  ] as const;

  onFilterChange(filter: FilterType): void {
    this.filterChange.emit(filter);
  }

  trackByKey(index: number, tab: { key: string }): string {
    return tab.key;
  }
}