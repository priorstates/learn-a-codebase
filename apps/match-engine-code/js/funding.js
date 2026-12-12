// The Funding view's lanes: the premium each proposer measures, the minute's sample, the hour's rate and
// funding index, and how an account pays or receives. Code in x/perpetuals, x/clob/memclob, x/subaccounts, app/.
const P = 'protocol/';
const f = (file, ...names) => names.map(n => [P + file, n]);
const PERP = 'x/perpetuals/keeper/perpetual.go', MEM = 'x/clob/memclob/memclob.go', TIER = 'x/perpetuals/types/liquidity_tier.go';
const SUB = 'x/subaccounts/keeper/subaccount.go', UPD = 'x/subaccounts/lib/updates.go';

export const FUNDING = [
  { id: 'vote', steps: [
    { id: 'v_tx', fns: [...f('app/prepare/prepare_proposal.go', 'GetAddPremiumVotesTx'), ...f(PERP, 'GetAddPremiumVotes', 'sampleAllPerpetuals')] },
    { id: 'v_index', fns: f('x/prices/keeper/market_price.go', 'GetMarketIdToValidIndexPrice') },
    { id: 'v_impact', fns: f(MEM, 'getImpactPriceSubticks') },
    { id: 'v_premium', fns: [...f('x/clob/keeper/get_price_premium.go', 'GetPricePremiumForPerpetual'), ...f(MEM, 'GetPricePremium', 'getPricePremiumFromSide')] },
    { id: 'v_limit', fns: [...f(PERP, 'getLiquidityTiertoMaxAbsPremiumVotePpm'), ...f(TIER, 'GetMaxAbsFundingClampPpm')] },
  ] },
  { id: 'sample', steps: [
    { id: 's_check', fns: [...f('app/process/funding_premium_votes.go', 'DecodeAddPremiumVotesTx'), ...f('x/perpetuals/types/message_add_premium_votes.go', 'ValidateBasic')] },
    { id: 's_store', fns: [...f('x/perpetuals/keeper/msg_server_add_premium_votes.go', 'AddPremiumVotes'), ...f(PERP, 'PerformStatefulPremiumVotesValidation', 'addToPremiumStore')] },
    { id: 's_trust' },
    { id: 's_minute', fns: [...f('x/perpetuals/abci.go', 'EndBlocker'), ...f(PERP, 'MaybeProcessNewFundingSampleEpoch')] },
    { id: 's_median', fns: f(PERP, 'processPremiumVotesIntoSamples', 'processStoredPremiums') },
  ] },
  { id: 'tick', steps: [
    { id: 't_hour', fns: f(PERP, 'MaybeProcessNewFundingTickEpoch') },
    { id: 't_avg', fns: f(PERP, 'processStoredPremiums', 'GetRemoveSampleTailsFunc') },
    { id: 't_rate' },
    { id: 't_clamp', fns: f(TIER, 'GetMaxAbsFundingClampPpm') },
    { id: 't_delta', fns: f('x/perpetuals/funding/funding.go', 'GetFundingIndexDelta') },
    { id: 't_index', fns: f(PERP, 'ModifyFundingIndex') },
  ] },
  { id: 'settle', steps: [
    { id: 'p_lazy', fns: f(SUB, 'getSettledUpdates') },
    { id: 'p_amount', fns: f('x/perpetuals/lib/lib.go', 'GetSettlementPpmWithPerpetual') },
    { id: 'p_balance', fns: f(UPD, 'GetSettledSubaccountWithPerpetuals') },
    { id: 'p_save', fns: f(SUB, 'UpdateSubaccounts') },
    { id: 'p_checks', fns: [...f(SUB, 'CanUpdateSubaccounts'), ...f('daemons/liquidation/client/sub_task_runner.go', 'CheckSubaccountCollateralization')] },
    { id: 'p_new', fns: f(UPD, 'CalculateUpdatedPerpetualPositions') },
  ] },
];
