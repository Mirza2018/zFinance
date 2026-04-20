import { tagTypes } from "../tagTypes";
import { baseApi } from "./baseApi";

interface Filter {
  page?: number;
  limit?: number;
  search?: string;
}
interface Response {
  data: any | void;
}
export const adminApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getFaqs: build.query<Response, any>({
      query: (params) => ({
        url: `/fandq/all`,
        method: "GET",
        params,
      }),
      // providesTags: [tagTypes.faq],
    }),
    addFaqs: build.mutation<Response, any>({
      query: (body) => ({
        url: `/fandq`,
        method: "POST",
        body,
      }),
      // invalidatesTags: [tagTypes.faq],
    }),
    updateFaq: build.mutation<Response, any>({
      query: ({ id, data }) => ({
        url: `/fandq/${id}`,
        method: "PUT",
        body: data,
      }),
      // invalidatesTags: [tagTypes.faq],
    }),

    deleteFaq: build.mutation<Response, any>({
      query: (id) => ({
        url: `/fandq/${id}`,
        method: "DELETE",
      }),
      // invalidatesTags: [tagTypes.faq],
    }),

   
    // end
  }),
});

export const {
  useGetFaqsQuery,
  useAddFaqsMutation,
  useUpdateFaqMutation,
  useDeleteFaqMutation,
  
} = adminApi;
