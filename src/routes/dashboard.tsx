const dashboardRoute = [
  {
    path: "dashboard",
    lazy: async () => ({
      Component: (await import("../features/Dashboard/pages/DashboardPage"))
        .default,
    }),
  },
  {
    path: "dashboard/create-record",
    lazy: async () => ({
      Component: (await import("../features/Dashboard/pages/AddRecordPage"))
        .default,
    }),
  },
  {
    path: "dashboard/record-list",
    lazy: async () => ({
      Component: (await import("../features/Dashboard/pages/RecordListPage"))
        .default,
    }),
  },
];

export default dashboardRoute;
