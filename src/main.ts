import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import {
  BadRequestException,
  HttpStatus,
  ValidationPipe,
} from '@nestjs/common';
import { NestExpressApplication } from '@nestjs/platform-express';
import helmet from 'helmet';
const port = Number(process.env.PORT ?? 3000);

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  app.enableCors({
    origin: true,
    credentials: true,
  });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: false,
      exceptionFactory: (errors) => {
        const formattedErrors = Object.fromEntries(
          errors.map((err) => [
            err.property,
            err.constraints ? Object.values(err.constraints) : [],
          ]),
        );
        return new BadRequestException({
          message: 'Validation Error',
          statusCode: HttpStatus.BAD_REQUEST,
          errors: formattedErrors,
        });
      },
    }),
  );
  app.use(helmet());
  app.set('trust proxy', 'loopback');
  await app.listen(port, () => {
    console.log('server is running ' + port);
  });
}
bootstrap();
