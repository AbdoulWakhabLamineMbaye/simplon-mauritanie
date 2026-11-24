import type { ConsentChoices, CookieConsent } from "../../../domain/entities/consents/CookieConsent.js";
import type { PageRequest, Paginated } from "../../../domain/entities/shared/Pagination.js";
import type {
  CookieConsentRepository,
  CookieConsentStats,
} from "../../../domain/repositories/consents/CookieConsentRepository.js";

export interface RecordConsentInput {
  visitorId: string;
  choices: ConsentChoices;
  policyVersion: string;
}

/** Site public : enregistre le choix exprimé dans le bandeau cookies, comme preuve du consentement. */
export class RecordConsentUseCase {
  private readonly consents: CookieConsentRepository;

  constructor(consents: CookieConsentRepository) {
    this.consents = consents;
  }

  execute(input: RecordConsentInput): Promise<CookieConsent> {
    return this.consents.create(input);
  }
}

export class ListConsentsUseCase {
  private readonly consents: CookieConsentRepository;

  constructor(consents: CookieConsentRepository) {
    this.consents = consents;
  }

  execute(page: PageRequest): Promise<Paginated<CookieConsent>> {
    return this.consents.list(page);
  }
}

export class ConsentStatsUseCase {
  private readonly consents: CookieConsentRepository;

  constructor(consents: CookieConsentRepository) {
    this.consents = consents;
  }

  execute(): Promise<CookieConsentStats> {
    return this.consents.stats();
  }
}
