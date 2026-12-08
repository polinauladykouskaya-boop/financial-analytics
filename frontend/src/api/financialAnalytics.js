import api from './client';

const BASE_URL = '/api/financial-analytics';

export async function getForecast() {
  const response = await api.get(`${BASE_URL}/forecast`);
  return response.data;
}

export async function getForecastHistory() {
  const response = await api.get(`${BASE_URL}/forecasts`);
  return response.data;
}

export async function createReport(startDate, endDate) {
  const response = await api.post(`${BASE_URL}/reports`, {
    startDate,
    endDate,
  });
  return response.data;
}

export async function getReportHistory() {
  const response = await api.get(`${BASE_URL}/reports`);
  return response.data;
}