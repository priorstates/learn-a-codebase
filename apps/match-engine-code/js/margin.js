// The Margin view's lanes: when margin is checked, the check itself, how the numbers are made, and what a
// failed check leads to. Most of this code is outside x/clob (subaccounts, perpetuals, lib/margin).
const P = 'protocol/';
const f = (file, ...names) => names.map(n => [P + file, n]);
const SUB = 'x/subaccounts/keeper/subaccount.go', SLIB = 'x/subaccounts/lib/updates.go', LEV = 'x/subaccounts/keeper/leverage.go';
const PLIB = 'x/perpetuals/lib/lib.go', TIER = 'x/perpetuals/types/liquidity_tier.go', RISK = 'lib/margin/risk.go';
const MOVE = 'x/subaccounts/keeper/transfer.go', LIQ = 'x/clob/keeper/liquidations.go';

export const MARGIN = [
  { id: 'when', list: true, steps: [
    { id: 'w_fill', fns: [...f('x/clob/keeper/process_single_match.go', 'persistMatchedOrders'), ...f(SUB, 'UpdateSubaccounts')] },
    { id: 'w_move', fns: f(MOVE, 'WithdrawFundsFromSubaccountToAccount', 'TransferFundsFromSubaccountToSubaccount') },
    { id: 'w_liq', fns: f(LIQ, 'IsLiquidatable') },
    { id: 'w_lev', fns: f(LEV, 'UpdateLeverage', 'checkNewLeverageAgainstMarginRequirements') },
  ] },
  { id: 'check', steps: [
    { id: 'c_gather', fns: f(SUB, 'GetAllRelevantPerpetuals') },
    { id: 'c_settle', fns: [...f(SUB, 'getSettledUpdates'), ...f(SLIB, 'GetSettledSubaccountWithPerpetuals')] },
    { id: 'c_isolated', fns: f('x/subaccounts/keeper/isolated_subaccount.go', 'checkIsolatedSubaccountConstraints') },
    { id: 'c_gate', fns: f(SUB, 'internalCanUpdateSubaccountsWithLeverage') },
    { id: 'c_oi', fns: f('x/subaccounts/lib/oimf.go', 'GetDeltaOpenInterestFromUpdates') },
    { id: 'c_new', fns: f(SLIB, 'GetRiskForSettledUpdate', 'CalculateUpdatedSubaccount') },
    { id: 'c_initial', fns: f(RISK, 'IsInitialCollateralized') },
    { id: 'c_safer', fns: [...f(SLIB, 'IsValidStateTransitionForUndercollateralizedSubaccount'), ...f(RISK, 'Cmp')] },
    { id: 'c_apply', fns: f(SUB, 'UpdateSubaccounts') },
  ] },
  { id: 'numbers', steps: [
    { id: 'n_value', fns: f(PLIB, 'GetNetNotionalInQuoteQuantums') },
    { id: 'n_im', fns: f(TIER, 'GetInitialMarginQuoteQuantums') },
    { id: 'n_oi', fns: f(TIER, 'GetAdjustedInitialMarginPpm') },
    { id: 'n_lev', fns: f(LEV, 'GetMinImfForPerpetual') },
    { id: 'n_mm', fns: f(PLIB, 'GetMarginRequirementsInQuoteQuantums') },
    { id: 'n_sum', fns: [...f(SLIB, 'GetRiskForSubaccount'), ...f(RISK, 'AddInPlace')] },
  ] },
  { id: 'fail', list: true, steps: [
    { id: 'f_match', fns: f('x/clob/memclob/memclob.go', 'mustPerformTakerOrderMatching') },
    { id: 'f_block', fns: f('x/clob/keeper/process_operations.go', 'PersistMatchOrdersToState') },
    { id: 'f_liq', fns: [...f(RISK, 'IsLiquidatable'), ...f(LIQ, 'LiquidateSubaccountsAgainstOrderbook')] },
    { id: 'f_delev', fns: f('x/clob/keeper/deleveraging.go', 'CanDeleverageSubaccount') },
  ] },
];
