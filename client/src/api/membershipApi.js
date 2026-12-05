import api from './api';
export const getPlans = async () => (await api.get('/membership-plans')).data.plans;
export const getMemberships = async () => (await api.get('/memberships/me')).data.memberships;
export const reserveClass = async payload => (await api.post('/weekly-bookings/membership',payload)).data.booking;
