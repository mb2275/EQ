import { z } from 'zod';

export const RevenueSegmentSchema = z.object({
  name: z.string(),
  value: z.number(),
  amount: z.number().optional(),
  percentage: z.number().optional()
});

export const RatingHistoryEntrySchema = z.object({
  date: z.string(),
  rating: z.enum(['Positive', 'Neutral', 'Negative', 'Under Review']),
  targetPrice: z.number(),
  rationale: z.string().optional().default('')
});

export const LinkSchema = z.object({
  id: z.string(),
  url: z.string().optional().default(''),
  path: z.string().optional().default(''),
  name: z.string(),
  linkType: z.enum(['url', 'local', 'onedrive']).optional().default('url'),
  addedBy: z.string().optional().default(''),
  addedDate: z.string().optional().default(''),
  // Dexie-backed file attachment fields
  fileId: z.string().optional(),
  size: z.number().optional(),
  mimeType: z.string().optional()
});

export const ThesisSchema = z.object({
  text: z.string(),
  version: z.number().default(1),
  date: z.string(),
  author: z.string(),
  rating: z.enum(['Positive', 'Neutral', 'Negative', 'Under Review']),
  targetPrice: z.number()
}).nullable();

export const CommentSchema = z.object({
  id: z.string(),
  type: z.enum(['Earnings', 'News', 'Broker Report', 'Analyst Update']),
  date: z.string(),
  author: z.string(),
  text: z.string(),
  links: z.array(LinkSchema).optional().default([]),
  editedDate: z.string().optional(),
  editedBy: z.string().optional()
});

export const CompanySchema = z.object({
  id: z.string(),
  isin: z.string().nullable().optional().default(null),
  ticker: z.string(),
  name: z.string(),
  sector: z.string(),
  description: z.string(),
  analyst: z.string(),
  rating: z.enum(['Positive', 'Neutral', 'Negative', 'Under Review']),
  targetPrice: z.number(),
  lastClosingPrice: z.number(),
  priceSource: z.string().optional(),
  fiscalYear: z.number().default(new Date().getFullYear() - 1),
  revenueBySegment: z.array(RevenueSegmentSchema).nullable().optional().default(null),
  revenueByGeography: z.array(RevenueSegmentSchema).nullable().optional().default(null),
  thesis: ThesisSchema.optional().default(null),
  thesisHistory: z.array(z.any()).optional().default([]),
  thesisLinks: z.array(LinkSchema).optional().default([]),
  comments: z.array(CommentSchema).optional().default([]),
  ratingHistory: z.array(RatingHistoryEntrySchema).optional().default([]),
  lastPriceUpdate: z.string(),
  lastReviewedDate: z.string().optional().default(''),
  discontinued: z.boolean().default(false),
  discontinuedDate: z.string().nullable().optional().default(null),
  discontinuedBy: z.string().nullable().optional().default(null),
  reestablishedDate: z.string().nullable().optional().default(null),
  reestablishedBy: z.string().nullable().optional().default(null),
  currency: z.string().optional().default('USD'),
  priceHistory: z.array(z.object({ date: z.string(), price: z.number() })).optional().default([]),
  // Coverage workflow fields
  coverageCategory: z.enum(['portfolio', 'shortlist']).optional().default('portfolio'),
  reviewStatus: z.enum(['not_started', 'initial_in_progress', 'initial_completed', 'full_in_progress', 'full_completed']).nullable().optional().default(null)
});

export const AnalystSchema = z.object({
  id: z.string(),
  name: z.string(),
  position: z.string(),
  email: z.string().email(),
  phone: z.string().optional().default(''),
  password: z.string(),
  role: z.enum(['admin', 'analyst']).default('analyst')
});

export const ApiCredentialsSchema = z.object({
  bloomberg: z.object({
    apiKey: z.string().default(''),
    enabled: z.boolean().default(false)
  }),
  factset: z.object({
    username: z.string().default(''),
    apiKey: z.string().default(''),
    enabled: z.boolean().default(false)
  }),
  alphaVantage: z.object({
    apiKey: z.string().default(''),
    enabled: z.boolean().default(false)
  })
});

export const CompaniesArraySchema = z.array(CompanySchema);
export const AnalystsArraySchema = z.array(AnalystSchema);
