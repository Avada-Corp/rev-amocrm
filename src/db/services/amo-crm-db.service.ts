import { Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Pipeline } from '../models/amo-crm/pipeline';
import { Status } from '../models/amo-crm/status';
import { LeadField } from '../models/amo-crm/lead-field';
import { ContactField } from '../models/amo-crm/contact-field';

type GetIdByNameFn = (name: string) => number;

@Injectable()
export class AmoCrmDbService implements OnApplicationBootstrap {
  public mainPipelineId: number;

  constructor(
    @InjectModel(Pipeline.name) private pipelineModel: Model<Pipeline>,
    @InjectModel(Status.name) private statusModel: Model<Status>,
    @InjectModel(LeadField.name) private leadFieldModel: Model<LeadField>,
    @InjectModel(ContactField.name)
    private contactFieldModel: Model<ContactField>,
  ) {}

  async onApplicationBootstrap() {
    const mainPipeline: Pipeline = await this.pipelineModel
      .findOne({ is_main: true })
      .lean();
    this.mainPipelineId = mainPipeline.id;
  }

  public async postPipelines(pipelines: Pipeline[]): Promise<void> {
    await this.pipelineModel.create(pipelines);
  }

  public async postStatuses(statuses: Status[]): Promise<void> {
    await this.statusModel.create(statuses);
  }

  public async postLeadsFields(fields: LeadField[]): Promise<void> {
    await this.leadFieldModel.create(fields);
  }

  public async postContactFields(fields: ContactField[]): Promise<void> {
    await this.contactFieldModel.create(fields);
  }

  private getNamesMapFn = <T extends { id: number; name: string }>(
    values: T[],
  ) => {
    const map = values.reduce((map, { id, name }) => {
      map[name] = id;
      return map;
    }, {});
    return (name: string) => map[name];
  };

  public async getContactFieldIdByNamesFn(
    names: string[],
  ): Promise<GetIdByNameFn> {
    const contactFields: ContactField[] = await this.contactFieldModel
      .find({ name: { $in: names } })
      .lean();

    return this.getNamesMapFn(contactFields);
  }

  public async getLeadFieldIdByNamesFn(
    names: string[],
  ): Promise<GetIdByNameFn> {
    const leadFields: LeadField[] = await this.leadFieldModel
      .find({ name: { $in: names } })
      .lean();

    return this.getNamesMapFn(leadFields);
  }

  public async getStatusIdByName(name: string): Promise<number | null> {
    const status: Status | null = await this.statusModel
      .findOne({ pipeline_id: this.mainPipelineId, name })
      .lean();

    return status?.id ?? null;
  }
}
