import type { Response } from "express";

// Un proxy coupe une connexion restée muette trop longtemps : un commentaire l'entretient.
const HEARTBEAT_MS = 25_000;
const MAX_CLIENTS = 2000;

/**
 * Prévient en direct les navigateurs ouverts sur le site qu'un contenu vient de changer
 * (Server-Sent Events). Les abonnés sont gardés en mémoire : un seul processus serveur est supposé.
 */
export class ContentChangeBroadcaster {
  private readonly clients = new Set<Response>();
  private heartbeat: NodeJS.Timeout | undefined;

  /** Garde la réponse ouverte pour y écrire les prochains changements. Renvoie `false` si le serveur est saturé. */
  subscribe(res: Response): boolean {
    if (this.clients.size >= MAX_CLIENTS) return false;

    res.writeHead(200, {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      // Demande à nginx de transmettre chaque message sans le mettre en tampon.
      "X-Accel-Buffering": "no",
    });
    // Délai avant que le navigateur se reconnecte après une coupure.
    res.write("retry: 5000\n\n");

    this.clients.add(res);
    res.on("close", () => this.remove(res));
    this.heartbeat ??= setInterval(() => this.write(": ping\n\n"), HEARTBEAT_MS).unref();
    return true;
  }

  notify(): void {
    this.write("event: content-changed\ndata: {}\n\n");
  }

  /** Ferme toutes les connexions, pour que le serveur puisse s'arrêter. */
  close(): void {
    for (const res of [...this.clients]) res.end();
  }

  private write(message: string): void {
    for (const res of this.clients) res.write(message);
  }

  private remove(res: Response): void {
    this.clients.delete(res);
    if (this.clients.size === 0) {
      clearInterval(this.heartbeat);
      this.heartbeat = undefined;
    }
  }
}
