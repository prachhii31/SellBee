export type SubcategoryDTO = {
  _id: string;
  name: string;
  slug: string;
};

/** A main category with its sub-categories inside. */
export type CategoryDTO = {
  _id: string;
  name: string;
  slug: string;
  icon: string;
  children: SubcategoryDTO[];
};
