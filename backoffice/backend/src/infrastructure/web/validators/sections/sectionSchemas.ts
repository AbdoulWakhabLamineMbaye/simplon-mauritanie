import { z } from "zod";
import type { ScalarField, SectionBlueprint, SectionField } from "../../../../domain/entities/sections/SectionCatalog.js";
import { documentPath, icon, imagePath, linkUrl, status, videoUrl } from "../shared/fields.js";

/**
 * Schéma Zod d'une section, déduit de son modèle dans le catalogue : la validation ne peut pas diverger du
 * formulaire du back-office, qui est construit à partir du même modèle. Un champ facultatif vide vaut "".
 */

function scalarSchema(field: ScalarField): z.ZodType {
  const optionalText = (schema: z.ZodType) => (field.required ? schema : schema.or(z.literal("")).default(""));

  switch (field.type) {
    case "text":
    case "textarea": {
      const base = z.string().trim().max(field.max);
      return field.required ? base.min(1) : base.default("");
    }
    case "url":
      return optionalText(linkUrl);
    case "image":
      return optionalText(imagePath);
    case "document":
      return optionalText(documentPath);
    case "video":
      return optionalText(videoUrl);
    case "icon":
      return optionalText(icon);
    case "select":
      return optionalText(z.enum(field.options.map((option) => option.value) as [string, ...string[]]));
    case "number": {
      const base = z.number().min(field.min).max(field.max);
      return field.required ? base : base.nullable().default(null);
    }
    case "boolean":
      return z.boolean().default(false);
  }
}

function fieldSchema(field: SectionField): z.ZodType {
  if (field.type !== "list") return scalarSchema(field);
  const item = z.strictObject(Object.fromEntries(field.fields.map((sub) => [sub.name, scalarSchema(sub)])));
  const items = z.array(item).max(field.max);
  return field.required ? items.min(1) : items.default([]);
}

const cache = new Map<SectionBlueprint, z.ZodType>();

/** Schéma du contenu d'une section (mis en cache : le catalogue ne change pas pendant l'exécution). */
export function sectionContentSchema(blueprint: SectionBlueprint): z.ZodType<Record<string, unknown>> {
  let schema = cache.get(blueprint);
  if (!schema) {
    schema = z.strictObject(Object.fromEntries(blueprint.fields.map((field) => [field.name, fieldSchema(field)])));
    cache.set(blueprint, schema);
  }
  return schema as z.ZodType<Record<string, unknown>>;
}

/** Corps de PUT /admin/pages/:page/sections/:key. */
export function saveSectionSchema(blueprint: SectionBlueprint) {
  return z.strictObject({ content: sectionContentSchema(blueprint), status });
}

export const pageIdSchema = z.string().regex(/^[a-z][a-zA-Z]{0,39}$/);
export const sectionKeySchema = z.string().regex(/^[a-z][a-zA-Z]{0,39}$/);
