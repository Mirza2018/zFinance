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

    //// Users

    getAllUsers: build.query<Response, any>({
      query: (params) => ({
        url: `/users/all-users`,
        method: "GET",
        params,
      }),
      providesTags: [tagTypes.users],
    }),
    getUserDetails: build.query<Response, any>({
      query: (id) => ({
        url: `/users/details/${id}`,
        method: "GET",
      }),
      providesTags: [tagTypes.users],
    }),

    deleteUser: build.mutation<Response, any>({
      query: (id) => ({
        url: `/users/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: [tagTypes.users],
    }),

    ////topics

    getAllTopics: build.query<Response, any>({
      query: (params) => ({
        url: `/topics`,
        method: "GET",
        params,
      }),
      providesTags: [tagTypes.topics],
    }),
    getTopicDetails: build.query<Response, any>({
      query: (id) => ({
        url: `/topics/${id}`,
        method: "GET",
      }),
      providesTags: [tagTypes.topics],
    }),
    addTopic: build.mutation<Response, any>({
      query: (body) => ({
        url: `/topics/create`,
        method: "POST",
        body,
      }),
      invalidatesTags: [tagTypes.topics],
    }),
    updateTopic: build.mutation<Response, any>({
      query: ({ id, data }) => ({
        url: `/topics/update/${id}`,
        method: "PATCH",
        body: data,
      }),
      invalidatesTags: [tagTypes.topics],
    }),
    deleteTopic: build.mutation<Response, any>({
      query: (id) => ({
        url: `/topics/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: [tagTypes.topics],
    }),

    //Discount code

    getAllCodes: build.query<Response, any>({
      query: (params) => ({
        url: `/discount-codes`,
        method: "GET",
        params,
      }),
      providesTags: [tagTypes.codes],
    }),
    addCode: build.mutation<Response, any>({
      query: (body) => ({
        url: `/discount-codes/create`,
        method: "POST",
        body,
      }),
      invalidatesTags: [tagTypes.codes],
    }),
    updateCode: build.mutation<Response, any>({
      query: ({ id, data }) => ({
        url: `/discount-codes/update/${id}`,
        method: "PATCH",
        body: data,
      }),
      invalidatesTags: [tagTypes.codes],
    }),
    deleteCode: build.mutation<Response, any>({
      query: (id) => ({
        url: `/discount-codes/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: [tagTypes.codes],
    }),
    //Subscription

    getAllSubscriptions: build.query<Response, any>({
      query: (params) => ({
        url: `/subscriptions`,
        method: "GET",
        params,
      }),
      providesTags: [tagTypes.subscriptions],
    }),
    addSubscription: build.mutation<Response, any>({
      query: (body) => ({
        url: `/subscriptions/create`,
        method: "POST",
        body,
      }),
      invalidatesTags: [tagTypes.subscriptions],
    }),
    updateSubscription: build.mutation<Response, any>({
      query: ({ id, data }) => ({
        url: `/subscriptions/${id}`,
        method: "PATCH",
        body: data,
      }),
      invalidatesTags: [tagTypes.subscriptions],
    }),

    //Announcement

    getAllAnnouncements: build.query<Response, any>({
      query: (params) => ({
        url: `/announcements`,
        method: "GET",
        params,
      }),
      providesTags: [tagTypes.announcements],
    }),
    addAnnouncement: build.mutation<Response, any>({
      query: (body) => ({
        url: `/announcements/create`,
        method: "POST",
        body,
      }),
      invalidatesTags: [tagTypes.announcements],
    }),

    deleteAnnouncement: build.mutation<Response, any>({
      query: (id) => ({
        url: `/announcements/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: [tagTypes.announcements],
    }),

    ////Quizzes

    getAllQuizzes: build.query<Response, any>({
      query: (params) => ({
        url: `/quizzes`,
        method: "GET",
        params,
      }),
      providesTags: [tagTypes.quizzes],
    }),
    // getQuizzeLesson: build.query<Response, any>({
    //   query: (id) => ({
    //     url: `/quizzes/lesson/${id}`,
    //     method: "GET",
    //   }),
    //   providesTags: [tagTypes.quizzes],
    // }),
    addQuizze: build.mutation<Response, any>({
      query: (body) => ({
        url: `/quizzes`,
        method: "POST",
        body,
      }),
      invalidatesTags: [tagTypes.quizzes],
    }),
    updateQuizze: build.mutation<Response, any>({
      query: ({ id, data }) => ({
        url: `/quizzes/update/${id}`,
        method: "PATCH",
        body: data,
      }),
      invalidatesTags: [tagTypes.quizzes],
    }),
    deleteQuizze: build.mutation<Response, any>({
      query: (id) => ({
        url: `/quizzes/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: [tagTypes.quizzes],
    }),

    ///Lessons
    getAllLessons: build.query<Response, any>({
      query: (params) => ({
        url: `/lessons`,
        method: "GET",
        params,
      }),
      providesTags: [tagTypes.lessons],
    }),
    addLessons: build.mutation<Response, any>({
      query: (body) => ({
        url: `/lessons/create`,
        method: "POST",
        body,
      }),
      invalidatesTags: [tagTypes.lessons],
    }),
    updateLessons: build.mutation<Response, any>({
      query: ({ id, data }) => ({
        url: `/lessons/update/${id}`,
        method: "PATCH",
        body: data,
      }),
      invalidatesTags: [tagTypes.lessons],
    }),
    deleteLessons: build.mutation<Response, any>({
      query: (id) => ({
        url: `/lessons/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: [tagTypes.lessons],
    }),

    //Privacy and about us
    getPrivacy: build.query<Response, any>({
      query: (params) => ({
        url: `/settings/privacy`,
        method: "GET",
        params,
      }),
      providesTags: [tagTypes.privacy],
    }),
    getAboutUs: build.query<Response, any>({
      query: (params) => ({
        url: `/settings/aboutUs`,
        method: "GET",
        params,
      }),
      providesTags: [tagTypes.aboutUs],
    }),

    updateStaticData: build.mutation<Response, any>({
      query: (data) => ({
        url: `/settings`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: [tagTypes.privacy, tagTypes.aboutUs],
    }),

    ////Overview
    getOverview: build.query<Response, any>({
      query: (params) => ({
        url: `/dashboard/overview`,
        method: "GET",
        params,
      }),
      providesTags: [tagTypes.overview],
    }),

    getMonthlyStats: build.query<Response, any>({
      query: (params) => ({
        url: `/dashboard/monthly-stats`,
        method: "GET",
        params,
      }),
      providesTags: [tagTypes.overview],
    }),
    getSubscriptionRatio: build.query<Response, any>({
      query: (params) => ({
        url: `/dashboard/subscription-ratio`,
        method: "GET",
        params,
      }),
      providesTags: [tagTypes.overview],
    }),

    ///Notificarion
    getAllNotifications: build.query<Response, any>({
      query: (params) => ({
        url: `/notifications/my-notifications`,
        method: "GET",
        params,
      }),
      providesTags: [tagTypes.notifications],
    }),

    readNotifications: build.mutation<Response, any>({
      query: (data) => ({
        url: `/notifications/read-all`,
        method: "PATCH",
        body: data,
      }),
      invalidatesTags: [tagTypes.notifications],
    }),

    ///Earnings
    getEarnings: build.query<Response, any>({
      query: (params) => ({
        url: `/payments/all`,
        method: "GET",
        params,
      }),
      providesTags: [tagTypes.earnings],
    }),

    // end
  }),
});

export const {
  useGetFaqsQuery,
  useAddFaqsMutation,
  useUpdateFaqMutation,
  useDeleteFaqMutation,
  // Users//
  useGetAllUsersQuery,
  useLazyGetUserDetailsQuery,
  useDeleteUserMutation,
  ////topics
  useGetAllTopicsQuery,
  useGetTopicDetailsQuery,
  useAddTopicMutation,
  useUpdateTopicMutation,
  useDeleteTopicMutation,
  //Discount Code
  useGetAllCodesQuery,
  useAddCodeMutation,
  useUpdateCodeMutation,
  useDeleteCodeMutation,
  ///subscriptions
  useGetAllSubscriptionsQuery,
  useAddSubscriptionMutation,
  useUpdateSubscriptionMutation,
  //Announcement
  useGetAllAnnouncementsQuery,
  useAddAnnouncementMutation,
  useDeleteAnnouncementMutation,
  ///Quizzes
  useGetAllQuizzesQuery,
  useAddQuizzeMutation,
  useUpdateQuizzeMutation,
  useDeleteQuizzeMutation,
  // useGetQuizzeLessonQuery,
  ///Lessons
  useGetAllLessonsQuery,
  useAddLessonsMutation,
  useUpdateLessonsMutation,
  useDeleteLessonsMutation,
  //settings
  useGetPrivacyQuery,
  useGetAboutUsQuery,
  useUpdateStaticDataMutation,
  ///Overview
  useGetOverviewQuery,
  useGetMonthlyStatsQuery,
  useGetSubscriptionRatioQuery,

  ///Notifications
  useGetAllNotificationsQuery,
  useReadNotificationsMutation,
  ///Earnings
  useGetEarningsQuery,
} = adminApi;
