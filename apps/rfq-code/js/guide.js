// The Guide view's lanes: the quote off-chain, the ways a fill reaches the chain, what the contract checks and
// settles, and what comes after (cancelling, the OTC order). Each step names the functions behind it.
import { SRC, ZX, UTILS } from './map.js';
const F = SRC + 'features/';
const f = (file, ...names) => names.map(n => [file, n]);
const LIB = F + 'libs/LibNativeOrder.sol', SIG = F + 'libs/LibSignature.sol', TS = UTILS + 'orders.ts';
const SET = F + 'native_orders/NativeOrdersSettlement.sol', INFO = F + 'native_orders/NativeOrdersInfo.sol';
const CAN = F + 'native_orders/NativeOrdersCancellation.sol', STORE = SRC + 'storage/LibNativeOrdersStorage.sol';
const OTC = F + 'OtcOrdersFeature.sol', MTX = F + 'MetaTransactionsFeature.sol';

export const GUIDE = [
  { id: 'quote', steps: [
    { id: 'ask' },
    { id: 'order', fns: [...f(LIB, 'RfqOrder'), ...f(TS, 'RfqOrder')] },
    { id: 'who', fns: f(SET, 'registerAllowedRfqOrigins') },
    { id: 'hash', fns: [...f(LIB, 'getRfqOrderStructHash'), ...f(SRC + 'fixins/FixinEIP712.sol', '_getEIP712Hash'), ...f(TS, 'OrderBase.getHash')] },
    { id: 'sign', fns: [...f(TS, 'OrderBase.getSignatureWithKey'), ...f(UTILS + 'signature_utils.ts', 'eip712SignTypedDataWithKey'), ...f(SIG, 'Signature')] },
    { id: 'ready', fns: f(INFO, 'getRfqOrderRelevantState', '_getActualFillableTakerTokenAmount') },
  ] },
  { id: 'send', list: true, steps: [
    { id: 'proxy', fns: f(SRC + 'ZeroEx.sol', 'fallback') },
    { id: 'direct', fns: f(SET, 'fillRfqOrder', 'fillOrKillRfqOrder') },
    { id: 'batch', fns: f(F + 'BatchFillNativeOrdersFeature.sol', 'batchFillRfqOrders') },
    { id: 'swap', fns: [...f(SRC + 'transformers/FillQuoteTransformer.sol', '_fillRfqOrder'), ...f(F + 'multiplex/MultiplexRfq.sol', '_batchSellRfqOrder')] },
    { id: 'gasless', fns: f(MTX, 'executeMetaTransaction', '_executeFillRfqOrderCall') },
    { id: 'inner', fns: f(SET, '_fillRfqOrder') },
  ] },
  { id: 'settle', steps: [
    { id: 'status', fns: f(INFO, 'getRfqOrderInfo', '_populateCommonOrderInfoFields') },
    { id: 'origin', fns: f(SET, '_fillRfqOrderPrivate') },
    { id: 'taker' },
    { id: 'sig', fns: [...f(SIG, 'getSignerOfHash'), ...f(INFO, 'isValidOrderSigner'), ...f(SET, 'registerAllowedOrderSigner')] },
    { id: 'amount', fns: f(SET, '_settleOrder') },
    { id: 'record', fns: f(STORE, 'Storage') },
    { id: 'move', fns: f(SRC + 'fixins/FixinTokenSpender.sol', '_transferERC20TokensFrom') },
    { id: 'event', fns: f(F + 'interfaces/INativeOrdersEvents.sol', 'RfqOrderFilled') },
  ] },
  { id: 'after', list: true, steps: [
    { id: 'cancel', fns: f(CAN, 'cancelRfqOrder', '_cancelOrderHash') },
    { id: 'pair', fns: f(CAN, 'cancelPairRfqOrders', '_cancelPairRfqOrders') },
    { id: 'expire' },
    { id: 'otc', fns: [...f(LIB, 'OtcOrder'), ...f(OTC, 'fillOtcOrder', 'fillTakerSignedOtcOrder', 'getOtcOrderInfo', '_settleOtcOrder')] },
    { id: 'tests', fns: f(ZX + 'test/features/native_orders_feature_test.ts', 'fillRfqOrder()') },
  ] },
];
