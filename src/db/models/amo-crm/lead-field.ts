import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type LeadFieldDocument = LeadField & Document;

export interface EnumField {
  id: number;
  value: string;
}

@Schema()
export class LeadField {
  @Prop({ type: Number, required: true, unique: true })
  id: number;

  @Prop({ type: String, required: true })
  name: string;

  @Prop({ type: String, required: true })
  type: string;

  @Prop({ type: Boolean, required: true })
  is_api_only: boolean;

  @Prop({ type: [{ id: Number, value: String }] })
  enums: EnumField[];
}

export const LeadFieldSchema = SchemaFactory.createForClass(LeadField);
