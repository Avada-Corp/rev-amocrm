import { Injectable } from '@nestjs/common';
import { Client } from 'amocrm-js';
import { ConfigService } from '@nestjs/config';
import { baseToken } from './token';
import {
  IAPIResponse,
  IClientOptions,
  ITokenData,
} from 'amocrm-js/dist/interfaces/common';
import { getConvertedDate } from 'src/utils/convert-date';
import {
  LeadsCreateCriteria,
  LeadsUpdateCriteria,
} from 'amocrm-js/dist/api/factories/LeadFactory';
import { AmoCrmDbService } from 'src/db/services/amo-crm-db.service';
import {
  AmoContactFieldData,
  AmoLeadFieldData,
  AmoPipelinesData,
  ResponseData,
} from './types';
import { Status } from 'src/db/models/amo-crm/status';
import { ContactField } from 'src/db/models/amo-crm/contact-field';
import { LeadField } from 'src/db/models/amo-crm/lead-field';

@Injectable()
export class AmoCrmService {
  private client: Client;

  public constructor(
    private configService: ConfigService,
    private amoCrmDbService: AmoCrmDbService,
  ) {
    const settings = {
      domain: this.configService.get<string>('DOMAIN'),
      auth: {
        client_id: this.configService.get<string>('AUTH_CLIENT_ID'),
        client_secret: this.configService.get<string>('AUTH_CLIENT_SECRET'),
        redirect_uri: this.configService.get<string>('AUTH_REDIRECT_URI'),
      },
    };
    this.client = new Client(settings as IClientOptions);
    this.initAuth();
  }

  private initAuth(): void {
    console.info('initAuth: ');
    const access_token = this.configService.get<string>('AUTH_TOKEN');
    console.info('access_token: ', access_token);
    const token: ITokenData = {
      ...baseToken,
      access_token,
    };
    this.client.token.setValue(token);
  }

  async getStatuses(): Promise<Status[]> {
    console.info('getStatuses: ');
    const pipelineResponse: IAPIResponse<AmoPipelinesData> =
      await this.client.request.get('/api/v4/leads/pipelines');
    const statuses =
      pipelineResponse.data._embedded.pipelines[0]._embedded.statuses;
    console.info('statuses: ', statuses.length);
    return statuses;
  }

  async getCustomFields(): Promise<{
    contactFields: ContactField[];
    leadFields: LeadField[];
  }> {
    console.info('getCustomFields: ');
    const contactFieldsResponse: IAPIResponse<AmoContactFieldData> =
      await this.client.request.get('/api/v4/contacts/custom_fields');

    const leadFieldsResponse: IAPIResponse<AmoLeadFieldData> =
      await this.client.request.get('/api/v4/leads/custom_fields');

    const contactFields = contactFieldsResponse.data._embedded.custom_fields;
    const leadFields = leadFieldsResponse.data._embedded.custom_fields;
    console.info('cF>: ', contactFields.length, 'lF>: ', leadFields.length);

    return { contactFields, leadFields };
  }

  async getContacts(): Promise<any> {
    console.info('getContacts: ');

    const leadFieldsResponse: IAPIResponse<AmoLeadFieldData> =
      await this.client.request.get('/api/v4/contacts');
    return leadFieldsResponse.data._embedded;
  }

  async getContactById(id: number): Promise<any> {
    console.info('getContacts: ');

    const leadFieldsResponse: IAPIResponse<AmoLeadFieldData> =
      await this.client.request.get(`/api/v4/contacts/${id}`);
    return leadFieldsResponse.data;
  }

  async getEventById(id: number): Promise<any> {
    console.info('getContacts: ');

    const eventFieldsResponse: IAPIResponse<AmoLeadFieldData> =
      await this.client.request.get(`/api/v4/events/${id}`);
    console.log('eventFieldsResponse: ', eventFieldsResponse);
    return eventFieldsResponse.data;
  }

  async getEvents(): Promise<any> {
    console.info('getContacts: ');

    const eventFieldsResponse: IAPIResponse<AmoLeadFieldData> =
      await this.client.request.get(`/api/v4/events`);
    return eventFieldsResponse.data;
  }

  async updateLeadStatus(id: number, statusId: number): Promise<ResponseData> {
    const updateData: LeadsUpdateCriteria = {
      id,
      pipeline_id: this.amoCrmDbService.mainPipelineId,
      status_id: statusId,
    };
    console.info('updateLeadStatus: ', id, statusId);
    const result: IAPIResponse<{ id: number }> =
      await this.client.request.patch(`/api/v4/leads/${id}`, updateData);

    console.info('result.data.id: ', result.data);
    return { status: !!result.data.id };
  }

  async getLeadInfo(id: number): Promise<any> {
    const result: IAPIResponse<{ id: number }> = await this.client.request.get(
      `/api/v4/leads/${id}`,
      {
        with: 'contacts', // Запрашиваем связанные контакты и компании
      },
    );

    console.info('result.data.id: ', result.data);
    return result.data;
  }

