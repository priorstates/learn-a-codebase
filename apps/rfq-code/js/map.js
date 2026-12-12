// The RFQ code of 0x-protocol as steps. Paths are relative to the repository.
export const DEFAULTS = {
  root: '',  // empty: main.py finds the repository (see _root)
};
export const SRC = 'contracts/zero-ex/contracts/src/';
export const ZX = 'contracts/zero-ex/';
export const UTILS = 'packages/protocol-utils/src/';
const F = SRC + 'features/';

// key: { name: 'what it does' } — shown starred in the outline. A method is named Class.method.
export const STEPS = [
  { id: 'order', files: [
    { path: F + 'libs/LibNativeOrder.sol', key: {
      RfqOrder: 'The order a maker signs: two tokens, two amounts, who may fill it, expiry and salt',
      OrderStatus: 'INVALID, FILLABLE, FILLED, CANCELLED or EXPIRED',
      OrderInfo: 'An order\'s hash, status and how much of it is filled',
      getRfqOrderStructHash: 'Hash of the order\'s fields (EIP-712 struct hash)',
      OtcOrder: 'The later, leaner RFQ order: a nonce instead of a salt' } },
    { path: F + 'libs/LibSignature.sol', key: {
      Signature: 'Signature type plus v, r, s',
      getSignerOfHash: 'Recovers the address that signed a hash' } },
    { path: SRC + 'fixins/FixinEIP712.sol', key: { _getEIP712Hash: 'Struct hash + this chain and contract = the hash that is signed' } },
    { path: UTILS + 'orders.ts', key: {
      RfqOrder: 'The same order in TypeScript, for building and signing off-chain',
      'OrderBase.getHash': 'The order hash, as the contract computes it',
      'OrderBase.getSignatureWithKey': 'Signs the order with a private key',
      'OrderBase.getSignatureWithProviderAsync': 'Signs the order through a wallet',
      OtcOrder: 'The OTC order in TypeScript' } },
    { path: UTILS + 'signature_utils.ts', key: { SignatureType: 'EIP-712 or eth_sign', eip712SignTypedDataWithKey: 'Signs typed data with a key' } },
    { path: UTILS + 'eip712_utils.ts', key: { getExchangeProxyEIP712Hash: 'The Exchange Proxy\'s EIP-712 hash of a struct' } },
  ] },
  { id: 'fill', files: [
    { path: SRC + 'ZeroEx.sol', key: { fallback: 'The Exchange Proxy: finds the feature that implements the called function and runs it', getFunctionImplementation: 'Which contract implements a function' } },
    { path: F + 'NativeOrdersFeature.sol', key: { migrate: 'Registers the limit and RFQ order functions on the Exchange Proxy' } },
    { path: F + 'native_orders/NativeOrdersSettlement.sol', key: {
      fillRfqOrder: 'The taker fills up to an amount',
      fillOrKillRfqOrder: 'The taker fills exactly an amount, or the call fails',
      _fillRfqOrder: 'The same, called by other features: taker, payer and recipient can differ',
      _fillRfqOrderPrivate: 'The checks: fillable, right origin, right taker, signed by the maker; then settle',
      _settleOrder: 'Works out the amounts, records the fill and moves both tokens',
      registerAllowedRfqOrigins: 'A quote\'s origin lets other addresses send its fills',
      registerAllowedOrderSigner: 'A maker lets another address sign its orders' } },
    { path: F + 'interfaces/INativeOrdersFeature.sol', key: {} },
    { path: SRC + 'fixins/FixinTokenSpender.sol', key: {
      _transferERC20TokensFrom: 'Moves tokens from an owner who approved the Exchange Proxy',
      _getSpendableERC20BalanceOf: 'The smaller of an owner\'s balance and allowance' } },
  ] },
  { id: 'state', files: [
    { path: F + 'native_orders/NativeOrdersInfo.sol', key: {
      getRfqOrderInfo: 'Hash, status and filled amount of an RFQ order',
      getRfqOrderHash: 'The order\'s EIP-712 hash',
      getRfqOrderRelevantState: 'For checking before sending: status, what the maker can really pay, whether the signature is valid',
      _populateCommonOrderInfoFields: 'Filled? cancelled? expired? cancelled by salt? Otherwise fillable',
      _getActualFillableTakerTokenAmount: 'How much can be filled given the maker\'s balance and allowance',
      isValidOrderSigner: 'May this address sign for the maker?' } },
    { path: SRC + 'storage/LibNativeOrdersStorage.sol', key: { Storage: 'All that is kept on-chain: filled amount per order hash, minimum salts, allowed origins and signers' } },
    { path: F + 'interfaces/INativeOrdersEvents.sol', key: { RfqOrderFilled: 'Emitted for every RFQ fill', PairCancelledRfqOrders: 'Emitted when a maker cancels a pair by salt' } },
    { path: SRC + 'errors/LibNativeOrdersRichErrors.sol', key: {
      OrderNotFillableError: 'The order is filled, cancelled, expired or invalid',
      OrderNotFillableByOriginError: 'The transaction was not sent by an allowed origin',
      OrderNotSignedByMakerError: 'The signature is not the maker\'s' } },
  ] },
  { id: 'cancel', files: [
    { path: F + 'native_orders/NativeOrdersCancellation.sol', key: {
      cancelRfqOrder: 'The maker cancels one order',
      batchCancelRfqOrders: 'The maker cancels several orders',
      cancelPairRfqOrders: 'The maker cancels every order of a token pair below a salt',
      _cancelOrderHash: 'Marks the order hash as cancelled (the high bit of its filled amount)',
      _cancelPairRfqOrders: 'Raises the pair\'s minimum valid salt' } },
  ] },
  { id: 'ways', files: [
    { path: F + 'BatchFillNativeOrdersFeature.sol', key: { batchFillRfqOrders: 'Fills several RFQ orders in one transaction' } },
    { path: F + 'multiplex/MultiplexRfq.sol', key: { _batchSellRfqOrder: 'An RFQ order as one leg of a split swap; an expired or failing order is skipped' } },
    { path: F + 'multiplex/MultiplexFeature.sol', key: { _executeBatchSell: 'Splits a sale across several sources, RFQ among them' } },
    { path: SRC + 'transformers/FillQuoteTransformer.sol', key: { _fillRfqOrder: 'An RFQ order filled in the middle of a routed swap', transform: 'Fills the orders of a swap quote one after another' } },
    { path: F + 'MetaTransactionsFeature.sol', key: { _executeFillRfqOrderCall: 'Gasless: the taker signed, someone else sends; the taker is the signer', executeMetaTransaction: 'Runs a call the signer authorised off-chain' } },
    { path: F + 'MetaTransactionsFeatureV2.sol', key: { _executeFillRfqOrderCall: 'The same in the second version of meta-transactions' } },
  ] },
  { id: 'otc', files: [
    { path: F + 'OtcOrdersFeature.sol', key: {
      fillOtcOrder: 'The taker fills an OTC order',
      fillTakerSignedOtcOrder: 'Both sides signed: anyone the order allows can send it',
      _validateOtcOrder: 'Fillable, right taker, right origin, signed by the maker',
      _settleOtcOrder: 'Uses up the nonce and moves both tokens',
      getOtcOrderInfo: 'Valid while its nonce is above the last one used and it has not expired' } },
    { path: F + 'interfaces/IOtcOrdersFeature.sol', key: {} },
    { path: SRC + 'storage/LibOtcOrdersStorage.sol', key: { Storage: 'The last nonce used, per origin and bucket' } },
    { path: F + 'multiplex/MultiplexOtc.sol', key: {} },
  ] },
  { id: 'tests', files: [
    { path: ZX + 'test/features/native_orders_feature_test.ts', key: { 'fillRfqOrder()': 'Every way a fill can succeed or fail', 'getRfqOrderInfo()': 'The order\'s states', 'cancelRfqOrder()': 'Cancelling', 'registerAllowedRfqOrigins()': 'Allowed origins' } },
    { path: ZX + 'test/features/batch_fill_native_orders_test.ts', key: {} },
    { path: ZX + 'test/features/otc_orders_test.ts', key: {} },
    { path: ZX + 'tests/forked/MultiplexRfqTest.t.sol', key: {} },
    { path: ZX + 'tests/forked/RfqtV2Test.t.sol', key: {} },
    { path: 'packages/protocol-utils/test/orders_test.ts', key: {} },
  ] },
];

export const ALL_PATHS = STEPS.flatMap(s => s.files.map(f => f.path));
export const START = { path: F + 'native_orders/NativeOrdersSettlement.sol', fn: '_fillRfqOrderPrivate' };
