import type { ArticleFields } from "../../entities/articles/Article.js";
import type { FaqFields } from "../../entities/faq/Faq.js";
import type { IntakeFields } from "../../entities/intakes/Intake.js";
import type { JobOfferFields } from "../../entities/jobs/JobOffer.js";
import type { AlbumFields } from "../../entities/media-library/Album.js";
import type { PressArticleFields } from "../../entities/media-library/PressArticle.js";
import type { PartnerFields } from "../../entities/partners/Partner.js";
import type { ProjectFields } from "../../entities/projects/Project.js";
import type { PromotionFields } from "../../entities/promotions/Promotion.js";
import type { TestimonialFields } from "../../entities/testimonials/Testimonial.js";
import type { TrainingFields } from "../../entities/trainings/Training.js";
import type { ContentRepository, SluggedContentRepository } from "../shared/ContentRepository.js";

// Ports de persistance des collections publiables. Ils reprennent le contrat commun de ContentRepository ;
// une collection qui a besoin d'une requête propre l'ajoute à son interface.

export interface TrainingRepository extends SluggedContentRepository<TrainingFields> {
  /** Nombre de formations rattachées à une catégorie : une catégorie utilisée ne peut pas être supprimée. */
  countByCategory(categoryId: string): Promise<number>;
}

export type IntakeRepository = ContentRepository<IntakeFields>;
export type ProjectRepository = SluggedContentRepository<ProjectFields>;
export type ArticleRepository = SluggedContentRepository<ArticleFields>;
export type TestimonialRepository = ContentRepository<TestimonialFields>;
export type PartnerRepository = ContentRepository<PartnerFields>;
export type AlbumRepository = ContentRepository<AlbumFields>;
export type PressArticleRepository = ContentRepository<PressArticleFields>;
export type FaqRepository = ContentRepository<FaqFields>;
export type JobOfferRepository = SluggedContentRepository<JobOfferFields>;
export type PromotionRepository = ContentRepository<PromotionFields>;
