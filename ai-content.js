// Generates AI/crawler-readable pages and files from src/data at build time.
import path from 'path';
import fs from 'fs';
import { createServer } from 'vite';
import { esc, paragraphs as toParagraphs } from './src/js/markdown.js';

const GUIDE_FILES = ['llms.txt', 'AGENTS.md', 'CLAUDE.md', 'GEMINI.md', 'AI.md'];

async function loadData(root) {
  const server = await createServer({
    configFile: false,
    root,
    logLevel: 'error',
    appType: 'custom',
    optimizeDeps: { noDiscovery: true },
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
  });
  try {
    const { profile } = await server.ssrLoadModule('/data/profile.js');
    const { projectsData } = await server.ssrLoadModule('/data/projectsData.js');
    const { activityData } = await server.ssrLoadModule('/data/activityData.js');
    return { profile, projects: projectsData, activity: activityData };
  } finally {
    await server.close();
  }
}

const link = (href, label = href) => `<a href="${esc(href)}">${esc(label)}</a>`;
const paragraphs = (text) => toParagraphs(text).map((p) => `<p>${p}</p>`).join('\n');
const list = (items) => `<ul>\n${items.map((i) => `<li>${i}</li>`).join('\n')}\n</ul>`;

const summary = (profile) => `${profile.name}, ${profile.role}. ${profile.tagline}`;
const technologies = (projects) => [...new Set(projects.flatMap((p) => p.technologies))];

function buildMarkdown({ profile, projects, activity }) {
  const projectMd = projects.map((p) =>
    [
      `### ${p.title}`,
      p.text,
      `Technologies: ${p.technologies.join(', ')}`,
      ...Object.values(p.links).map((href) => `Link: ${href}`),
    ].join('\n\n')
  );
  const activityMd = activity.map((a) =>
    [
      `### ${a.title}`,
      a.text,
      a.certificates && `Certificates: ${a.certificates.map((c) => c.title).join(', ')}`,
      a.link && `Link: ${a.link}`,
    ].filter(Boolean).join('\n\n')
  );

  return `# ${profile.name}

> ${summary(profile)}

This file has the same information as the website, as plain text.

## Pages

- [Home](${profile.url}/): about ${profile.name}
- [Projects](${profile.url}/projects/): projects and technologies
- [Activity](${profile.url}/activity/): education, hackathons and competitions
- [Contact](${profile.url}/contact/): email and social links

## About

${profile.about}

## Technologies used in projects

${technologies(projects).map((s) => `- ${s}`).join('\n')}

## Projects

${projectMd.join('\n\n')}

## Education, hackathons and competitions

${activityMd.join('\n\n')}

## Contact

- Email: ${profile.email}
${profile.socials.map((s) => `- ${s.label}: ${s.href}`).join('\n')}
`;
}

function buildPages({ profile, projects, activity }) {
  const subpages = [
    {
      path: '/projects/',
      title: `Projects · ${profile.name}`,
      description: `Projects by ${profile.name}: ${projects.map((p) => p.title).join(', ')}.`,
      body: `<h1>Projects</h1>
${projects.map((p) => `<h2>${esc(p.title)}</h2>
${paragraphs(p.text)}
<p>Technologies: ${esc(p.technologies.join(', '))}</p>
${Object.values(p.links).map((href) => `<p>${link(href)}</p>`).join('\n')}`).join('\n')}`,
    },
    {
      path: '/activity/',
      title: `Activity · ${profile.name}`,
      description: `Education, hackathons and competitions of ${profile.name}.`,
      body: `<h1>Activity</h1>
${activity.map((a) => `<h2>${esc(a.title)}</h2>
${paragraphs(a.text)}
${a.certificates ? list(a.certificates.map((c) => esc(c.title))) : ''}
${a.link ? `<p>${link(a.link)}</p>` : ''}`).join('\n')}`,
    },
    {
      path: '/contact/',
      title: `Contact · ${profile.name}`,
      description: `How to contact ${profile.name}, ${profile.role.toLowerCase()}.`,
      body: `<h1>Contact</h1>
${list([
  link(`mailto:${profile.email}`, profile.email),
  ...profile.socials.map((s) => link(s.href, s.label)),
])}`,
    },
  ];
  const demote = (html) =>
    html.replace(/<(\/?)h([12])>/g, (_, slash, n) => `<${slash}h${Number(n) + 1}>`);
  const home = {
    path: '/',
    title: `${profile.name} · ${profile.role}`,
    description: summary(profile),
    body: `<h1>${esc(profile.name)}</h1>
<p>${esc(profile.role)}</p>
<p>${esc(profile.tagline)}</p>
<h2>About</h2>
${paragraphs(profile.about)}
${subpages.map((p) => demote(p.body)).join('\n')}`,
  };
  return [home, ...subpages];
}

function buildHead(page, { profile, projects }) {
  const url = profile.url + page.path;
  const person = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: profile.name,
    jobTitle: profile.role,
    description: summary(profile),
    url: `${profile.url}/`,
    email: `mailto:${profile.email}`,
    knowsAbout: technologies(projects),
    alumniOf: { '@type': 'EducationalOrganization', name: 'Kood/Jõhvi', url: 'https://kood.tech/' },
    sameAs: profile.socials.map((s) => s.href),
  };
  return `<title>${esc(page.title)}</title>
    <meta name="description" content="${esc(page.description)}" />
    <link rel="canonical" href="${url}" />
    <link rel="alternate" type="text/plain" href="/llms.txt" title="Plain text version" />
    <meta property="og:type" content="website" />
    <meta property="og:title" content="${esc(page.title)}" />
    <meta property="og:description" content="${esc(page.description)}" />
    <meta property="og:url" content="${url}" />
    <script type="application/ld+json">${JSON.stringify(person).replace(/</g, '\\u003c')}</script>`;
}

const NAV = `<nav>${[
  link('/', 'Home'),
  link('/projects/', 'Projects'),
  link('/activity/', 'Activity'),
  link('/contact/', 'Contact'),
  link('/llms.txt', 'Plain text version'),
].join(' ')}</nav>`;

function fill(template, marker, value) {
  if (!template.includes(marker)) throw new Error(`index.html is missing ${marker}`);
  return template.replace(marker, () => value);
}

export default function aiContent({ srcDir, outDir }) {
  return {
    name: 'ai-content',
    apply: 'build',
    async closeBundle() {
      const data = await loadData(srcDir);
      const { profile } = data;
      const pages = buildPages(data);
      const write = (file, content) => {
        const target = path.join(outDir, file);
        fs.mkdirSync(path.dirname(target), { recursive: true });
        fs.writeFileSync(target, content);
      };

      const template = fs.readFileSync(path.join(outDir, 'index.html'), 'utf8');
      for (const page of pages) {
        let html = fill(template, '<title>Portfolio</title>', buildHead(page, data));
        html = fill(
          html,
          '<!-- static-content -->',
          `<main id="static-content">\n${NAV}\n${page.body}\n</main>
    <script>document.getElementById("static-content").remove();</script>`
        );
        write(path.join(page.path, 'index.html'), html);
      }

      const markdown = buildMarkdown(data);
      for (const file of GUIDE_FILES) write(file, markdown);

      write('robots.txt', `# Plain text version for AI: ${profile.url}/llms.txt\n\nUser-agent: *\nAllow: /\n\nSitemap: ${profile.url}/sitemap.xml\n`);
      write(
        'sitemap.xml',
        `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[...pages.map((p) => p.path), '/llms.txt'].map((p) => `  <url><loc>${profile.url}${p}</loc></url>`).join('\n')}
</urlset>
`
      );
    },
  };
}
