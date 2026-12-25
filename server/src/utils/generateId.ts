import { randomUUID } from "node:crypto";

export const generateId = (prefix: string): string => {
  const date = new Date();
  const year = date.getFullYear();
  const random = randomUUID().slice(0, 8).toUpperCase();

  return `${prefix}-${year}-${random}`;
};