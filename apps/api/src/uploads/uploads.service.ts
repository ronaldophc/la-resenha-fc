import {
  Injectable,
  Logger,
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { v2 as cloudinary } from 'cloudinary';

/**
 * Pasta padrão no Cloudinary quando CLOUDINARY_FOLDER não é definida.
 * Genérica de propósito: o mesmo código atende vários clubes. Cada instalação
 * deve definir CLOUDINARY_FOLDER com um nome próprio para isolar seus arquivos.
 */
export const DEFAULT_CLOUDINARY_FOLDER = 'club-site';

@Injectable()
export class UploadsService {
  private readonly logger = new Logger(UploadsService.name);
  private configured = false;
  /** Pasta do Cloudinary onde as imagens deste projeto são salvas. */
  private readonly folder: string;

  constructor(private readonly config: ConfigService) {
    const cloudName = this.config.get<string>('CLOUDINARY_CLOUD_NAME');
    const apiKey = this.config.get<string>('CLOUDINARY_API_KEY');
    const apiSecret = this.config.get<string>('CLOUDINARY_API_SECRET');
    // Isola os arquivos desta instalação numa pasta própria (a conta pode ser
    // compartilhada com outros sistemas). Configurável via CLOUDINARY_FOLDER.
    this.folder =
      this.config.get<string>('CLOUDINARY_FOLDER') || DEFAULT_CLOUDINARY_FOLDER;

    if (cloudName && apiKey && apiSecret) {
      cloudinary.config({
        cloud_name: cloudName,
        api_key: apiKey,
        api_secret: apiSecret,
        secure: true,
      });
      this.configured = true;
      // Só o cloud_name é público; chave e segredo nunca vão para o log.
      this.logger.log(`Cloudinary configurado (cloud: ${cloudName}, pasta: ${this.folder})`);
    } else {
      const missing = [
        !cloudName && 'CLOUDINARY_CLOUD_NAME',
        !apiKey && 'CLOUDINARY_API_KEY',
        !apiSecret && 'CLOUDINARY_API_SECRET',
      ].filter(Boolean);
      this.logger.warn(
        `Upload de imagens desativado — variáveis ausentes: ${missing.join(', ')}. ` +
          `O .env é lido a partir do diretório de execução (cwd: ${process.cwd()}).`,
      );
    }
  }

  /** Envia o buffer da imagem ao Cloudinary e retorna a URL segura (https). */
  async upload(file: Express.Multer.File): Promise<{ url: string }> {
    if (!this.configured) {
      throw new InternalServerErrorException(
        'Upload de imagens não configurado no servidor (credenciais do Cloudinary ausentes).',
      );
    }
    if (!file) {
      throw new BadRequestException('Nenhum arquivo enviado.');
    }
    if (!file.mimetype?.startsWith('image/')) {
      throw new BadRequestException('O arquivo enviado não é uma imagem.');
    }

    try {
      const result = await new Promise<any>((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          { folder: this.folder, resource_type: 'image' },
          (error, uploaded) => (error ? reject(error) : resolve(uploaded)),
        );
        stream.end(file.buffer);
      });
      return { url: result.secure_url };
    } catch (error: any) {
      // O erro do Cloudinary era descartado, então "credencial inválida",
      // "arquivo grande" e "sem rede" viravam a mesma mensagem genérica.
      // Registra a causa no servidor (sem expor chave/segredo).
      const detail = error?.message || error?.error?.message || 'erro desconhecido';
      const status = error?.http_code ? ` (http_code ${error.http_code})` : '';
      this.logger.error(`Falha no upload para o Cloudinary${status}: ${detail}`);
      throw new InternalServerErrorException('Falha ao enviar a imagem. Tente novamente.');
    }
  }
}
