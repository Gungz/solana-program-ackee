# Crowdfunding Frontend

A Next.js frontend for the Solana crowdfunding program.

## Features

- **Campaign List**: View all campaigns with filtering by creator
- **Campaign Creation**: Create new crowdfunding campaigns
- **Campaign Details**: View detailed information about campaigns
- **Contribution**: Contribute SOL to campaigns
- **Withdrawal**: Campaign creators can withdraw funds
- **Wallet Integration**: Connect Solana wallets to interact with campaigns

## Pages

- `/campaigns` - List all campaigns with "My Campaigns" filter
- `/campaigns/create` - Create a new campaign
- `/campaigns/[address]` - View campaign details
- `/campaigns/[address]/contribute` - Contribute to a campaign
- `/campaigns/[address]/withdraw` - Withdraw funds (creator only)

## Getting Started

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser

## Generated Client

The frontend uses a generated client from the Solana IDL file located in `src/lib/generated/`. This client provides type-safe interactions with the crowdfunding program.

## Components

- `CampaignList` - Displays campaigns with search and filtering
- `CreateCampaign` - Form for creating new campaigns
- `CampaignDetail` - Shows detailed campaign information
- `ContributeForm` - Form for contributing to campaigns
- `WithdrawForm` - Form for withdrawing funds

## Hooks

- `useCrowdfunding` - Provides access to the crowdfunding client