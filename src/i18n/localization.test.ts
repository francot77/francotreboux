import { describe, expect, it } from 'vitest';
import { equivalentUrl, getCopy, getRoute, locales, pageIds, localizeCertifications, localizeExperience, localizeProjects, localizeSkills, localizeSoldProducts } from './localization';
import { certifications } from '../data/certifications';
import { experience } from '../data/experience';
import { projects } from '../data/projects';
import { skillGroups } from '../data/skills';
import { soldProducts } from '../data/soldProducts';
import HomePage from '../components/HomePage.astro';
import LocalizedPage from '../views/LocalizedPage.astro';
import { renderAstro } from '../test/renderAstro';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

describe('portfolio localization contract', () => {
	it('exposes twelve unique routes with reciprocal equivalents', () => {
		const paths = pageIds.flatMap((page) => locales.map((locale) => getRoute(page, locale)));
		expect(new Set(paths).size).toBe(12);
		expect(equivalentUrl('experience', 'en')).toBe('/en/experience');
		expect(equivalentUrl('experience', 'es')).toBe('/experiencia');
	});

	it('preserves only contact success state while switching locale', () => {
		expect(equivalentUrl('contact', 'en', new URLSearchParams('enviado=1'))).toBe('/en/contact?enviado=1');
		expect(equivalentUrl('contact', 'en', new URLSearchParams('foo=bar'))).toBe('/en/contact');
	});

	it('provides complete English UI copy and localized date labels', () => {
		const copy = getCopy('en');
		expect(copy.nav.projects).toBe('Projects');
		expect(copy.form.submit).toBe('Send message');
		expect(copy.dates.present).toBe('Present');
		expect(copy.meta.locale).toBe('en_US');
	});

	it('keeps recruiter-facing home positioning equivalent across locales', () => {
		expect(getCopy('es').home.role).toBe('Full-Stack Developer');
		expect(getCopy('en').home.role).toBe(getCopy('es').home.role);
		expect(getCopy('es').home.intro).toContain('Node.js');
		expect(getCopy('en').home.intro).toContain('backend systems');
		expect(getCopy('es').home.availability).toContain('Disponible');
		expect(getCopy('en').home.availability).toContain('Available');
	});

	it('describes the first-person AI-assisted workflow in both locales', () => {
		 expect(getCopy('es').howIWork.steps[0].description).toContain('Entiendo el problema');
		 expect(getCopy('en').howIWork.steps[0].description).toContain('I understand the problem');
		for (const locale of locales) {
			const workflow = getCopy(locale).howIWork;
			expect(workflow.steps).toHaveLength(5);
			expect(workflow.steps[2].description).toContain(locale === 'es' ? 'agente' : 'agent');
			expect(workflow.steps[3].description).toContain(locale === 'es' ? 'reviso' : 'review');
			expect(workflow.steps[4].description).toContain('Gentle');
		}
		expect(getCopy('es').howIWork.judgment).not.toContain('Franco sigue siendo responsable');
		expect(getCopy('en').howIWork.judgment).not.toContain('Franco remains responsible');
	});

	it('projects stable records through complete English translations', () => {
		const localized = localizeProjects('en', projects);
		expect(localized).toHaveLength(projects.length);
		expect(localized[0]).toMatchObject({ slug: 'fezlink', title: 'Fezlink' });
		expect(localized[0].description).toContain('platform');
		expect(localized[2].coverImage?.src).toBe(projects[2].coverImage?.src);
	});

	it('localizes evidence-backed case studies without changing project identity', () => {
		const spanish = localizeProjects('es', projects);
		const english = localizeProjects('en', projects);

		expect(spanish[0].caseStudy?.architecture).toContain('RabbitMQ');
		expect(english[0].caseStudy?.architecture).toContain('RabbitMQ');
		expect(english[0].caseStudy?.validation).toBeUndefined();
		expect(english[2].caseStudy?.architecture).toContain('vJoy');
		expect(english.map(({ slug }) => slug)).toEqual(projects.map(({ slug }) => slug));
	});

	it('projects every portfolio dataset without changing identity or order', () => {
		expect(soldProducts.map(({ slug }) => slug)).toEqual(['saascomercio']);
		 expect(localizeExperience('en', experience).map((item) => item.company)).toEqual(['Freelance', 'Canal 5 (Delco Digital)', 'Freelance']);
		expect(localizeCertifications('en', certifications)[1].name).toBe('Introduction to AI development');
		expect(localizeSkills('en', skillGroups)[1].title).toBe('Backend / Infrastructure');
		expect(localizeSkills('en', skillGroups)[3]).toEqual({ title: 'Systems / Embedded', items: ['C++', 'C# / .NET', 'ESP32', 'Arduino', 'Networking'] });
		expect(localizeSoldProducts('en', soldProducts)[0].status).toBe('Private project');
		expect(localizeSoldProducts('en', soldProducts)[0].gallery?.[0].src).toBe(soldProducts[0].gallery?.[0].src);
	});

	it('renders the localized AI agents section on the full About page', async () => {
		const [spanish, english] = await Promise.all([
			renderAstro(LocalizedPage, { props: { locale: 'es', pageId: 'about' } }),
			renderAstro(LocalizedPage, { props: { locale: 'en', pageId: 'about' } }),
		]);

		expect(spanish.querySelector('#agentes-ia')?.textContent).toContain('Agentes de IA');
		expect(english.querySelector('#agentes-ia')?.textContent).toContain('AI agents');
		for (const fragment of [spanish, english]) {
			expect(fragment.querySelector('#agentes-ia')?.textContent).toContain('Claude');
			expect(fragment.querySelector('#agentes-ia')?.textContent).toContain('OpenCode');
			expect(fragment.querySelector('#agentes-ia .brandIcon')).not.toBeNull();
			expect(fragment.querySelector('#agentes-ia .agent-mark')?.textContent).toBe('AI');
		}
	});

	it('keeps the home section structure shared across locales', () => {
		const home = readFileSync(join(process.cwd(), 'src/components/HomePage.astro'), 'utf8');
		for (const id of ['proyectos', 'producto-comercial', 'experiencia', 'acerca', 'como-trabajo', 'certificaciones', 'contacto']) {
			expect(home).toContain(`id="${id}"`);
		}
		expect(home).toContain('featuredProjects.map');
		expect(home.indexOf('id="proyectos"')).toBeLessThan(home.indexOf('id="producto-comercial"'));
		expect(home).toContain('ProjectCard project={project} locale={locale}');
		expect(home).toContain('GitHubProfileCard locale={locale}');
	});

	it('routes every locale through the shared page component with explicit page identity', () => {
		const sharedView = readFileSync(join(process.cwd(), 'src/views/LocalizedPage.astro'), 'utf8');
		const routeFiles = [
			['src/pages/index.astro', 'home'],
			['src/pages/proyectos.astro', 'projects'],
			['src/pages/experiencia.astro', 'experience'],
			['src/pages/acerca.astro', 'about'],
			['src/pages/certificaciones.astro', 'certifications'],
			['src/pages/contacto.astro', 'contact'],
			['src/pages/en/index.astro', 'home'],
			['src/pages/en/projects.astro', 'projects'],
			['src/pages/en/experience.astro', 'experience'],
			['src/pages/en/about.astro', 'about'],
			['src/pages/en/certifications.astro', 'certifications'],
			['src/pages/en/contact.astro', 'contact'],
		] as const;

		for (const [file, page] of routeFiles) {
			const route = readFileSync(join(process.cwd(), file), 'utf8');
			expect(route).toContain('LocalizedPage');
			expect(route).toContain(`pageId="${page}"`);
		}
		expect(sharedView).toContain('id="proyectos"');
		expect(sharedView).toContain('class="grid list"');
		expect(sharedView).toContain('class="grid sold-list"');
		expect(sharedView).toContain('id="productos-comerciales"');
		expect(sharedView.indexOf('id="proyectos"')).toBeLessThan(sharedView.indexOf('id="productos-comerciales"'));
		expect(sharedView).toContain('id="experiencia"');
		expect(sharedView).toContain('id="acerca"');
		expect(sharedView).toContain('id="certificaciones"');
		expect(sharedView).toContain('id="contacto"');
		expect(sharedView).toContain('<aside class="card aside" data-reveal>');
	});

	it('renders identical home structure and image sources for both locales', async () => {
		const [spanish, english] = await Promise.all([
			renderAstro(HomePage, { props: { locale: 'es' } }),
			renderAstro(HomePage, { props: { locale: 'en' } }),
		]);
		const structure = (fragment: DocumentFragment) => ({
			sections: Array.from(fragment.querySelectorAll('section[id]')).map((section) => section.id),
			projectCards: fragment.querySelectorAll('.project').length,
			workflow: fragment.querySelectorAll('[data-how-i-work]').length,
			githubCards: fragment.querySelectorAll('.githubProfile').length,
			certifications: fragment.querySelectorAll('.certs .badge').length,
			images: Array.from(fragment.querySelectorAll('img')).map((image) => image.getAttribute('src')),
		});

		expect(structure(english)).toEqual(structure(spanish));
		expect(structure(spanish).sections.indexOf('proyectos')).toBeLessThan(structure(spanish).sections.indexOf('producto-comercial'));
		for (const fragment of [spanish, english]) {
			const featuredTitles = Array.from(fragment.querySelectorAll('#proyectos .project h3')).map((title) => title.textContent?.trim());
			expect(featuredTitles).toEqual(['FezTime', 'Calistapp', 'Fezlink']);
		}
	});
});
