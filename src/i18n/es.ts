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
		statement: 'Hago webs que se pueden leer sin entrecerrar los ojos.',
		// What the ink panel says in the statement's place as it sweeps over.
		role: 'Frontend Developer',
	},
	about: {
		heading: 'Sobre mí',
		// Lines set by hand: each one stands up on its own on first sight.
		lead: ['Soy Galeed Gutierrez,', 'frontend developer.'],
		body: [
			'Empecé de chico, apretando F12 sin querer. Curioseando en el inspector cambié un texto de Wikipedia y puse mi nombre. Me sentí un hacker hasta que recargué la página y volvió todo a la normalidad. Me quedé con las ganas de entender cómo funcionaba eso por detrás.',
			'Tengo astigmatismo y miopía, y aun con lentes hay webs que me cuesta leer: letras chicas, poco contraste, páginas que no te dejan hacer zoom. A mi viejo le pasa lo mismo. Por eso lo primero que reviso en cualquier proyecto es que se pueda leer, agrandar y usar con teclado.',
			'Trabajo con TypeScript, React y Astro. Este sitio lo hice desde cero, y cada cambio pasa por pruebas automáticas de accesibilidad y rendimiento antes de publicarse.',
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
			intro: 'Proyectos para clientes. En cada uno cuento qué necesitaban y cómo lo resolví.',
		},
		'open-source': {
			label: 'Open source',
			lang: 'en',
			intro: 'Mejoras que propuse a proyectos open source. En cada una cuento qué necesitaba el proyecto y cómo lo resolví.',
		},
		personal: {
			label: 'Laboratorio',
			lang: undefined,
			intro: 'Lo que construí para aprender en cursos y en la facultad.',
		},
	},
	stack: {
		label: 'Tecnologías con las que trabajo',
		pause: 'Pausar el movimiento de las tecnologías',
	},
	services: {
		heading: 'Servicios',
		items: [
			{
				title: 'Sitios y landing pages',
				description:
					'Sitios de contenido y páginas de producto pensados para que abran rápido también con datos móviles.',
			},
			{
				title: 'Aplicaciones web',
				description:
					'Paneles, formularios y herramientas. Para un DJ armé una app que guarda el historial de descargas y le pone nombre a cada archivo sola.',
			},
			{
				title: 'Diseño a código',
				description:
					'Me pasás el Figma y lo llevo a código, incluidos los tamaños de pantalla que el diseño no muestra.',
			},
			{
				title: 'Performance y accesibilidad',
				description:
					'Reviso tu sitio y te paso la lista de lo que lo hace lento, difícil de leer o difícil de encontrar en Google. Después lo corrijo. Mi primer aporte open source fue en la web de La Velada del Año: arreglé el salto de fuentes al cargar la página y midudev lo aceptó.',
			},
		],
	},
	contact: {
		heading: 'Hablemos',
		lead: 'Si tenés algo para construir, contame qué es. Si buscás frontend para tu equipo, también. Respondo en menos de 48 horas hábiles.',
	},
	footer: {
		credit: 'Diseño y desarrollo de Galeed Gutierrez.',
		backToTop: 'Volver arriba',
	},
	projects: {
		heading: 'Proyectos',
		intro: 'Todo lo que hice, desde trabajos para clientes hasta ejercicios que me ayudaron a formarme.',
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
