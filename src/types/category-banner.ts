/**
 * One banner image shown above a category's products on the homepage. Uploaded
 * in the admin panel; the storefront only reads it.
 */
export type CategoryBanner = {
  id: string;
  /** Category slug this banner belongs to, e.g. "cables". */
  categorySlug: string;
  imageUrl: string;
  /** Where the banner links. Empty means the category page. */
  targetUrl: string;
  altText?: string;
  isActive: boolean;
};
