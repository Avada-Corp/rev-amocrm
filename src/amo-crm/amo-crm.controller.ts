import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { AmoCrmService } from './amo-crm.service';
import { AmoCrmDbService } from 'src/db/services/amo-crm-db.service';
import { Status } from 'src/db/models/amo-crm/status';
import { ContactField } from 'src/db/models/amo-crm/contact-field';
import { LeadField } from 'src/db/models/amo-crm/lead-field';
import { ResponseData } from './types';

@Controller()
export class AmoCrmController {
  constructor(
    private readonly crm: AmoCrmService,
    private amoCrmDbService: AmoCrmDbService,
  ) {}

  @Get('statuses')
  async getStatuses(): Promise<Status[]> {
    return this.crm.getStatuses();
  }

  @Get('custom-fields')
  async getCustomFileds(): Promise<{
    contactFields: ContactField[];
    leadFields: LeadField[];
  }> {
    return this.crm.getCustomFields();
  }

  @Get('contacts')
  async getContacts(): Promise<{
    contactFields: ContactField[];
    leadFields: LeadField[];
  }> {
    return this.crm.getContacts();
  }

  @Get('contact/:id')
  async getContactById(@Param('id') id: number): Promise<any> {
    return this.crm.getContactById(id);
  }

  @Get('event/:id')
  async getEventById(@Param('id') id: number): Promise<any> {
    return this.crm.getEventById(id);
  }

  @Get('events/')
  async getEvents(): Promise<any> {
    return this.crm.getEvents();
  }

  @Get('lead/:id')
  async getLeadInfo(@Param('id') id: number): Promise<any> {
    return this.crm.getLeadInfo(id);
  }

  @Get('chatIdByElementId/:id')
  async chatIdByNoteId(@Param('id') id: number): Promise<any> {
    return this.crm.chatIdByElementId(id);
  }

  @Post('newTgUser')
  async newTgLead(
    @Body() tgDataDto: { chatId: string; username?: string; refLink?: string },
  ): Promise<{ status: boolean; leadId: number }> {
    return this.crm.newTgLead(tgDataDto);
  }

  @Patch('updateLeadStatusToApiAdded')
  async updateLeadStatusToApiAdded(
    @Body() statusDto: { id: number; exchanges: string[]; deposit: string },
  ): Promise<ResponseData> {
    return this.crm.updateLeadToApiAdded(statusDto);
  }

  @Patch('updateLeadStatusToLeadLinked')
  async updateLeadStatusToLeadLinked(
    @Body() statusDto: { id: number },
  ): Promise<ResponseData> {
    const statusId =
      await this.amoCrmDbService.getStatusIdByName('Клиент подключен');

    return this.crm.updateLeadStatus(statusDto.id, statusId);
  }

  @Patch('updateLeadStatusToLeadStopped')
  async updateLeadStatusToLeadStopped(
    @Body() statusDto: { id: number },
  ): Promise<ResponseData> {
    const statusId =
      await this.amoCrmDbService.getStatusIdByName('Добавлен API');

    return this.crm.updateLeadStatus(statusDto.id, statusId);
  }

  @Patch('updateLeadStatusToClosed')
  async updateLeadStatusToClosed(
    @Body() statusDto: { id: number },
  ): Promise<ResponseData> {
    const statusId = await this.amoCrmDbService.getStatusIdByName(
      'Закрыто и не реализовано',
    );

    return this.crm.updateLeadStatus(statusDto.id, statusId);
  }
}
