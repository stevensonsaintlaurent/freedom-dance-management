import api from './api';
export const quoteCart = async items => (await api.post('/checkout/quote',{items})).data.quote;
export const createOrder = async payload => (await api.post('/checkout',payload)).data.order;
export const errorMessage = e => e.response?.data?.message || e.message || 'Request failed. Please retry.';