  async chatIdByElementId(id: number): Promise<any> {
    try {
      const leadInfo = await this.getLeadInfo(id);
      const contacts = leadInfo._embedded?.contacts || [];
      const mainContact =
        contacts.find((contact) => contact.is_main) || contacts[0];
      const contactId = mainContact.id;
      const contactInfo = await this.getContactById(contactId);
      const tgId = contactInfo.custom_fields_values.find(
        (field) => field.field_id === 2818403,
      )?.values[0].value;
      return { status: true, data: tgId };
    } catch (error) {
      return { status: false };
    }
  }

  async updateLeadToApiAdded({
    id,
    exchanges = [],
    deposit,
  }: {
    id: number;
    exchanges: string[];
    deposit: string;
  }): Promise<ResponseData> {
    console.info('updateLeadToApiAdded: ', id, exchanges, deposit);
    const statusId =
      await this.amoCrmDbService.getStatusIdByName('Добавлен API');

    const getLeadFieldId = await this.amoCrmDbService.getLeadFieldIdByNamesFn([
      'Биржа',
      'Начальный депозит',
    ]);

    const leadFields = [
      {
        field_id: getLeadFieldId('Биржа'),
        values: exchanges.map((value) => ({ value })),
      },
      {
        field_id: getLeadFieldId('Начальный депозит'),
        values: [{ value: String(deposit) }],
      },
    ];

    const updateData: LeadsUpdateCriteria = {
      id,
      pipeline_id: this.amoCrmDbService.mainPipelineId,
      status_id: statusId,
      custom_fields_values: leadFields,
    };
    try {
      console.info('updateData: ', JSON.stringify(updateData));
    } catch (error) {
      console.log('stringify error: ', error);
    }

    const result: IAPIResponse<{ id: number }> =
      await this.client.request.patch(`/api/v4/leads/${id}`, updateData);

    console.info('result.data: ', result.data);
    return { status: !!result.data.id };
  }

  async newTgLead({
    chatId,
    username,
    refLink,
  }: {
    chatId: string;
    username?: string;
    refLink?: string;
  }): Promise<{ status: boolean; leadId: number }> {
    console.info('newTgLead: ', chatId, username, refLink);
    const getContactFieldId =
      await this.amoCrmDbService.getContactFieldIdByNamesFn([
        'Telegram Username',
        'Telegram UserID',
        'Дата регистрации',
        'Тип клиента',
        'Телефон',
      ]);

    const getLeadFieldId = await this.amoCrmDbService.getLeadFieldIdByNamesFn([
      'Проявленный интерес',
      'Финальное предложение',
      'Реферал',
    ]);

    const statusId =
      await this.amoCrmDbService.getStatusIdByName('Неразобранное');

    const contactsFields = [
      {
        field_id: getContactFieldId('Telegram UserID'),
        values: [{ value: chatId }],
      },
      {
        field_id: getContactFieldId('Дата регистрации'),
        values: [{ value: getConvertedDate() }],
      },
      {
        field_id: getContactFieldId('Тип клиента'),
        values: [{ value: 'подключение из ЛК' }],
      },
    ];

    const leadFields = [
      {
        field_id: getLeadFieldId('Проявленный интерес'),
        values: [{ value: 'Подключение из ЛК' }],
      },
      {
        field_id: getLeadFieldId('Финальное предложение'),
        values: [{ value: 'Стандартные условия' }],
      },
    ];

    if (username != null) {
      contactsFields.push({
        field_id: getContactFieldId('Telegram Username'),
        values: [{ value: username }],
      });
      // По запросу Дениса от 03.04.2025
      // https://www.amocrm.ru/developers/content/crm_platform/custom-fields#cf-fill-examples
      // Код значения поля.
      // Доступные значения для поля Телефон: WORK – рабочий, WORKDD – рабочий прямой, MOB – мобильный, FAX – факс, HOME – домашний, OTHER – другой.
      // Доступные значение для поля Email: WORK – рабочий, PRIV – личный, OTHER – другой.
      console.log('getContactFieldId(Телефон): ', getContactFieldId('Телефон'));
      contactsFields.push({
        field_id: getContactFieldId('Телефон'),
        // @ts-expect-error
        values: [{ value: username, enum_id: 5084225 }],
      });
    }

    if (refLink != null) {
      leadFields.push({
        field_id: getLeadFieldId('Реферал'),
        values: [{ value: refLink }],
      });
    }

    const newLead: LeadsCreateCriteria = {
      name: `Новый клиент ЛК`,
      pipeline_id: this.amoCrmDbService.mainPipelineId,
      status_id: statusId,
      custom_fields_values: leadFields,
      _embedded: {
        contacts: [
          {
            custom_fields_values: contactsFields,
            first_name: username ?? chatId,
          },
        ],
      },
    };
    console.info('newLead: ', newLead);

    const result: IAPIResponse<Array<{ id: number }>> =
      await this.client.request.post('/api/v4/leads/complex', [newLead]);

    const leadId = result.data[0].id;
    const res = { status: !!leadId, leadId };
    console.info('result.data: ', result.data, leadId);
    console.log('res: ', res);
    return res;
  }
}
