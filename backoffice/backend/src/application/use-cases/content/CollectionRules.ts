import { intakePhase, type Intake, type IntakePhase } from "../../../domain/entities/intakes/Intake.js";
import { isJobOfferOpen, type JobOffer } from "../../../domain/entities/jobs/JobOffer.js";
import { isPromotionLive, type Promotion } from "../../../domain/entities/promotions/Promotion.js";
import type {
  IntakeRepository,
  JobOfferRepository,
  PromotionRepository,
} from "../../../domain/repositories/content/ContentRepositories.js";

// Règles propres à certaines collections : ce que le site public affiche dépend de la date du jour.

export type IntakeWithPhase = Intake & { phase: IntakePhase };

/** Site public : rentrées publiées dont les candidatures sont ouvertes ou à venir, avec leur phase. */
export class ListCurrentIntakesUseCase {
  private readonly intakes: IntakeRepository;

  constructor(intakes: IntakeRepository) {
    this.intakes = intakes;
  }

  async execute(now = new Date()): Promise<IntakeWithPhase[]> {
    const published = await this.intakes.findPublished();
    return published
      .map((intake) => ({ ...intake, phase: intakePhase(intake, now) }))
      .filter((intake) => intake.phase !== "closed");
  }
}

/** Site public : offres d'emploi publiées dont la date limite n'est pas passée. */
export class ListOpenJobOffersUseCase {
  private readonly offers: JobOfferRepository;

  constructor(offers: JobOfferRepository) {
    this.offers = offers;
  }

  async execute(now = new Date()): Promise<JobOffer[]> {
    return (await this.offers.findPublished()).filter((offer) => isJobOfferOpen(offer, now));
  }
}

/** Site public : pop-up et diapositives publiés et dans leur fenêtre de diffusion. */
export class ListLivePromotionsUseCase {
  private readonly promotions: PromotionRepository;

  constructor(promotions: PromotionRepository) {
    this.promotions = promotions;
  }

  async execute(now = new Date()): Promise<Promotion[]> {
    return (await this.promotions.findPublished()).filter((promotion) => isPromotionLive(promotion, now));
  }
}
