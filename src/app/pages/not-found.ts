import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmEmptyImports } from '@spartan-ng/helm/empty';

@Component({
  imports: [RouterLink, HlmButtonImports, HlmEmptyImports],
  template: `
    <div hlmEmpty class="border">
      <div hlmEmptyHeader>
        <h1 hlmEmptyTitle>Page not found</h1>
        <p hlmEmptyDescription>The page you are looking for does not exist.</p>
      </div>
      <div hlmEmptyContent>
        <a hlmBtn routerLink="/">Go to the home page</a>
      </div>
    </div>
  `,
})
export default class NotFound {}
