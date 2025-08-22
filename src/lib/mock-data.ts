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

export const properties: Property[] = [
  {
    id: '1',
    title: 'Luxury Villa with Ocean View',
    type: 'villa',
    address: '123 Ocean Drive, Malibu, CA',
    startingBid: 2000000,
    currentBid: 2500000,
    endDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 days from now
    images: ['https://placehold.co/800x600.png', 'https://placehold.co/800x600.png', 'https://placehold.co/800x600.png', 'https://placehold.co/800x600.png'],
    imageHints: ['luxury villa', 'villa interior', 'infinity pool', 'ocean view'],
    description: 'A stunning villa with breathtaking ocean views. Features modern architecture, an infinity pool, and spacious living areas. Perfect for those who appreciate luxury and tranquility.',
    specs: { bedrooms: 5, bathrooms: 6, area: 5500 },
    seller: 'John Doe',
  },
  {
    id: '2',
    title: 'Spacious Residential Plot',
    type: 'plot',
    address: '456 Hillcrest Avenue, Beverly Hills, CA',
    startingBid: 1500000,
    currentBid: 1500000,
    endDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), // 5 days from now
    images: ['https://placehold.co/800x600.png', 'https://placehold.co/800x600.png'],
    imageHints: ['land plot', 'empty lot'],
    description: 'A large residential plot in a prime location. Ideal for building your dream home. Surrounded by lush greenery and offering great privacy.',
    specs: { lotSize: 2.5 },
    seller: 'Jane Smith',
  },
  {
    id: '3',
    title: 'Modern Downtown Apartment',
    type: 'villa', // using villa for apartment for simplicity
    address: '789 Central Park West, New York, NY',
    startingBid: 800000,
    currentBid: 950000,
    endDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000), // 1 day from now
    images: ['https://placehold.co/800x600.png', 'https://placehold.co/800x600.png', 'https://placehold.co/800x600.png', 'https://placehold.co/800x600.png'],
    imageHints: ['modern apartment', 'city apartment', 'apartment living', 'new york'],
    description: 'A chic and modern apartment in the heart of the city. Features floor-to-ceiling windows, a state-of-the-art kitchen, and access to building amenities like a gym and rooftop terrace.',
    specs: { bedrooms: 2, bathrooms: 2, area: 1200 },
    seller: 'John Doe',
  },
  {
    id: '4',
    title: 'Cozy Suburban Home',
    type: 'villa',
    address: '101 Maple Street, Springfield, IL',
    startingBid: 250000,
    currentBid: 275000,
    endDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000), // 10 days from now
    images: ['https://placehold.co/800x600.png', 'https://placehold.co/800x600.png', 'https://placehold.co/800x600.png'],
    imageHints: ['suburban house', 'family home', 'house exterior'],
    description: 'A charming family home in a quiet suburban neighborhood. Features a large backyard, a cozy fireplace, and a newly renovated kitchen. Perfect for a growing family.',
    specs: { bedrooms: 3, bathrooms: 2, area: 1800 },
    seller: 'Jane Smith',
  },
  {
    id: '5',
    title: 'Lakeside Development Land',
    type: 'plot',
    address: '222 Lakeview Rd, Lake Tahoe, NV',
    startingBid: 750000,
    currentBid: 750000,
    endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
    images: ['https://placehold.co/800x600.png', 'https://placehold.co/800x600.png'],
    imageHints: ['lakeside land', 'scenic view'],
    description: 'Expansive plot of land with direct access to the lake. Zoned for residential development. A rare opportunity to create a bespoke lakeside community or a grand private estate.',
    specs: { lotSize: 10 },
    seller: 'John Doe',
  },
  {
    id: '6',
    title: 'Historic Brownstone',
    type: 'villa',
    address: '333 Beacon Street, Boston, MA',
    startingBid: 1200000,
    currentBid: 1350000,
    endDate: new Date(Date.now() + 2 * 60 * 60 * 1000), // 2 hours from now
    images: ['https://placehold.co/800x600.png', 'https://placehold.co/800x600.png', 'https://placehold.co/800x600.png'],
    imageHints: ['historic home', 'brownstone building', 'boston architecture'],
    description: 'A beautifully preserved historic brownstone in a prestigious neighborhood. Original details have been maintained, with modern updates for comfort. Features high ceilings, ornate woodwork, and a private garden.',
    specs: { bedrooms: 4, bathrooms: 4, area: 3500 },
    seller: 'Jane Smith',
  }
];

export const bids: Bid[] = [
    { id: 'b1', amount: 2500000, bidder: 'Alex R.', timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000) },
    { id: 'b2', amount: 2450000, bidder: 'Samantha K.', timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000) },
    { id: 'b3', amount: 950000, bidder: 'Michael B.', timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000) },
    { id: 'b4', amount: 925000, bidder: 'Chloe T.', timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000) },
    { id: 'b5', amount: 1350000, bidder: 'David L.', timestamp: new Date(Date.now() - 15 * 60 * 1000) },
    { id: 'b6', amount: 1300000, bidder: 'Laura P.', timestamp: new Date(Date.now() - 45 * 60 * 1000) },
];
