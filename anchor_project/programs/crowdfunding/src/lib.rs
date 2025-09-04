use anchor_lang::{prelude::*, system_program};

declare_id!("5PaKWoMn8ZrpyUyq7PMHS1h3CLDjzM2ttmKgvXWxKBjs");

#[program]
pub mod crowdfunding {
    use super::*;

    pub fn create_campaign(
        ctx: Context<CreateCampaign>,
        title: String,
        description: String,
        target_amount: u64,
    ) -> Result<()> {
        let campaign = &mut ctx.accounts.campaign;
        campaign.creator = ctx.accounts.creator.key();
        campaign.title = title;
        campaign.description = description;
        campaign.target_amount = target_amount;
        campaign.current_amount = 0;
        campaign.is_active = true;
        Ok(())
    }

    pub fn contribute(ctx: Context<Contribute>, amount: u64) -> Result<()> {
        let contributor = &mut ctx.accounts.contributor;
        let system_program = &mut ctx.accounts.system_program;
        let campaign = &mut ctx.accounts.campaign;
        
        require!(campaign.is_active, CrowdfundingError::CampaignInactive);

        let cpi_context = CpiContext::new(
            system_program.to_account_info(),
            system_program::Transfer {
                from: contributor.to_account_info(),
                to: campaign.to_account_info()
            }
        );

        system_program::transfer(cpi_context, amount)?;
        campaign.current_amount += amount;
        Ok(())
    }

    pub fn withdraw(ctx: Context<Withdraw>) -> Result<()> {
        let campaign = &mut ctx.accounts.campaign;
        let creator = &mut ctx.accounts.creator;
        
        require!(campaign.creator == creator.key(), CrowdfundingError::Unauthorized);
        require!(campaign.current_amount >= campaign.target_amount, CrowdfundingError::TargetNotReached);
        
        let rent_balance = Rent::get()?.minimum_balance(campaign.to_account_info().data_len());        

        let amount = **campaign.to_account_info().lamports.borrow() - rent_balance;
        **campaign.to_account_info().try_borrow_mut_lamports()? -= amount; 
        **creator.to_account_info().try_borrow_mut_lamports()? += amount;
        
        campaign.is_active = false;
        Ok(())
    }
}

#[derive(Accounts)]
#[instruction(title: String)]
pub struct CreateCampaign<'info> {
    #[account(
        init,
        payer = creator,
        space = 8 + Campaign::INIT_SPACE,
        seeds = [b"campaign", creator.key().as_ref(), title.as_bytes()],
        bump
    )]
    pub campaign: Box<Account<'info, Campaign>>,
    #[account(mut)]
    pub creator: Signer<'info>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct Contribute<'info> {
    #[account(mut)]
    pub campaign: Box<Account<'info, Campaign>>,
    #[account(mut)]
    pub contributor: Signer<'info>,
    pub system_program: Program<'info, System>
}

#[derive(Accounts)]
pub struct Withdraw<'info> {
    #[account(mut)]
    pub campaign: Box<Account<'info, Campaign>>,
    #[account(mut)]
    pub creator: Signer<'info>,
}

#[account]
#[derive(InitSpace)]
pub struct Campaign {
    pub creator: Pubkey,
    #[max_len(50)]
    pub title: String,
    #[max_len(200)]
    pub description: String,
    pub target_amount: u64,
    pub current_amount: u64,
    pub is_active: bool,
}

#[error_code]
pub enum CrowdfundingError {
    #[msg("Campaign is not active")]
    CampaignInactive,
    #[msg("Unauthorized access")]
    Unauthorized,
    #[msg("Target amount not reached")]
    TargetNotReached,
}
