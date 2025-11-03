import React from 'react';

export interface StreamingService {
  name: string;
  description: string;
  prices: number[];
  maxScreens: number;
  accentColor: string;
}

export interface CartItem extends StreamingService {
  id: string;
  screens: number;
  renewalDate: string; // YYYY-MM-DD format
  customerName: string;
  customerPhone: string;
  resellerId: string; // To associate the subscription with a reseller
}
