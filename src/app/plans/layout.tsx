import React from 'react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'PropPilot - Choose Your Plan',
  description: 'Select the perfect plan for your property management needs',
};

export default function PlansLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
