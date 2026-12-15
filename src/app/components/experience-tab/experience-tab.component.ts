import { Component } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { RevealDirective } from '../../shared/reveal.directive';

type CaseStudy = {
  key: string;
  icon: string;
  area: 'backend' | 'cloud' | 'data' | 'fullstack' | 'tooling';
  featured?: boolean;
  stack: string[];
};

type SkillGroup = {
  key: string;
  icon: string;
  skills: { name: string; level: 'expert' | 'advanced' }[];
};

@Component({
  selector: 'app-experience-tab',
  imports: [TranslateModule, RevealDirective],
  templateUrl: './experience-tab.component.html',
  styleUrl: './experience-tab.component.scss',
})
export class ExperienceTabComponent {
  // Keys (not text) live here so every language renders from one list.
  readonly stats = ['codebases', 'commits', 'services', 'layers'];
  readonly points = ['p1', 'p2', 'p3'];

  readonly caseStudies: CaseStudy[] = [
    {
      key: 'realtime',
      icon: 'fa-solid fa-tower-broadcast',
      area: 'backend',
      featured: true,
      stack: ['WebSockets', 'Server-Sent Events', 'Node.js', 'Express', 'Redux Toolkit'],
    },
    {
      key: 'services',
      icon: 'fa-solid fa-server',
      area: 'backend',
      stack: ['Node.js', 'TypeScript', 'Fastify', 'PostgreSQL', 'Prisma', 'Docker'],
    },
    {
      key: 'cloud',
      icon: 'fa-solid fa-cloud-arrow-up',
      area: 'cloud',
      stack: ['Kubernetes', 'AWS', 'GitOps', 'Infrastructure as code', 'Observability'],
    },
    {
      key: 'integrations',
      icon: 'fa-solid fa-plug',
      area: 'backend',
      stack: ['REST', 'Webhooks', 'Push notifications', 'Scheduled jobs'],
    },
    {
      key: 'product',
      icon: 'fa-solid fa-mobile-screen',
      area: 'fullstack',
      stack: ['React', 'TypeScript', 'Redux Toolkit', 'REST', 'WebSockets'],
    },
    {
      key: 'tools',
      icon: 'fa-solid fa-sliders',
      area: 'fullstack',
      stack: ['Next.js', 'React', 'Headless CMS', 'Node.js', 'PostgreSQL'],
    },
    {
      key: 'analytics',
      icon: 'fa-solid fa-chart-line',
      area: 'data',
      stack: ['Product analytics', 'Session Replay', 'Feature flags', 'GDPR'],
    },
    {
      key: 'dx',
      icon: 'fa-solid fa-book-open',
      area: 'tooling',
      stack: ['AI-assisted development', 'Playwright', 'Vitest', 'Documentation'],
    },
  ];

  readonly skillGroups: SkillGroup[] = [
    {
      key: 'backend',
      icon: 'fa-solid fa-server',
      skills: [
        { name: 'Node.js', level: 'expert' },
        { name: 'TypeScript', level: 'expert' },
        { name: 'REST APIs', level: 'expert' },
        { name: 'WebSockets / SSE', level: 'expert' },
        { name: 'Fastify', level: 'advanced' },
        { name: 'Express', level: 'advanced' },
        { name: 'PostgreSQL / SQL', level: 'advanced' },
        { name: 'Prisma', level: 'advanced' },
        { name: 'Microservices', level: 'advanced' },
        { name: 'Auth & security', level: 'advanced' },
        { name: '.NET / C#', level: 'advanced' },
      ],
    },
    {
      key: 'frontend',
      icon: 'fa-solid fa-palette',
      skills: [
        { name: 'React', level: 'expert' },
        { name: 'Next.js', level: 'expert' },
        { name: 'Redux Toolkit', level: 'expert' },
        { name: 'Angular', level: 'advanced' },
        { name: 'Tailwind CSS / SCSS', level: 'advanced' },
        { name: 'Accessibility', level: 'advanced' },
      ],
    },
    {
      key: 'cloud',
      icon: 'fa-solid fa-cubes',
      skills: [
        { name: 'Kubernetes', level: 'advanced' },
        { name: 'AWS (EKS, Lambda, SES)', level: 'advanced' },
        { name: 'AWS CDK', level: 'advanced' },
        { name: 'Docker', level: 'advanced' },
        { name: 'GitOps / Flux', level: 'advanced' },
        { name: 'CI/CD', level: 'advanced' },
      ],
    },
    {
      key: 'quality',
      icon: 'fa-solid fa-magnifying-glass-chart',
      skills: [
        { name: 'Feature flags', level: 'expert' },
        { name: 'Product analytics', level: 'expert' },
        { name: 'AI-assisted development', level: 'expert' },
        { name: 'Observability', level: 'advanced' },
        { name: 'Vitest / Jest', level: 'advanced' },
        { name: 'Playwright', level: 'advanced' },
        { name: 'Privacy by design', level: 'advanced' },
      ],
    },
  ];

  readonly principles = [
    { key: 'ownership', icon: 'fa-solid fa-route' },
    { key: 'secure', icon: 'fa-solid fa-lock' },
    { key: 'measure', icon: 'fa-solid fa-gauge-high' },
    { key: 'clarity', icon: 'fa-solid fa-book-open' },
  ];
}
