/* eslint-disable no-unused-vars */
export enum DeliveryManStatus {
  PENDING = 'Pending',
  APPROVED = 'Approved',
  CANCELLED = 'Cancelled',
}

export interface IDeliveryMan {
  name: string;
  email: string;
  phone: string;
  nid: string;
  district: string;
  upzilla: string;
  isVerified: boolean;
  status: DeliveryManStatus;
  isPasswordChange: boolean;
}
