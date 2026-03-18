# Berca Product Acquisition Matrix

A web application for evaluating and ranking products for strategic acquisition decisions.

## Features

- **Role-Based Evaluation**: Three teams (TPS, PS, SD) evaluate products independently
- **Link-Based Access**: Share unique evaluation links without requiring login
- **Automated Scoring**: Weighted score calculation with decision status
- **Mobile Friendly**: Responsive design works on all devices
- **Real-time Dashboard**: Live ranking of products by final score

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Database**: PostgreSQL via Supabase
- **Styling**: Tailwind CSS
- **Deployment**: Vercel (recommended)

## Getting Started

### 1. Install Dependencies

```bash
cd berca-pam
npm install
```

### 2. Set Up Environment Variables

Copy `.env.example` to `.env.local` and fill in your Supabase credentials:

```bash
cp .env.example .env.local
```

Edit `.env.local`:
```
NEXT_PUBLIC_SUPABASE_URL=your-project-url.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_KEY=your-service-role-key
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 3. Set Up Database

Run the SQL schema in your Supabase SQL Editor:

1. Go to Supabase Dashboard → SQL Editor
2. Copy contents of `../schema.sql`
3. Run the SQL script

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Project Structure

```
berca-pam/
├── app/
│   ├── dashboard/          # Product ranking dashboard
│   ├── products/
│   │   ├── new/            # Create new product
│   │   └── [id]/           # Product detail & invite links
│   ├── evaluate/[token]/   # Evaluation form (token-based access)
│   ├── api/                # API routes
│   ├── submission-success/ # Success page after submission
│   ├── invalid-token/      # Error pages
│   ├── token-expired/
│   └── token-used/
├── components/
│   ├── TPSForm.tsx         # Technical evaluation form
│   ├── PSForm.tsx          # Strategic evaluation form
│   └── SDForm.tsx          # Sales evaluation form
├── lib/
│   ├── supabase.ts         # Supabase client & types
│   └── scoring.ts          # Score calculation utilities
└── schema.sql              # Database schema
```

## Scoring Logic

### TPS Score (Technical Product Specialist)
- Technical Fit (1-5)
- Implementation Complexity (1-5)
- Learning Effort (1-5)
- Principal Support (1-5)
- Legal Checklist Bonus: TKDN, ISO, PCI DSS, SOC2, GDPR

```
TPS Score = (Core Average × 80%) + (Legal Score × 20%)
Legal Score = MAX(1, count of certifications)
```

### PS Score (Product Specialist)
- Strategic Alignment (1-5)
- Vendor Value (1-5)
- Portfolio Synergy (1-5)
- Growth Potential (1-5)
- Investment vs Return (1-5)

### SD Score (Sales Director)
- Market Demand (1-5)
- Strategic Gain (1-5)
- Revenue Potential (1-5)
- Competitive Position (1-5)
- Sales Complexity (1-5)

### Final Weighted Score
```
Final Score = (Sales × 40%) + (TPS × 30%) + (PS × 30%)
```

### Decision Status
| Score | Decision |
|-------|----------|
| ≥ 4.0 | ACQUIRE & INVEST |
| ≥ 3.0 | SELECTIVE |
| ≥ 2.0 | OPPORTUNISTIC |
| < 2.0 | REJECT |

## Workflow

1. **Admin** creates a new product in the system
2. **Admin** generates evaluation links for TPS, PS, and SD
3. **Evaluators** receive links via email and submit scores
4. **System** automatically calculates weighted scores
5. **Dashboard** updates with product ranking and decision status

## Deployment

### Deploy to Vercel

1. Push code to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy

### Supabase Setup

1. Create new project at [supabase.com](https://supabase.com)
2. Run `schema.sql` in SQL Editor
3. Copy API keys to environment variables

## License

Internal use only - Berca

## Support

For questions or issues, contact the development team.
