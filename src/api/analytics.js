import axios from 'axios';
import MockAdapter from 'axios-mock-adapter';

// Create an instance of Axios
const apiClient = axios.create({
  baseURL: '/',
});

// Create a mock adapter instance on the apiClient
const mock = new MockAdapter(apiClient, { delayResponse: 800 });

mock.onGet('/api/v1/analytics/admissions').reply(() => {
  return [200, {
    metrics: {
      totalApplicants: 1250,
      verifiedApplicants: 820,
      rejectedApplicants: 430,
    },
    programData: [
      { program: "Computer Science", applicants: 450 },
      { program: "Business Admin", applicants: 300 },
      { program: "Engineering", applicants: 350 },
      { program: "Nursing", applicants: 150 },
      { program: "Design", applicants: 100 },
    ],
    trendData: [
      { date: "2026-03-01", applications: 40 },
      { date: "2026-03-02", applications: 75 },
      { date: "2026-03-03", applications: 120 },
      { date: "2026-03-04", applications: 90 },
      { date: "2026-03-05", applications: 160 },
      { date: "2026-03-06", applications: 130 },
      { date: "2026-03-07", applications: 200 },
      { date: "2026-03-08", applications: 210 },
      { date: "2026-03-09", applications: 180 },
      { date: "2026-03-10", applications: 45 },
    ]
  }];
});

// The interface
export const fetchAdmissionsData = async () => {
    const response = await apiClient.get('/api/v1/analytics/admissions');
    return response.data;
};
