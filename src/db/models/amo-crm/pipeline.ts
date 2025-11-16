import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type PipelineDocument = Pipeline & Document;

@Schema()
export class Pipeline {
  @Prop({ type: Number, required: true, unique: true })
  id: number;

  @Prop({ type: String, required: true })
  name: string;

  @Prop({ type: Boolean, required: true })
  is_main: boolean;
}

export const PipelineSchema = SchemaFactory.createForClass(Pipeline);
