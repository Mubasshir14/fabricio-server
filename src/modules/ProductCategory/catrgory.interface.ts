import { Document, Types } from 'mongoose';

export interface TProductCategory extends Document {
  name: string;
  description?: string;
  icon: string;
  parent?: Types.ObjectId;
}
