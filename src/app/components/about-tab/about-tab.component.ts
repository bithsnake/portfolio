import { Component } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { RevealDirective } from '../../shared/reveal.directive';
import { PixelRainDirective } from '../../shared/pixel-rain.directive';

@Component({
  selector: 'app-about-tab',
  imports: [TranslateModule, RevealDirective, PixelRainDirective],
  templateUrl: './about-tab.component.html',
  styleUrl: './about-tab.component.scss',
})
export class AboutTabComponent {
  readonly linkedInUrl = 'https://www.linkedin.com/in/kimmo-savilampi-95562b40/';
  readonly githubUrl = 'https://github.com/bithsnake';

  // The stack list, top (user) to bottom (infra).
  readonly layers = ['ui', 'api', 'realtime', 'data', 'cloud'];
}
