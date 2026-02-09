use anchor_lang::prelude::*;

declare_id!("H48tdDKa3ewNFcPTJS7Ekx4PWkyzy8kFNuv1qQPxQQBB");

#[program]
pub mod my_counter_program {
    use super::*;

    pub fn initialize(ctx: Context<Initialize>) -> Result<()> {
        ctx.accounts.counter.count=0;
        Ok(())
    }
    pub fn increment(ctx:Context<Increment>)->Result<()>{
        ctx.accounts.counter.count+=1;
        Ok(())
    }
}


#[account]
pub struct Counter {
    pub count: u64,
}


#[derive(Accounts)]
pub struct Initialize<'info>{
    #[account(
        init,
        payer=user,
        space=8+8,
        seeds=[b"counter",user.key().as_ref()],
        bump
    )]
    pub counter:Account<'info,Counter>,

    #[account(mut)]
    pub user:Signer<'info>,
    pub system_program:Program<'info,System>
}

#[derive(Accounts)]
pub struct Increment<'info>{
        #[account(
        mut,
        seeds = [b"counter", user.key().as_ref()],
        bump
    )]
    pub counter: Account<'info, Counter>,

    pub user:Signer<'info>

}