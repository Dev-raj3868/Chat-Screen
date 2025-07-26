// types.ts
export type Chat = {
  id: string;
  message: string;
  sender: {
    image: string;
    self: boolean;
    name?: string;
  };
};

export type ChatApiResponse = {
  chats: Chat[];
};
