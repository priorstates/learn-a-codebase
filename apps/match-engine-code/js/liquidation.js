// The Liquidation view's lanes: finding the accounts, building the order, matching it, and the block (with
// deleveraging when nothing fills). Code in x/clob/keeper, x/clob/memclob and daemons/liquidation.
const P = 'protocol/';
const f = (file, ...names) => names.map(n => [P + file, n]);
const LIQ = 'x/clob/keeper/liquidations.go', DEL = 'x/clob/keeper/deleveraging.go', MEM = 'x/clob/memclob/memclob.go';
const DAEMON = 'daemons/liquidation/client/sub_task_runner.go', OPS = 'x/clob/keeper/process_operations.go';
const ONE = 'x/clob/keeper/process_single_match.go';

export const LIQUIDATION = [
  { id: 'find', steps: [
    { id: 'daemon', fns: f(DAEMON, 'RunLiquidationDaemonTaskLoop', 'CheckSubaccountCollateralization') },
    { id: 'after', fns: f('x/clob/abci.go', 'PrepareCheckState') },
    { id: 'pick', fns: [...f(LIQ, 'LiquidateSubaccountsAgainstOrderbook', 'EnsureIsLiquidatable')] },
    { id: 'sort', fns: f(LIQ, 'SortLiquidationOrders') },
  ] },
  { id: 'order', steps: [
    { id: 'which', fns: f(LIQ, 'GetPerpetualPositionToLiquidate') },
    { id: 'size', fns: f(LIQ, 'GetLiquidatablePositionSizeDelta', 'GetMaxAndMinPositionNotionalLiquidatable', 'GetSubaccountMaxNotionalLiquidatable') },
    { id: 'bankrupt', fns: f(LIQ, 'GetBankruptcyPriceInQuoteQuantums') },
    { id: 'fillable', fns: f(LIQ, 'GetFillablePrice') },
    { id: 'ticks', fns: [...f(LIQ, 'ConvertFillablePriceToSubticks'), ...f('x/clob/types/liquidation_order.go', 'NewLiquidationOrder')] },
  ] },
  { id: 'match', steps: [
    { id: 'place', fns: [...f(LIQ, 'PlacePerpetualLiquidation'), ...f(MEM, 'PlacePerpetualLiquidation', 'matchOrder')] },
    { id: 'loop', fns: f(MEM, 'mustPerformTakerOrderMatching') },
    { id: 'fee', fns: f(LIQ, 'validateMatchedLiquidation', 'GetLiquidationInsuranceFundDelta') },
    { id: 'limits', fns: [...f(LIQ, 'validateLiquidationAgainstSubaccountBlockLimits'), ...f(DEL, 'IsValidInsuranceFundDelta')] },
    { id: 'queue', fns: [...f('x/clob/types/operations_to_propose.go', 'MustAddMatchToOperationsQueue'), ...f('x/clob/keeper/liquidations_state.go', 'MustUpdateSubaccountPerpetualLiquidated')] },
  ] },
  { id: 'settle', steps: [
    { id: 'persist', fns: [...f(OPS, 'PersistMatchLiquidationToState'), ...f('x/clob/keeper/process_operations_stateful_validation.go', 'ValidateLiquidationOrderAgainstProposedLiquidation')] },
    { id: 'pay', fns: [...f(ONE, 'ProcessSingleMatch', 'persistMatchedOrders'), ...f('x/subaccounts/keeper/transfer.go', 'TransferInsuranceFundPayments')] },
    { id: 'delev', fns: f(DEL, 'DeleverageSubaccounts', 'MaybeDeleverageSubaccount', 'CanDeleverageSubaccount') },
    { id: 'offset', fns: [...f(DEL, 'OffsetSubaccountPerpetualPosition', 'ProcessDeleveraging'), ...f(OPS, 'PersistMatchDeleveragingToState')] },
    { id: 'gate', fns: f(DEL, 'GateWithdrawalsIfNegativeTncSubaccountSeen') },
  ] },
];
