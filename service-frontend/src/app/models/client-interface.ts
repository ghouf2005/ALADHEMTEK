import {UserInterface} from './user-interface';

export interface ClientInterface extends UserInterface {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  phone: string;
  dob: string;
  country: string;
  city: string;
  zip: string;
  address: string;
  occupation: string;
  profilePic?: string;
}
