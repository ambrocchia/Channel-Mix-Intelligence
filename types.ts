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

export type ChannelGroupName = 'TTOO' | 'OTA' | 'Direct' | 'Agency' | 'Others';

export interface IndividualChannel {
  name: string;
  share: number; // Share within the group (%)
  commission: number; // %
  cancellationRate: number; // %
  variableCostPerRN: number; // currency
}

export interface ChannelGroup {
  name: ChannelGroupName;
  share: number; // Share of the total mix (%)
  channels: IndividualChannel[];
  color: string;
}

export interface ScenarioAssumptions {
  demandGrowth: number; // %
  macroEconomicFactor: number; // multiplier, e.g., 1.0 for neutral
  cancellationRiskImpact: number; // multiplier for margin penalty from cancellations
}

export interface Scenario {
  id: string;
  name: string;
  isEditable: boolean;
  channelMix: ChannelGroup[];
  assumptions: ScenarioAssumptions;
  hotels: Hotel[]; // Base hotel data
}

export interface Kpi {
  title: string;
  value: string;
  change?: string;
  changeType?: 'increase' | 'decrease' | 'neutral';
  icon: React.ReactNode;
  description: string;
}

export enum PerformanceTag {
  Optimal = 'Optimal',
  CouldImprove = 'Could Improve',
  BelowExpectation = 'Below Expectation',
}

export interface ChannelPerformance {
  channel: string;
  bookings: number;
  revenue: number;
  forecast: number;
  tag: PerformanceTag;
}

export enum PropertyType {
  Business = 'Business',
  Leisure = 'Leisure',
  VacationRental = 'Vacation Rental',
}

export interface Hotel {
  id: string;
  name: string;
  city: string;
  coordinates: { lat: number; lng: number };
  type: PropertyType;
  rooms: number;
  baseAvgRate: number; 
  nationalities: { name: string; value: number; color: string }[];
}

export interface CalculatedMetrics {
    kpis: Kpi[];
    nationalityData: { name: string; value: number; color: string }[];
    channelMetrics: { name: string; margin: number, revenue: number }[];
}
