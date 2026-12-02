import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { EmptyStateComponent } from '../shared/ui/empty-state';

@Component({
  selector: 'ht-not-found-page',
  imports: [RouterLink, EmptyStateComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="container-page py-20">
      <ht-empty-state icon="search" title="Page not found" message="The page you were looking for has moved or never existed.">
        <a routerLink="/products" class="btn-primary mt-2">Browse products</a>
      </ht-empty-state>
    </div>
  `,
})
export class NotFoundPage {}
