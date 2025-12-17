import { normalize } from '../config';

export const normalizeStyleValues = (styleObj: any) => {
  // Guard against undefined or non-object inputs (can happen when widgetStyle is undefined)
  if (!styleObj || typeof styleObj !== 'object') return styleObj || {};

  if (!Object.keys(styleObj).length) return {};

  const normalizedStyle: { [key: string]: any } = {};

  for (const key in styleObj) {
    const value = styleObj[key];

    if (typeof value === 'number') {
      normalizedStyle[key] = normalize(value);
    } else if (typeof value === 'object' && value !== null) {
      normalizedStyle[key] = normalizeStyleValues(value);
    } else {
      normalizedStyle[key] = value;
    }
  }

  return normalizedStyle;
};
