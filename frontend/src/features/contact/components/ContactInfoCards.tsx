import { type LucideIcon, Mail, MapPin, PhoneCall } from "lucide-react";
import type { ReactNode } from "react";

import { filled } from "@/lib/content";

export interface ContactDetails {
  address: string;
  phones: string[];
  email: string;
}

function InfoCard({
  icon: CardIcon,
  title,
  children,
}: {
  icon: LucideIcon;
  title: string;
  children: ReactNode;
}) {
  return (
    <li className="flex items-center gap-4 rounded-2xl bg-ice p-6 ring-1 ring-border/70 dark:bg-card">
      <span
        aria-hidden="true"
        className="flex size-14 shrink-0 items-center justify-center rounded-full bg-brand-accent text-white shadow-[0_10px_24px_-12px_rgba(228,0,70,0.8)]"
      >
        <CardIcon className="size-6" />
      </span>
      <div className="min-w-0">
        <p className="font-heading font-bold text-primary dark:text-foreground">{title}</p>
        <div className="mt-1 text-sm leading-6 text-muted-foreground">{children}</div>
      </div>
    </li>
  );
}

/** Adresse, téléphones et e-mail (réglages du site) : une carte par information renseignée. */
export function ContactInfoCards({ details }: { details: ContactDetails }) {
  const phones = details.phones.filter(filled);
  const cards = [
    filled(details.address) && (
      <InfoCard key="adresse" icon={MapPin} title="Adresse">
        {details.address}
      </InfoCard>
    ),
    phones.length > 0 && (
      <InfoCard
        key="telephones"
        icon={PhoneCall}
        title={phones.length > 1 ? "Téléphones" : "Téléphone"}
      >
        {phones.map((phone) => (
          <a
            key={phone}
            href={`tel:${phone.replace(/[^\d+]/g, "")}`}
            className="block hover:text-brand-accent hover:underline"
          >
            {phone}
          </a>
        ))}
      </InfoCard>
    ),
    filled(details.email) && (
      <InfoCard key="email" icon={Mail} title="Notre e-mail">
        <a
          href={`mailto:${details.email}`}
          className="break-all hover:text-brand-accent hover:underline"
        >
          {details.email}
        </a>
      </InfoCard>
    ),
  ].filter(Boolean);
  if (cards.length === 0) return null;

  return (
    <ul className="mx-auto mt-12 grid max-w-5xl gap-5 sm:grid-cols-2 lg:grid-cols-3 [&>li:only-child]:lg:col-start-2">
      {cards}
    </ul>
  );
}
