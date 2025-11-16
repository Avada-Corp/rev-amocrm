import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

const PORT = 5467;

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  await app.listen(PORT);
}
bootstrap();
