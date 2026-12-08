// Spanish UI copy. Every string a visitor reads lives here, so adding English
// is a new dictionary with this same shape (see src/i18n/index.ts). Project,
// study and technology names come from @galeedgutierrez/shared-assets.
export const es = {
	meta: {
		lang: 'es',
		ogLocale: 'es_AR',
		homeTitle:
			'Galeed Gutierrez · Desarrollador frontend en Jujuy, Argentina',
		homeDescription:
			'Galeed Gutierrez, desarrollador frontend en Jujuy, Argentina. Construyo sitios y aplicaciones web con Astro, React y TypeScript que cargan rápido y son accesibles.',
		projectsTitle: 'Proyectos de desarrollo frontend · Galeed Gutierrez',
		projectsDescription:
			'Trabajo freelance, aportes open source y proyectos de Galeed Gutierrez, desarrollador frontend con React y TypeScript.',
		notFoundTitle: 'Página no encontrada · Galeed Gutierrez',
	},
	a11y: {
		skipLink: 'Saltar al contenido',
		mainNav: 'Navegación principal',
		themeToDark: 'Cambiar a tema oscuro',
		themeToLight: 'Cambiar a tema claro',
		opensInNewTab: '(se abre en una pestaña nueva)',
		portraitAlt: 'Retrato de Galeed Gutierrez',
		screenshotAlt: 'Captura de',
	},
	nav: {
		home: 'Inicio',
		projects: 'Proyectos',
		services: 'Servicios',
		about: 'Sobre mí',
		contact: 'Contacto',
	},
	hero: {
		name: 'Galeed',
		statement:
			'Construyo sitios y aplicaciones web que cargan rápido y se pueden usar sin mouse.',
	},
	about: {
		heading: 'Sobre mí',
		lead: 'Soy Galeed Gutierrez, desarrollador frontend en Jujuy, Argentina.',
		body: [
			'Empiezo cada proyecto con HTML semántico, CSS y TypeScript, y sumo React o Astro cuando la interfaz lo necesita.',
			'Me importa que lo que entrego cargue rápido y se pueda usar con teclado y lector de pantalla. Construí este sitio desde cero con ese criterio, y cada cambio pasa por pruebas automáticas de accesibilidad y rendimiento antes de publicarse.',
		],
		studiesHeading: 'Formación',
		inProgress: 'En curso',
		graduated: 'Egresado',
	},
	work: {
		heading: 'Proyectos',
		seeAll: 'Ver todos los proyectos',
	},
	// One entry per ProjectKind: the label on project pages, and the section
	// of /proyectos. `lang` marks a label read in another language.
	kinds: {
		freelance: {
			label: 'Freelance',
			lang: undefined,
			intro: 'Trabajo para clientes, contado como caso: qué necesitaban, qué construí y qué aprendí.',
		},
		'open-source': {
			label: 'Open source',
			lang: 'en',
			intro: 'Aportes a proyectos de otras personas, revisados y aceptados por quienes los mantienen.',
		},
		personal: {
			label: 'Laboratorio',
			lang: undefined,
			intro: 'Lo que construí para aprender, en cursos de Platzi, Alura y Codely y en la facultad.',
		},
	},
	stack: {
		label: 'Tecnologías con las que trabajo',
	},
	services: {
		heading: 'Servicios',
		items: [
			{
				title: 'Sitios y landing pages',
				description:
					'Sitios de contenido y páginas de producto en Astro, o en HTML y CSS cuando no hace falta más. Cargan rápido también con datos móviles.',
			},
			{
				title: 'Aplicaciones web',
				description:
					'Paneles, formularios y herramientas en React y TypeScript. Si hace falta un servidor, lo sumo con Node y Express, como en el YouTube Downloader que construí para un cliente.',
			},
			{
				title: 'Diseño a código',
				description:
					'Paso tu diseño de Figma a código que respeta cada espaciado y tipografía, del celular al escritorio.',
			},
			{
				title: 'Performance y accesibilidad',
				description:
					'Reviso tu sitio actual, te entrego la lista de problemas de velocidad, accesibilidad (WCAG) y SEO técnico, y los corrijo, como hice con la carga de fuentes en la web de La Velada del Año, un cambio que aceptó midudev.',
			},
		],
	},
	contact: {
		heading: 'Hablemos',
		lead: 'Escribime con lo que necesitás construir o con tu búsqueda de frontend. Respondo en menos de 48 horas hábiles, desde Jujuy, Argentina (UTC−3).',
	},
	footer: {
		credit: 'Diseño y desarrollo de Galeed Gutierrez.',
		backToTop: 'Volver arriba',
	},
	projects: {
		heading: 'Proyectos',
		intro: 'Lo que hice para clientes, lo que aporté a proyectos abiertos y lo que construí para aprender.',
		archiveHeading: 'Archivo',
		viewProject: 'Ver proyecto',
	},
	project: {
		back: 'Todos los proyectos',
		liveSite: 'Ver sitio',
		repository: 'Ver código',
		private: 'Proyecto privado: el código y el sitio no son públicos.',
		context: 'Contexto',
		role: 'Rol',
		date: 'Fecha',
		technologies: 'Tecnologías',
		pullRequest: 'Ver PR',
		contributions: 'Aporte',
		challenges: 'Desafíos',
		solutions: 'Soluciones',
		results: 'Resultados',
		lessons: 'Aprendizajes',
		testimonial: 'Testimonio',
		// Joins a lab project's stack to its course in the meta description.
		madeWith: 'con',
		testimonials: 'Testimonios',
		// Quotation marks around a client's words, as this language writes them.
		quoteOpen: '“',
		quoteClose: '”',
		next: 'Siguiente proyecto',
	},
	// Headings and labels of /llms.txt, the Markdown summary for AI answer
	// engines.
	llms: {
		technologies: 'Tecnologías',
		profile: 'Perfil y contacto',
		portfolio: 'Portfolio',
		email: 'Email',
		freelance: 'Trabajo freelance',
		openSource: 'Open source',
		personal: 'Laboratorio: proyectos de cursos y de la facultad',
		platzi: 'Certificados de Platzi',
	},
	notFound: {
		heading: 'Página no encontrada',
		body: 'Esta dirección no existe o cambió de lugar.',
		cta: 'Volver al inicio',
	},
};
