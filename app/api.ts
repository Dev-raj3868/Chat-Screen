// api.ts
import axios from 'axios';
import { ChatApiResponse } from './types';

export const fetchChats = async (page = 0): Promise<ChatApiResponse> => {
  const response = await axios.get(`https://qa.corider.in/assignment/chat?page=${page}`);
  return response.data;
};
