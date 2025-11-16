import { ContactField } from 'src/db/models/amo-crm/contact-field';
import { LeadField } from 'src/db/models/amo-crm/lead-field';
import { Status } from 'src/db/models/amo-crm/status';

export interface AmoPipelinesData {
  _embedded: {
    pipelines: Array<{ _embedded: { statuses: Status[] } }>;
  };
}

export interface AmoContactFieldData {
  _embedded: { custom_fields: ContactField[] };
}

export interface AmoLeadFieldData {
  _embedded: { custom_fields: LeadField[] };
}

export interface ResponseData<T = unknown> {
  status: boolean;
  data?: T;
}
