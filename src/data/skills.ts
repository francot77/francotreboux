export type SkillGroup = {
	title: string;
	items: string[];
};

export const skillGroups: SkillGroup[] = [
	{
		title: 'Frontend',
		items: ['React', 'TypeScript', 'Next.js', 'CSS', 'JavaScript', 'HTML5', 'Tailwind CSS', 'Flutter', 'React Native'],
	},
	{
		title: 'Backend / Infra',
		items: ['Node.js', 'REST APIs', 'SQL', 'PostgreSQL', 'MongoDB', 'Supabase', 'RabbitMQ'],
	},
	{
		title: 'Tooling',
		items: ['Git', 'CI/CD', 'Vitest', 'Testing', 'Docker', 'Linux'],
	},
	{
		title: 'Systems / Embedded',
		items: ['C++', 'C# / .NET', 'ESP32', 'Arduino', 'Networking'],
	},
];
