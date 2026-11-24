/** Famille de formations, servant de filtre sur la page « Formations » (Développement, Data, Design…). */
export interface TrainingCategory {
  id: string;
  name: string;
  /** Identifiant lisible, utilisé dans l'adresse du filtre (« ?categorie=developpement »). */
  slug: string;
  description: string;
  displayOrder: number;
  createdAt: Date;
  updatedAt: Date;
}
