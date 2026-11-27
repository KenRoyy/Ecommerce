const CATEGORY_SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function isValidCategorySlug(value: string): boolean {
  return CATEGORY_SLUG_PATTERN.test(value);
}
