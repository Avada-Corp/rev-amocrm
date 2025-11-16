import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { ConfigModule } from '@nestjs/config';
import { AmoCrmModule } from './amo-crm/amo-crm.module';
import { DbModule } from './db/db.module';

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true }), DbModule, AmoCrmModule],
  controllers: [AppController],
  providers: [],
})
export class AppModule {}
