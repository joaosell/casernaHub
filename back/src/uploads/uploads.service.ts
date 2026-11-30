import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Upload } from './entities/upload.entity';

export const EXTENSION_BY_MIME: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
};

export interface IncomingFile {
  buffer: Buffer;
  mimetype: string;
  size: number;
}

@Injectable()
export class UploadsService {
  constructor(
    @InjectRepository(Upload)
    private readonly uploadsRepository: Repository<Upload>,
  ) {}

  async create(file: IncomingFile, userId: number | null): Promise<Upload> {
    const upload = this.uploadsRepository.create({
      data: file.buffer,
      mimeType: file.mimetype,
      size: file.size,
      userId,
    });
    return this.uploadsRepository.save(upload);
  }

  async findDataOrFail(id: number): Promise<Upload> {
    if (!Number.isInteger(id) || id <= 0) {
      throw new NotFoundException('Imagem não encontrada');
    }
    const upload = await this.uploadsRepository.findOne({
      where: { id },
      select: { id: true, mimeType: true, size: true, data: true },
    });
    if (!upload) {
      throw new NotFoundException('Imagem não encontrada');
    }
    return upload;
  }

  url(upload: Pick<Upload, 'id' | 'mimeType'>): string {
    const ext = EXTENSION_BY_MIME[upload.mimeType] ?? 'bin';
    return `/api/uploads/${upload.id}.${ext}`;
  }
}
