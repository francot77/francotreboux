export const SITE = {
    name: 'Franco Treboux',
    role: 'Full-Stack Developer',
    location: 'Entre Ríos, Argentina',
    email: 'francotreboux@gmail.com',
    siteUrl: 'https://francotreboux.vercel.app/',
    description:
        'Full Stack Developer | React, Next.js, TypeScript, Node.js | Desarrollo web, APIs REST y aplicaciones SaaS.',
    social: {
        linkedin: 'https://www.linkedin.com/in/franco-treboux/',
        github: 'https://github.com/francot77',
        x: '',
    },
} as const;

export type Site = typeof SITE;

