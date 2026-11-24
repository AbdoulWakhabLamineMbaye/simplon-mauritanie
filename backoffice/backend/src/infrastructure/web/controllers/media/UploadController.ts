import type { RequestHandler } from "express";
import type { UploadDocumentUseCase } from "../../../../application/use-cases/media/UploadDocumentUseCase.js";
import type { UploadImageUseCase } from "../../../../application/use-cases/media/UploadImageUseCase.js";
import type { UploadVideoUseCase } from "../../../../application/use-cases/media/UploadVideoUseCase.js";
import { invalidDocument, invalidImage, invalidVideo } from "../../../../domain/errors/DomainError.js";
import { toPublicMediaUrl } from "../../mediaUrls.js";

export class UploadController {
  private readonly uploadImage: UploadImageUseCase;
  private readonly uploadDocument: UploadDocumentUseCase;
  private readonly uploadVideo: UploadVideoUseCase;

  constructor(uploadImage: UploadImageUseCase, uploadDocument: UploadDocumentUseCase, uploadVideo: UploadVideoUseCase) {
    this.uploadImage = uploadImage;
    this.uploadDocument = uploadDocument;
    this.uploadVideo = uploadVideo;
  }

  // Le corps de la requête est le fichier lui-même (voir express.raw dans routes/media.route.ts).
  // S'il n'a pas été lu, c'est que le type annoncé n'était pas une image acceptée.
  image: RequestHandler = async (req, res) => {
    if (!Buffer.isBuffer(req.body)) throw invalidImage();

    const path = await this.uploadImage.execute(req.body);
    res.status(201).json({ url: toPublicMediaUrl(path) });
  };

  // Même principe pour un document : le corps n'est lu que si le type annoncé est un PDF.
  document: RequestHandler = async (req, res) => {
    if (!Buffer.isBuffer(req.body)) throw invalidDocument();

    const path = await this.uploadDocument.execute(req.body);
    res.status(201).json({ url: toPublicMediaUrl(path) });
  };

  // Même principe pour une vidéo : le corps n'est lu que si le type annoncé est MP4 ou WebM.
  video: RequestHandler = async (req, res) => {
    if (!Buffer.isBuffer(req.body)) throw invalidVideo();

    const path = await this.uploadVideo.execute(req.body);
    res.status(201).json({ url: toPublicMediaUrl(path) });
  };
}
