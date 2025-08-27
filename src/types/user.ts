export interface User {
  id: number;
  name: string;
  email: string;
  location: string | null;
  phoneNumber?: string;
}
