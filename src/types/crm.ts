export type GetSpecificContactQuery = {
  crmId: string;
  clientId: string;
  combineCrm?: boolean;
  agentCombineCrm?: boolean;
  agentCombineIds?: string;
};

export type GetSpecificContactResponse = {
  name: string;
  email: string;
  phone: string;
  labels: string[];
  addressDetails: {
    address: string;
    city: string;
    state: string;
    zipcode: string;
    country: string;
  };
  otherInformation: Record<string, any>;
};

export interface GetAdditionalDetailsQuery {
  clientId: string;
  crmid: string;
}

export type GetAdditionalDetailsResponse = Record<string, any>;

export interface AddAdditionalDetailsQuery {
  clientId: string;
  fields: string;
}

export type AddAdditionalDetailsResponse = {
  success: boolean;
  message: string;
};

export interface UpdateCustomerDetailsQuery {
  crmId: string;
  clientId: string;
  phone?: string;
  name?: string;
  email?: string;
  address?: string;
  city?: string;
  state?: string;
  zipcode?: string;
  country?: string;
  website?: string;
  linkedin?: string;
  tag?: string;
  labels?: string;
  status?: string;
  operatorId?: string;
  operatorName?: string;
  createdDate?: string;
  updatedDate?: string;
  lastContactDate?: string;
  lastContactSource?: string;
  lastSource?: string;
  lastDate?: string;
  combineCrm?: boolean;
  agentCombineCrm?: boolean;
  agentCombineIds?: string;
  modifiedById?: string;
  modifiedBy?: string;
  externalSource?: string;
}

export type UpdateCustomerDetailsResponse = {
  success: boolean;
  message: string;
};

export interface UpdateAdditionalDetailsQuery {
  clientId: string;
  crmId: string;
  [field: string]: any;
}

export type UpdateAdditionalDetailsResponse = {
  success: boolean;
  message: string;
};

export interface AddNoteQuery {
  crmId: string;
  clientId: string;
  note: string;
  starred?: boolean;
  operatorId: string;
  operatorName: string;
  ownerId: string;
}

export type AddNoteResponse = {
  success: boolean;
  message: string;
  noteId: string;
};

export interface EditNoteQuery {
  noteId: string;
  crmId: string;
  clientId: string;
  note: string;
  starred?: boolean;
  operatorId: string;
  operatorName: string;
  ownerId: string;
}

export type EditNoteResponse = {
  success: boolean;
  message: string;
};

export interface DeleteNoteQuery {
  crmNoteId: string;
  clientId: string;
  ownerId: string;
}

export type DeleteNoteResponse = {
  success: boolean;
  message: string;
};

export interface EditAdditionalFieldQuery {
  clientId: string;
  oldField: string;
  newField: string;
}

export type EditAdditionalFieldResponse = {
  success: boolean;
  message: string;
};

export interface DeleteAdditionalFieldQuery {
  clientId: string;
  field: string;
}

export type DeleteAdditionalFieldResponse = {
  success: boolean;
  message: string;
};
