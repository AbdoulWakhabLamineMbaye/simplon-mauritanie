import type { Project } from "@/lib/api/types";
import { filled } from "@/lib/content";
import { formatDate } from "@/lib/format";

import { DetailBlock } from "./DetailBlock";

/**
 * « Informations du projet » : date de publication, période, lieu et partenaires, sur deux colonnes. Seuls les
 * champs renseignés s'affichent, et rien sans aucun d'eux.
 */
export function ProjectInfos({ project }: { project: Project }) {
  const infos = [
    {
      label: "Date de publication",
      value: project.publishedAt ? formatDate(project.publishedAt) : "",
    },
    { label: "Période", value: project.period },
    { label: "Lieu", value: project.location },
    { label: "Partenaires", value: project.partnerNames },
  ].filter((info) => filled(info.value));
  if (infos.length === 0) return null;

  return (
    <DetailBlock title="Informations du projet">
      <dl className="grid gap-5 sm:grid-cols-2">
        {infos.map((info) => (
          <div key={info.label}>
            <dt className="font-semibold text-primary dark:text-foreground">{info.label}</dt>
            <dd className="mt-1 text-muted-foreground">{info.value}</dd>
          </div>
        ))}
      </dl>
    </DetailBlock>
  );
}
