/** Source de trafic d'après Google Analytics 4 (« google / organic », « (direct) / (none) »…). */
export interface AudienceSource {
  source: string;
  /** Sessions attribuées à cette source sur la période. */
  visits: number;
}

/** Rapport d'audience sur les derniers jours, tel qu'affiché au tableau de bord. */
export interface AudienceReport {
  /** Sessions (visites) sur la période. */
  visits: number;
  /** Pages vues (screenPageViews) sur la période. */
  pageViews: number;
  /** Principales sources de trafic, de la plus importante à la moins importante. */
  sources: AudienceSource[];
}
