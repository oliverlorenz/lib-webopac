export type SearchField = {
  id: string;
  displayName: string;
};

export type SearchQuery = {
  category: string;
  term: string;
};

export type CatalogItem = {
  id: string;
  title: string;
  mediaType: string | undefined;
  details: string;
};
