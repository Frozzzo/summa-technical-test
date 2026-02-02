import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { SocketService, TranslationService, ThemeService } from '../../core/services';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <header class="bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-gray-100 dark:border-gray-800 px-6 py-3 sticky top-0 z-50">
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-8">
          <a routerLink="/" class="flex items-center gap-3 group">
            <div class="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl flex items-center justify-center shadow-lg shadow-primary-500/25 group-hover:shadow-primary-500/40 transition-shadow">
              <svg class="w-6 h-6 text-white" viewBox="0 0 24 24" fill="currentColor">
                <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 14H6v-2h6v2zm4-4H6v-2h10v2zm0-4H6V7h10v2z"/>
              </svg>
            </div>
            <span class="text-xl font-bold bg-gradient-to-r from-primary-600 to-primary-800 dark:from-primary-400 dark:to-primary-600 bg-clip-text text-transparent">
              ProjectFlow Pro
            </span>
          </a>

          <nav class="flex items-center gap-1">
            <a
              routerLink="/dashboard"
              routerLinkActive="bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300"
              [routerLinkActiveOptions]="{ exact: true }"
              class="px-4 py-2 rounded-lg text-gray-600 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-primary-50/50 dark:hover:bg-primary-900/20 font-medium transition-all"
            >
              {{ t.t('nav.dashboard') }}
            </a>
            <a
              routerLink="/projects"
              routerLinkActive="bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300"
              class="px-4 py-2 rounded-lg text-gray-600 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-primary-50/50 dark:hover:bg-primary-900/20 font-medium transition-all"
            >
              {{ t.t('nav.projects') }}
            </a>
          </nav>
        </div>

        <div class="flex items-center gap-3">
          <!-- Language Toggle -->
          <button
            (click)="t.toggleLanguage()"
            class="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
            [title]="t.t('settings.language')"
          >
            <svg class="w-4 h-4 text-gray-600 dark:text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129" />
            </svg>
            <span class="text-xs font-semibold text-gray-700 dark:text-gray-200 uppercase">
              {{ t.currentLanguage() }}
            </span>
          </button>

          <!-- Theme Toggle -->
          <button
            (click)="theme.toggleTheme()"
            class="p-2 rounded-lg bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
            [title]="t.t('settings.theme')"
          >
            @if (theme.isDark()) {
              <svg class="w-5 h-5 text-amber-500" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"/>
              </svg>
            } @else {
              <svg class="w-5 h-5 text-gray-600" fill="currentColor" viewBox="0 0 24 24">
                <path d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"/>
              </svg>
            }
          </button>

          <!-- Connection Status -->
          <div class="flex items-center gap-2 px-3 py-1.5 rounded-full"
               [ngClass]="socketService.isConnected()
                 ? 'bg-emerald-50 dark:bg-emerald-900/30'
                 : 'bg-red-50 dark:bg-red-900/30'">
            <span
              class="w-2 h-2 rounded-full animate-pulse"
              [class.bg-emerald-500]="socketService.isConnected()"
              [class.bg-red-500]="!socketService.isConnected()"
            ></span>
            <span class="text-xs font-medium"
                  [ngClass]="socketService.isConnected()
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-red-700 dark:text-red-400'">
              {{ socketService.isConnected() ? t.t('header.connected') : t.t('header.disconnected') }}
            </span>
          </div>
        </div>
      </div>
    </header>
  `,
})
export class HeaderComponent {
  readonly socketService = inject(SocketService);
  readonly t = inject(TranslationService);
  readonly theme = inject(ThemeService);
}
