import { postcssConfig } from '@galeedgutierrez/frontend-config/postcss';

// Full-width portfolio: fluid sizes grow from a 360px phone to a 1440px
// desktop.
export default postcssConfig({ utopia: { minWidth: 360, maxWidth: 1440 } });
