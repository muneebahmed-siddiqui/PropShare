import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export const apiSlice = createApi({
  reducerPath: "api",
  baseQuery: fetchBaseQuery({ baseUrl: "/api" }),
  tagTypes: ["Properties", "Property", "UserInvestments", "UserProperties", "UserListings", "AdminStats", "AdminProperties"],
  endpoints: (builder) => ({
    getProperties: builder.query({
      query: (params) => ({ url: "/properties", params }),
      providesTags: ["Properties"],
    }),
    getProperty: builder.query({
      query: (id) => `/properties/${id}`,
      providesTags: (result, error, id) => [{ type: "Property", id }],
    }),
    createProperty: builder.mutation({
      query: (body) => ({ url: "/properties", method: "POST", body }),
      invalidatesTags: ["Properties"],
    }),
    getPropertyListings: builder.query({
      query: (propertyId) => `/properties/${propertyId}/listings`,
      providesTags: ["UserListings"],
    }),
    getPropertyOwners: builder.query({
      query: (propertyId) => `/properties/${propertyId}/owners`,
      providesTags: (result, error, id) => [{ type: "Property", id }],
    }),
    getUserInvestments: builder.query({
      query: (wallet) => `/users/${wallet}/investments`,
      providesTags: ["UserInvestments"],
    }),
    getUserProperties: builder.query({
      query: (wallet) => `/users/${wallet}/properties`,
      providesTags: ["UserProperties"],
    }),
    getUserListings: builder.query({
      query: (wallet) => `/users/${wallet}/listings`,
      providesTags: ["UserListings"],
    }),
    getEthPrice: builder.query({
      query: () => "/eth-price",
    }),
    getAdminStats: builder.query({
      query: (wallet) => ({
        url: "/admin/stats",
        headers: { "x-wallet-address": wallet },
      }),
      providesTags: ["AdminStats"],
    }),
    getAdminProperties: builder.query({
      query: (wallet) => ({
        url: "/admin/properties",
        headers: { "x-wallet-address": wallet },
      }),
      providesTags: ["AdminProperties"],
    }),
    removeProperty: builder.mutation({
      query: ({ propertyId, wallet }) => ({
        url: `/admin/properties/${propertyId}/remove`,
        method: "PUT",
        headers: { "x-wallet-address": wallet },
      }),
      invalidatesTags: ["AdminProperties", "AdminStats", "Properties"],
    }),
  }),
});

export const {
  useGetPropertiesQuery,
  useGetPropertyQuery,
  useCreatePropertyMutation,
  useGetPropertyListingsQuery,
  useGetPropertyOwnersQuery,
  useGetUserInvestmentsQuery,
  useGetUserPropertiesQuery,
  useGetUserListingsQuery,
  useGetEthPriceQuery,
  useGetAdminStatsQuery,
  useGetAdminPropertiesQuery,
  useRemovePropertyMutation,
} = apiSlice;