/** A category picture uploaded in the admin panel (Categories page). */
export type CategoryImage = {
  id: string;
  categorySlug: string;
  imageUrl: string;
  altText?: string;
  isActive: boolean;
};
