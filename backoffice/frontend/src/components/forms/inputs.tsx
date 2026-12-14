import {
  ArrowDown,
  ArrowUp,
  FileText,
  ImagePlus,
  Loader2,
  Plus,
  Trash2,
  Upload,
  Video,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { errorMessage, uploadFile } from "@/lib/api/client";
import { move } from "./input-utils";

// Champs composés du back-office : envoi de fichiers, galeries, listes de textes, corps d'article.

const MAX_IMAGE_BYTES = 20 * 1024 * 1024;

export function ReorderButtons({
  index,
  count,
  onMove,
}: {
  index: number;
  count: number;
  onMove: (to: number) => void;
}) {
  return (
    <>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        disabled={index === 0}
        onClick={() => onMove(index - 1)}
        aria-label="Monter"
      >
        <ArrowUp className="size-4" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        disabled={index === count - 1}
        onClick={() => onMove(index + 1)}
        aria-label="Descendre"
      >
        <ArrowDown className="size-4" />
      </Button>
    </>
  );
}

function useUpload(kind: "images" | "documents" | "videos") {
  const [uploading, setUploading] = useState(false);
  async function upload(file: File): Promise<string | null> {
    if (kind === "images" && file.size > MAX_IMAGE_BYTES) {
      toast.error("L’image dépasse 20 Mo : réduisez-la avant de l’envoyer.");
      return null;
    }
    setUploading(true);
    try {
      return await uploadFile(kind, file);
    } catch (cause) {
      toast.error(errorMessage(cause));
      return null;
    } finally {
      setUploading(false);
    }
  }
  return { uploading, upload };
}

const ACCEPT = {
  images: "image/jpeg,image/png,image/webp",
  documents: "application/pdf",
  videos: "video/mp4,video/webm",
} as const;

/** Fichier unique (image, PDF ou vidéo) : envoi, aperçu, retrait. Une vidéo peut aussi être un lien YouTube. */
export function MediaInput({
  id,
  kind,
  value,
  onChange,
  invalid = false,
  describedBy,
}: {
  id: string;
  kind: "images" | "documents" | "videos";
  value: string;
  onChange: (value: string) => void;
  invalid?: boolean;
  describedBy?: string | undefined;
}) {
  const { uploading, upload } = useUpload(kind);
  return (
    <div className="space-y-3">
      {value && kind === "images" && (
        <img
          src={value}
          alt=""
          className="h-40 w-auto max-w-full rounded-xl border border-border object-cover"
        />
      )}
      {value && kind !== "images" && (
        <a
          href={value}
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-2 text-sm font-medium text-primary underline dark:text-brand-green"
        >
          {kind === "documents" ? <FileText className="size-4" /> : <Video className="size-4" />}
          {value.split("/").pop()}
        </a>
      )}
      {kind === "videos" && (
        <Input
          id={id}
          value={value}
          placeholder="https://www.youtube.com/watch?v=…"
          onChange={(event) => onChange(event.target.value)}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
        />
      )}
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" size="sm" asChild disabled={uploading}>
          <label className="cursor-pointer">
            {uploading ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Upload className="size-4" />
            )}
            {value ? "Remplacer" : "Envoyer un fichier"}
            <input
              id={kind === "videos" ? undefined : id}
              type="file"
              accept={ACCEPT[kind]}
              aria-invalid={invalid || undefined}
              aria-describedby={describedBy}
              className="sr-only"
              onChange={async (event) => {
                const file = event.target.files?.[0];
                event.target.value = "";
                if (!file) return;
                const url = await upload(file);
                if (url) onChange(url);
              }}
            />
          </label>
        </Button>
        {value && (
          <Button type="button" variant="ghost" size="sm" onClick={() => onChange("")}>
            <Trash2 className="size-4" /> Retirer
          </Button>
        )}
      </div>
    </div>
  );
}

