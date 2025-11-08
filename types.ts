// Fix: Import React to resolve 'React' not found error for React.ReactNode type.
import React from 'react';

export enum UserRole {
  Admin = 'Admin',
  Strategist = 'Strategist',
}

export enum View {
  Configuration = 'Configuration',
  Simulation = 'Simulation',
  Monitoring = 'Monitoring',
}

export type Channel = 'TTOO' | 'OTA' | 'Direct' | 'Agency';

export interface ChannelData {
  name: Channel;
  share: number;
  color: string;
}

export interface Kpi {
  title: string;
  value: string;
  change: string;
  changeType: 'increase' | 'decrease';
  icon: React.ReactNode;
}

export interface Scenario {
  id: string;
  name: string;
  channels: ChannelData[];
  kpis: Kpi[];
}


export enum PerformanceTag {
  Optimal = 'Optimal',
  CouldImprove = 'Could Improve',
  BelowExpectation = 'Below Expectation',
}

export interface ChannelPerformance {
  channel: Channel;
  bookings: number;
  revenue: number;
  forecast: number;
  tag: PerformanceTag;
}