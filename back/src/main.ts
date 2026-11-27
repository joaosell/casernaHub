import { Logger, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import cookieParser from 'cookie-parser';
import { AppModule } from './app.module';
import { validationPipeOptions } from './common/validation/field-errors';
import type { EnvironmentVariables } from './config/env.validation';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config =
    app.get<ConfigService<EnvironmentVariables, true>>(ConfigService);

  app.setGlobalPrefix('api');

  app.use(cookieParser());

  app.useGlobalPipes(new ValidationPipe(validationPipeOptions));

  app.enableCors({
    origin: config.get('CORS_ORIGIN', { infer: true }),
    credentials: true,
  });

  app.enableShutdownHooks();

  const swaggerConfig = new DocumentBuilder()
    .setTitle('CasernaHub API')
    .setDescription(
      'API REST do CasernaHub, fórum com tema militar.\n\n' +
        'Para testar rotas protegidas, faça login em `POST /api/auth/login`: ' +
        'o cookie de sessão é enviado automaticamente nas requisições seguintes.',
    )
    .setVersion('0.1.0')
    .build();
  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api/docs', app, document);

  const port = config.get('PORT', { infer: true });
  await app.listen(port);

  Logger.log(`API rodando em http://localhost:${port}/api`, 'Bootstrap');
  Logger.log(`Swagger em http://localhost:${port}/api/docs`, 'Bootstrap');
}

void bootstrap();
