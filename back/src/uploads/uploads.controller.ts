import {
  Controller,
  FileTypeValidator,
  Get,
  MaxFileSizeValidator,
  Param,
  ParseFilePipe,
  Post,
  Res,
  StreamableFile,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiConsumes, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Public } from '../auth/decorators/public.decorator';
import { User } from '../users/entities/user.entity';
import { UploadResultDto } from './dto/upload-result.dto';
import { type IncomingFile, UploadsService } from './uploads.service';

const MAX_SIZE = 5 * 1024 * 1024; // 5 MB

@ApiTags('uploads')
@Controller('uploads')
export class UploadsController {
  constructor(private readonly uploadsService: UploadsService) {}

  @Post()
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: MAX_SIZE } }))
  async upload(
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({
            maxSize: MAX_SIZE,
            message: 'A imagem deve ter no máximo 5 MB',
          }),
          new FileTypeValidator({ fileType: /^image\/(jpeg|png|webp|gif)$/ }),
        ],
      }),
    )
    file: IncomingFile,
    @CurrentUser() user: User,
  ): Promise<UploadResultDto> {
    const upload = await this.uploadsService.create(file, user.id);
    return {
      id: upload.id,
      url: this.uploadsService.url(upload),
      mimeType: upload.mimeType,
      size: upload.size,
    };
  }

  @Public()
  @Get(':filename')
  async serve(
    @Param('filename') filename: string,
    @Res({ passthrough: true }) res: Response,
  ): Promise<StreamableFile> {
    const id = Number.parseInt(filename, 10);
    const upload = await this.uploadsService.findDataOrFail(id);
    res.set({
      'Content-Type': upload.mimeType,
      'Cache-Control': 'public, max-age=31536000, immutable',
    });
    return new StreamableFile(upload.data);
  }
}
