import React from 'react';
import { notFound } from 'next/navigation';
import prisma from '@/lib/prisma';
import CMSPageView from './CMSPageView';

export const revalidate = 300;

export default async function CMSPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const page = await prisma.page.findUnique({
    where: { slug },
  });

  if (!page || !page.isActive) {
    notFound();
  }

  return <CMSPageView page={page} />;
}
