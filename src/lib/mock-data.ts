import { Timestamp } from "firebase/firestore";

export type Property = {
  id: string;
  title: string;
  type: 'plot' | 'villa';
  address: string;
  startingBid: number;
  currentBid: number;
  endDate: Timestamp;
  images: { url: string, hint: string }[];
  description: string;
  specs: {
    bedrooms?: number;
    bathrooms?: number;
    area?: number; // in sqft
    lotSize?: number; // for plots, in acres
  };
  seller: string;
};

export type Bid = {
    id: string;
    amount: number;
    bidder: string;
    timestamp: Timestamp;
};

export const properties: Property[] = [];

export const bids: Bid[] = [];
