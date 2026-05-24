import axios from 'axios';

const BASE_URL = 'https://6a1216e978d0434e0d5d14ab.mockapi.io/api/v1'; 

export const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const endpoints = {
  usuarios: '/usuarios',
  recursos: '/recursos',
};