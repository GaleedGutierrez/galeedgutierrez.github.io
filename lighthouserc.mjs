import { lighthouse } from '@galeedgutierrez/frontend-config/lighthouse';

// The 404 is noindex, so only the indexable pages assert SEO and is-crawlable.
export default lighthouse({
	paths: ['/', '/proyectos/', '/404.html'],
});
