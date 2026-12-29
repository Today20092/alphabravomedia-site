// Amazon sizes its pictures by name. 600 pixels is enough for every place the site shows one.
export const gearPicture = (url: string) => url.replace(/_SL\d+_/, "_SL600_");
/** A category as a heading or filter: "Lens" becomes "Lenses". */
export const gearGroup = (category: string) =>
  ({ Camera: "Cameras", Lens: "Lenses" })[category] ?? category;
export const gearCategories = ["Camera", "Lens", "Lights", "Audio", "Accessories"];
