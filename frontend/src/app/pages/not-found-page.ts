import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '../core/i18n';

@Component({
  selector: 'app-not-found-page',
  imports: [TranslatePipe, RouterLink],
  template: `
    <section class="page narrow">
      <div class="card">
        <span class="eyebrow">{{ 'Not found' | t }}</span>
        <h1>{{ 'This page isn’t in KuTax' | t }}</h1>
        <p class="muted">{{ 'The address may be mistyped, or the page may have moved. Sign in from the home page, or open a public page below.' | t }}</p>
        <p>
          <a routerLink="/">{{ 'Back to KuTax' | t }}</a>
          · <a routerLink="/privacy">{{ 'Privacy Policy' | t }}</a>
          · <a routerLink="/terms">{{ 'Terms of Use' | t }}</a>
          · <a routerLink="/contact">{{ 'Contact' | t }}</a>
        </p>
      </div>
    </section>
  `,
})
export class NotFoundPage {}
