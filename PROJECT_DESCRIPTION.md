# Project Description

**Deployed Frontend URL:** 
https://crowdfunding-omega-topaz.vercel.app/campaigns

**Solana Program ID:** 
Devnet: 5PaKWoMn8ZrpyUyq7PMHS1h3CLDjzM2ttmKgvXWxKBjs

## Project Overview

### Description
A decentralized crowdfunding platform built on Solana that allows users to create fundraising campaigns and receive contributions from the community. Campaign creators can set funding goals and withdraw funds once their target is reached. Contributors can support campaigns by sending SOL directly to campaign accounts. The platform uses Program Derived Addresses (PDAs) to ensure secure and deterministic campaign account creation.

### Key Features

- **Campaign Creation**: Users can create crowdfunding campaigns with custom titles, descriptions, and funding targets
- **Secure Contributions**: Contributors can send SOL to campaigns with built-in validation and security checks
- **Goal-Based Withdrawals**: Campaign creators can only withdraw funds after reaching their funding target
- **Campaign Status Tracking**: Real-time tracking of funding progress and campaign activity status
- **PDA-Based Security**: Uses Program Derived Addresses for deterministic and secure campaign account generation
- **Frontend Integration**: Complete web interface for easy interaction with campaigns
  
### How to Use the dApp

1. **Connect Wallet**: Connect your Solana wallet on Devnet (Phantom, Solflare, etc.) to the application
2. **Create Campaign**: 
   - Navigate to "Create Campaign"
   - Enter campaign title, description, and target amount in SOL
   - Submit transaction to create your campaign
3. **Browse Campaigns**: View all active campaigns or filter to see only your created campaigns
4. **Contribute to Campaigns**:
   - Select a campaign from the list
   - Click "Contribute" and enter the amount in SOL
   - Confirm the transaction to send your contribution
5. **Withdraw Funds** (Campaign Creators Only):
   - Navigate to your campaign details
   - Click "Withdraw" once the target amount is reached
   - Confirm transaction to receive the funds

## Program Architecture
The crowdfunding program follows a simple yet secure architecture with three main instructions and one primary account structure. Campaign accounts are created using PDAs with seeds derived from the creator's public key and campaign title, ensuring uniqueness and deterministic addresses.

### PDA Usage
The program uses PDAs to create deterministic campaign accounts that can be derived from known inputs.

**PDAs Used:**
- **Campaign PDA**: Seeds = ["campaign", creator_pubkey, title_bytes]
  - Ensures each creator can have multiple campaigns with unique titles
  - Provides deterministic address generation for frontend integration
  - Prevents address collisions and ensures campaign uniqueness

### Program Instructions

**Instructions Implemented:**
- **create_campaign**: Creates a new crowdfunding campaign with title, description, and target amount
- **contribute**: Allows users to contribute SOL to active campaigns, transferring funds to the campaign account
- **withdraw**: Enables campaign creators to withdraw funds once the target amount is reached and deactivates the campaign

### Account Structure

```rust
#[account]
#[derive(InitSpace)]
pub struct Campaign {
    pub creator: Pubkey,        // Campaign creator's public key
    #[max_len(50)]
    pub title: String,          // Campaign title (max 50 chars)
    #[max_len(200)]
    pub description: String,    // Campaign description (max 200 chars)
    pub target_amount: u64,     // Funding target in lamports
    pub current_amount: u64,    // Current funding amount in lamports
    pub is_active: bool,        // Campaign status (active/inactive)
}
```

## Testing

### Test Coverage
Comprehensive test suite covering both successful operations and error conditions.

**Happy Path Tests:**
- **Campaign Creation**: Successfully creates campaigns with valid parameters
- **Contribution**: Contributors can send SOL to active campaigns
- **Withdrawal**: Creators can withdraw funds after reaching target amount

**Unhappy Path Tests:**
- **Inactive Campaign Contribution**: Prevents contributions to inactive campaigns
- **Early Withdrawal**: Blocks withdrawal attempts before target is reached
- **Unauthorized Access**: Ensures only campaign creators can withdraw funds

### Running Tests
Install anchor from cargo or globally from npm if required.
```bash
# Commands to run your tests
cd anchor_project
npm i
anchor test
```


### Additional Notes for Evaluators

- After contributing or withdrawing or creating campaign, there's a delay of one second in useEffect to fetch latest data from blockchain, not sure if this is the proper way of doing it
- The program uses lamports for internal calculations but the frontend displays amounts in SOL for better UX
- Campaign PDAs are deterministic, allowing easy frontend integration without storing addresses
- The withdraw function includes rent-exemption calculations to maintain account viability
- All monetary transfers use Solana's native system program for maximum security
- Error handling includes custom error codes for better debugging and user feedback