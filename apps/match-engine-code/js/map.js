// The matching engine's code as steps a trade passes through. Paths are relative to the repository.
export const DEFAULTS = {
  root: '',  // empty: main.py finds the repository (see _root)
};
const C = 'protocol/x/clob/';

// key: { functionName: 'what it does' } — shown starred in the outline.
export const STEPS = [
  { id: 'in', files: [
    { path: C + 'ante/clob.go', key: { AnteHandle: 'Runs place and cancel messages against the memclob when a transaction is checked' } },
    { path: C + 'keeper/msg_server_place_order.go', key: { PlaceOrder: 'Message handler for an order delivered in a block', HandleMsgPlaceOrder: 'Places the stateful order and emits its events' } },
    { path: C + 'keeper/orders.go', key: {
      PlaceShortTermOrder: 'Validates a short-term order, then hands it to the memclob',
      PlaceStatefulOrder: 'Validates and stores a long-term or conditional order',
      PerformStatefulOrderValidation: 'The checks every order must pass against state',
      PlaceStatefulOrdersFromLastBlock: 'Puts stateful orders from the last block on the book',
      AddOrderToOrderbookSubaccountUpdatesCheck: 'Collateral check before an order rests on the book' } },
    { path: C + 'types/order.go', key: {} },
  ] },
  { id: 'match', files: [
    { path: C + 'memclob/memclob.go', key: {
      PlaceOrder: 'Entry point: validate, match while the order crosses, rest what is left',
      matchOrder: 'Matches one taker order against the book; discards everything on error',
      mustPerformTakerOrderMatching: 'The matching loop: walks the best levels on the other side, price then time',
      mustUpdateMemclobStateWithMatches: 'Applies the matches: fill amounts, removals, the operations queue',
      validateNewOrder: 'Checks an order against in-memory state (replacement, post-only, minimum size)',
      mustAddOrderToOrderbook: 'Rests the unfilled remainder on the book',
      resizeReduceOnlyMatchIfNecessary: 'Shrinks a fill so a reduce-only order never flips the position',
      PlacePerpetualLiquidation: 'A liquidation order matched as a taker',
      ReplayOperations: 'Replays local operations after a block is committed',
      PurgeInvalidMemclobState: 'Drops filled, expired and cancelled orders after a block' } },
    { path: C + 'types/memclob.go', key: { MemClob: 'The interface the keeper uses to reach the matching engine' } },
    { path: C + 'types/mem_clob_keeper.go', key: { MemClobKeeper: 'What the matching engine may ask of the keeper' } },
  ] },
  { id: 'book', files: [
    { path: C + 'memclob/orderbook.go', key: {
      Orderbook: 'Bids and asks by price level, best bid and ask, per-subaccount open orders',
      takerCrossesBook: 'Does this taker overlap the other side?',
      getBestOrderOnSide: 'First order of the best level',
      findNextBestLevelOrder: 'Next maker order in price-time priority',
      findNextBestSubticks: 'Next non-empty price level',
      mustAddOrderToOrderbook: 'Adds an order to its level',
      mustRemoveOrder: 'Removes an order and updates best bid / ask' } },
    { path: C + 'types/orderbook.go', key: {
      Level: 'One price level: a linked list of orders in time order',
      MatchableOrder: 'What an order or a liquidation must offer to be matched',
      OrderStatus: 'Why an order was accepted, resized or rejected',
      TakerOrderStatus: 'Result of matching a taker order' } },
    { path: C + 'types/order_id.go', key: {} },
  ] },
  { id: 'ops', files: [
    { path: C + 'types/operations_to_propose.go', key: {
      OperationsToPropose: 'The queue of placements, matches and removals for the next block',
      MustAddMatchToOperationsQueue: 'Records a match of a taker with its maker fills',
      GetOperationsToPropose: 'The queue as raw operations for the block proposal' } },
    { path: C + 'types/operation.go', key: {} },
    { path: C + 'types/internal_operation.go', key: {} },
    { path: C + 'types/matches.go', key: {} },
    { path: C + 'types/match_with_orders.go', key: { MatchWithOrders: 'One maker–taker fill with both orders', Validate: 'Stateless checks of a match (sides, prices cross, same pair)' } },
    { path: C + 'types/message_proposed_operations.go', key: { ValidateAndTransformRawOperations: 'Decodes and checks the operations of a proposed block' } },
  ] },
  { id: 'block', files: [
    { path: C + 'abci.go', key: {
      EndBlocker: 'Expires orders, triggers conditional orders, records the block\'s events',
      PrepareCheckState: 'After commit: replay local operations, liquidate, deleverage, purge the memclob' } },
    { path: C + 'keeper/msg_server_proposed_operations.go', key: { ProposedOperations: 'The first message of every block: the proposer\'s matches' } },
    { path: C + 'keeper/process_operations.go', key: {
      ProcessProposerOperations: 'Validates and applies the proposer\'s operations to state',
      ProcessInternalOperations: 'Dispatches each operation by kind',
      PersistMatchOrdersToState: 'Applies an order-to-order match',
      PersistMatchLiquidationToState: 'Applies a liquidation match',
      PersistMatchDeleveragingToState: 'Applies a deleveraging match',
      PersistOrderRemovalToState: 'Checks and applies a forced order removal' } },
    { path: C + 'keeper/process_operations_stateful_validation.go', key: {} },
    { path: C + 'keeper/process_proposer_matches_events.go', key: {} },
  ] },
  { id: 'fill', files: [
    { path: C + 'keeper/process_single_match.go', key: {
      ProcessSingleMatch: 'One fill: validation, fees, subaccount updates, fill amounts. Used by matching and by block processing',
      persistMatchedOrders: 'Moves balances and positions for maker and taker, pays fees and revenue shares',
      setOrderFillAmountsAndPruning: 'Writes the new fill amounts' } },
    { path: C + 'keeper/order_state.go', key: {} },
    { path: C + 'keeper/match_state.go', key: {} },
    { path: C + 'types/quantums.go', key: {} },
  ] },
  { id: 'liq', files: [
    { path: C + 'keeper/liquidations.go', key: {
      LiquidateSubaccountsAgainstOrderbook: 'Each block: liquidate what can be, against the book',
      PlacePerpetualLiquidation: 'Places a liquidation order and handles what stays unfilled',
      GetFillablePrice: 'The worst price a liquidation may fill at',
      GetBankruptcyPriceInQuoteQuantums: 'The price at which the account is worth zero',
      GetLiquidationInsuranceFundDelta: 'What the insurance fund pays or receives' } },
    { path: C + 'keeper/deleveraging.go', key: {
      MaybeDeleverageSubaccount: 'Deleverages when a liquidation could not be filled',
      OffsetSubaccountPerpetualPosition: 'Finds the accounts to offset the position against',
      ProcessDeleveraging: 'Applies one deleveraging fill to both accounts' } },
    { path: C + 'types/liquidation_order.go', key: { LiquidationOrder: 'A liquidation as a matchable taker order' } },
    { path: C + 'types/match_perpetual_liquidation.go', key: {} },
    { path: C + 'types/match_perpetual_deleveraging.go', key: {} },
  ] },
];

export const ALL_PATHS = STEPS.flatMap(s => s.files.map(f => f.path));
export const START = { path: C + 'memclob/memclob.go', fn: 'PlaceOrder' };
