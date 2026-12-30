import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '../core/i18n';

@Component({
  selector: 'app-not-found-page',
  imports: [RouterLink, TranslatePipe],
  template: `
    <section class="page narrow">
      <div class="card">
        <span class="eyebrow">{{ 'Not found' | t }}</span>
        <h1>{{ 'This page is not in KuTax' | t }}</h1>
        <p class="muted">{{ 'The address does not match a KuTax page. Check the link, or go back to the start.' | t }}</p>
        <a class="btn btn--primary" routerLink="/">{{ 'Back to KuTax' | t }}</a>
      </div>
    </section>
  `,
})
export class NotFoundPage {}
