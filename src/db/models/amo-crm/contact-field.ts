import { Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { LeadField } from './lead-field';

export type ContactFieldDocument = ContactField & Document;

@Schema()
export class ContactField extends LeadField {}

export const ContactFieldSchema = SchemaFactory.createForClass(ContactField);
