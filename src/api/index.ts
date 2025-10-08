import {
  AddAdditionalDetailsQuery,
  AddAdditionalDetailsResponse,
  AddNoteQuery,
  AddNoteResponse,
  DeleteAdditionalFieldQuery,
  DeleteAdditionalFieldResponse,
  DeleteNoteQuery,
  DeleteNoteResponse,
  EditAdditionalFieldQuery,
  EditAdditionalFieldResponse,
  EditNoteQuery,
  EditNoteResponse,
  GetAdditionalDetailsQuery,
  GetAdditionalDetailsResponse,
  GetSpecificContactQuery,
  GetSpecificContactResponse,
  UpdateAdditionalDetailsQuery,
  UpdateAdditionalDetailsResponse,
  UpdateCustomerDetailsQuery,
  UpdateCustomerDetailsResponse,
} from "../types";
import { ApiMethod } from "../types/common";
import { emptySplitApi } from "./emptySlice";

export const api = emptySplitApi.injectEndpoints({
  endpoints: (builder) => ({
    //

    login: builder.mutation<any, any>({
      query: (loginData) => ({
        url: "user/login",
        method: ApiMethod.POST,
        body: loginData,
      }),
    }),

    specificContact: builder.query<
      GetSpecificContactResponse,
      GetSpecificContactQuery
    >({
      query: (data) => ({
        url: "crm/data",
        params: data,
      }),
    }),

    additionalDetails: builder.query<
      GetAdditionalDetailsResponse,
      GetAdditionalDetailsQuery
    >({
      query: ({ clientId, crmid }) => ({
        url: `crm/extend/data/100/${crmid}`,
      }),
    }),

    addAdditionalDetails: builder.mutation<
      AddAdditionalDetailsResponse,
      AddAdditionalDetailsQuery
    >({
      query: ({ clientId, fields }) => ({
        url: "crm/extend/fields/save",
        method: ApiMethod.POST,
        body: { clientId, fields },
      }),
    }),

    updateCustomerDetails: builder.mutation<
      UpdateCustomerDetailsResponse,
      UpdateCustomerDetailsQuery
    >({
      query: (payload) => ({
        url: "crm/details",
        method: ApiMethod.POST,
        body: payload,
      }),
    }),

    updateAdditionalDetails: builder.mutation<
      UpdateAdditionalDetailsResponse,
      UpdateAdditionalDetailsQuery
    >({
      query: (payload) => ({
        url: "crm/extend/extended/save",
        method: ApiMethod.POST,
        body: payload,
      }),
    }),

    addNote: builder.mutation<AddNoteResponse, AddNoteQuery>({
      query: (payload) => ({
        url: "crm/notes",
        method: ApiMethod.POST,
        body: payload,
      }),
    }),

    editNote: builder.mutation<EditNoteResponse, EditNoteQuery>({
      query: ({ noteId, ...payload }) => ({
        url: `crm/notes/${noteId}`,
        method: ApiMethod.POST,
        body: payload,
      }),
    }),

    deleteNote: builder.mutation<DeleteNoteResponse, DeleteNoteQuery>({
      query: (payload) => ({
        url: "crm/notes",
        method: ApiMethod.DELETE,
        body: payload,
      }),
    }),

    editAdditionalField: builder.mutation<
      EditAdditionalFieldResponse,
      EditAdditionalFieldQuery
    >({
      query: (payload) => ({
        url: "crm/extend/fields/edit",
        method: ApiMethod.POST,
        body: payload,
      }),
    }),

    deleteAdditionalField: builder.mutation<
      DeleteAdditionalFieldResponse,
      DeleteAdditionalFieldQuery
    >({
      query: (payload) => ({
        url: "crm/extend/fields/delete",
        method: ApiMethod.DELETE,
        body: payload,
      }),
    }),

    //
  }),
});

export const { useLoginMutation } = api;
