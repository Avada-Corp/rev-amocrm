import { Module } from '@nestjs/common';
import { Global } from '@nestjs/common/decorators/modules/global.decorator';
import { MongooseModule } from '@nestjs/mongoose';
import { DB_CONFIG } from './db.config';
import { Pipeline, PipelineSchema } from './models/amo-crm/pipeline';
import { Status, StatusSchema } from './models/amo-crm/status';
import { LeadField, LeadFieldSchema } from './models/amo-crm/lead-field';
import {
  ContactField,
  ContactFieldSchema,
} from './models/amo-crm/contact-field';
import { AmoCrmDbService } from './services/amo-crm-db.service';

@Global()
@Module({
  imports: [
    MongooseModule.forRoot(DB_CONFIG.uri, { dbName: DB_CONFIG.name }),
    MongooseModule.forFeature([
      { name: Pipeline.name, schema: PipelineSchema },
      { name: Status.name, schema: StatusSchema },
      { name: LeadField.name, schema: LeadFieldSchema },
      { name: ContactField.name, schema: ContactFieldSchema },
    ]),
  ],
  providers: [AmoCrmDbService],
  exports: [AmoCrmDbService],
})
export class DbModule {}
