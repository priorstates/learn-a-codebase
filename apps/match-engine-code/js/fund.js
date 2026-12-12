// The Insurance fund view's lanes: what the fund is, how much each liquidation fill pays in or takes out,
// how the money moves, and what happens when it cannot pay. Code in x/clob, x/subaccounts, x/perpetuals.
const P = 'protocol/';
const f = (file, ...names) => names.map(n => [P + file, n]);
const LIQ = 'x/clob/keeper/liquidations.go', DEL = 'x/clob/keeper/deleveraging.go', MOVE = 'x/subaccounts/keeper/transfer.go';
const SUB = 'x/subaccounts/keeper/subaccount.go', PERP = 'x/perpetuals/keeper/perpetual.go';

export const FUND = [
  { id: 'what', list: true, steps: [
    { id: 'a_account', fns: [...f(PERP, 'GetInsuranceFundModuleAddress'), ...f(SUB, 'GetInsuranceFundBalance')] },
    { id: 'a_isolated', fns: f(PERP, 'GetInsuranceFundName', 'IsIsolatedPerpetual') },
    { id: 'a_pool', fns: f(SUB, 'GetCollateralPoolFromPerpetualId') },
    { id: 'a_in', fns: f('app/module_accounts.go', 'BlockedAddresses') },
  ] },
  { id: 'amount', steps: [
    { id: 'd_bankrupt', fns: f(LIQ, 'GetBankruptcyPriceInQuoteQuantums') },
    { id: 'd_delta', fns: f(LIQ, 'GetLiquidationInsuranceFundDelta') },
    { id: 'd_fee' },
    { id: 'd_pay' },
    { id: 'd_enough', fns: [...f(LIQ, 'validateMatchedLiquidation'), ...f(DEL, 'IsValidInsuranceFundDelta')] },
    { id: 'd_cap', fns: f(LIQ, 'validateLiquidationAgainstSubaccountBlockLimits', 'GetSubaccountMaxInsuranceLost') },
  ] },
  { id: 'move', steps: [
    { id: 'm_move', fns: f(MOVE, 'TransferInsuranceFundPayments') },
    { id: 'm_account', fns: f('x/clob/keeper/process_single_match.go', 'persistMatchedOrders') },
    { id: 'm_count', fns: f('x/clob/keeper/liquidations_state.go', 'UpdateSubaccountLiquidationInfo') },
    { id: 'm_twice', fns: [...f('x/clob/memclob/memclob.go', 'mustPerformTakerOrderMatching'), ...f('x/clob/keeper/process_operations.go', 'PersistMatchLiquidationToState')] },
    { id: 'm_metric', fns: [...f('x/clob/abci.go', 'EndBlocker'), ...f(SUB, 'GetCrossInsuranceFundBalance')] },
  ] },
  { id: 'cannot', list: true, steps: [
    { id: 'x_short', fns: f('x/clob/memclob/memclob.go', 'mustPerformTakerOrderMatching') },
    { id: 'x_delev', fns: f(DEL, 'getDeleveragingQuoteQuantumsDelta', 'ProcessDeleveraging') },
    { id: 'x_final', fns: [...f('x/clob/keeper/final_settlement.go', 'transitionToFinalSettlement'), ...f(MOVE, 'TransferIsolatedInsuranceFundToCross')] },
    { id: 'x_upgrade', fns: f('x/listing/keeper/listing.go', 'UpgradeIsolatedPerpetualToCross') },
  ] },
];
