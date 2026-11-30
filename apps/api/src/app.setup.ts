import { type INestApplication, VersioningType } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import { useJsonBodyParser } from './common/http/json-body-parser';
import { ProblemDetailsFilter } from './common/http/problem-details.filter';
import { REQUEST_ID_HEADER, requestIdMiddleware } from './common/http/request-id.middleware';
import { createValidationPipe } from './common/http/validation/validation.pipe';
import type { Env } from './config/env';

const API_PREFIX = 'api';

/**
 * Configuração HTTP compartilhada entre o servidor (main.ts) e os testes e2e,
 * para que os testes exercitem exatamente o mesmo pipeline de validação e erros.
 * A aplicação deve ser criada com `{ bodyParser: false }` (ver useJsonBodyParser).
 */
export function configureApp(app: INestApplication): void {
  const config = app.get<ConfigService<Env, true>>(ConfigService);

  app.use(requestIdMiddleware);
  app.use(helmet({ contentSecurityPolicy: false }));
  useJsonBodyParser(app);
  app.setGlobalPrefix(API_PREFIX, { exclude: ['health'] });
  app.enableVersioning({ type: VersioningType.URI, defaultVersion: '1' });
  app.useGlobalPipes(createValidationPipe());
  app.useGlobalFilters(new ProblemDetailsFilter());
  app.enableCors({
    origin: config.get('CORS_ORIGINS', { infer: true }),
    exposedHeaders: [REQUEST_ID_HEADER],
  });
  app.enableShutdownHooks();
}

export function setupSwagger(app: INestApplication): void {
  const document = SwaggerModule.createDocument(
    app,
    new DocumentBuilder()
      .setTitle('PetzIn API')
      .setDescription(
        'API de gestão de hospedagem do hotel PetzIn. Erros seguem o formato Problem Details ' +
          '(RFC 9457) com um campo `code` estável. Datas são dias de calendário (AAAA-MM-DD) e ' +
          'valores monetários são decimais em string.',
      )
      .setVersion('1.0')
      .build(),
  );
  SwaggerModule.setup('docs', app, document, { jsonDocumentUrl: 'docs/openapi.json' });
}
