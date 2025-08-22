export type Property = {
  id: string;
  title: string;
  type: 'plot' | 'villa';
  address: string;
  startingBid: number;
  currentBid: number;
  endDate: Date;
  images: string[];
  imageHints: string[];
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
    timestamp: Date;
};

export const properties: Property[] = [];

export const bids: Bid[] = [];