/** Galerie : plusieurs images, envoyées en une fois, réordonnables. */
export function ImagesInput({
  value,
  onChange,
  max,
}: {
  value: string[];
  onChange: (value: string[]) => void;
  max: number;
}) {
  const { uploading, upload } = useUpload("images");
  return (
    <div className="space-y-3">
      {value.length > 0 && (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {value.map((url, index) => (
            <li
              key={url}
              className="group relative overflow-hidden rounded-xl border border-border"
            >
              <img src={url} alt="" className="aspect-square w-full object-cover" />
              <div className="absolute inset-x-0 bottom-0 flex justify-between bg-black/60 p-1 opacity-0 transition group-hover:opacity-100 group-focus-within:opacity-100">
                <div className="flex text-white [&_button]:text-white">
                  <ReorderButtons
                    index={index}
                    count={value.length}
                    onMove={(to) => onChange(move(value, index, to))}
                  />
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="text-white"
                  aria-label="Retirer la photo"
                  onClick={() => onChange(value.filter((_, i) => i !== index))}
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {value.length < max && (
        <Button type="button" variant="outline" size="sm" asChild disabled={uploading}>
          <label className="cursor-pointer">
            {uploading ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <ImagePlus className="size-4" />
            )}
            Ajouter des photos ({value.length}/{max})
            <input
              type="file"
              multiple
              accept={ACCEPT.images}
              className="sr-only"
              onChange={async (event) => {
                const files = [...(event.target.files ?? [])].slice(0, max - value.length);
                event.target.value = "";
                const urls: string[] = [];
                for (const file of files) {
                  const url = await upload(file);
                  if (url) urls.push(url);
                }
                onChange([...value, ...urls]);
              }}
            />
          </label>
        </Button>
      )}
    </div>
  );
}

/** Liste de textes courts (compétences, objectifs…). */
export function StringsInput({
  value,
  onChange,
  max,
}: {
  value: string[];
  onChange: (value: string[]) => void;
  max: number;
}) {
  return (
    <div className="space-y-2">
      {value.map((item, index) => (
        <div key={index} className="flex items-center gap-1">
          <Input
            value={item}
            aria-label={`Élément ${index + 1}`}
            onChange={(event) =>
              onChange(value.map((current, i) => (i === index ? event.target.value : current)))
            }
          />
          <ReorderButtons
            index={index}
            count={value.length}
            onMove={(to) => onChange(move(value, index, to))}
          />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Retirer"
            onClick={() => onChange(value.filter((_, i) => i !== index))}
          >
            <Trash2 className="size-4" />
          </Button>
        </div>
      ))}
      {value.length < max && (
        <Button type="button" variant="outline" size="sm" onClick={() => onChange([...value, ""])}>
          <Plus className="size-4" /> Ajouter
        </Button>
      )}
    </div>
  );
}

type Block = { type: "paragraph"; lead: string; text: string } | { type: "list"; items: string[] };

/** Corps d'un article : paragraphes (avec accroche en gras) et listes à puces, sans HTML. */
export function RichBlocksInput({
  value,
  onChange,
}: {
  value: Block[];
  onChange: (value: Block[]) => void;
}) {
  const update = (index: number, block: Block) =>
    onChange(value.map((current, i) => (i === index ? block : current)));
  return (
    <div className="space-y-3">
      {value.map((block, index) => (
        <div key={index} className="rounded-xl border border-border bg-background p-4">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
              {block.type === "paragraph" ? "Paragraphe" : "Liste à puces"}
            </span>
            <div className="flex">
              <ReorderButtons
                index={index}
                count={value.length}
                onMove={(to) => onChange(move(value, index, to))}
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Retirer le bloc"
                onClick={() => onChange(value.filter((_, i) => i !== index))}
              >
                <Trash2 className="size-4" />
              </Button>
            </div>
          </div>
          {block.type === "paragraph" ? (
            <div className="space-y-2">
              <Input
                placeholder="Accroche en gras (facultative)"
                value={block.lead}
                onChange={(event) => update(index, { ...block, lead: event.target.value })}
              />
              <Textarea
                rows={4}
                placeholder="Texte"
                value={block.text}
                onChange={(event) => update(index, { ...block, text: event.target.value })}
              />
            </div>
          ) : (
            <StringsInput
              value={block.items}
              max={12}
              onChange={(items) => update(index, { ...block, items })}
            />
          )}
        </div>
      ))}
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onChange([...value, { type: "paragraph", lead: "", text: "" }])}
        >
          <Plus className="size-4" /> Paragraphe
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onChange([...value, { type: "list", items: [""] }])}
        >
          <Plus className="size-4" /> Liste à puces
        </Button>
      </div>
    </div>
  );
}
