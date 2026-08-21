import React, { useState } from 'react';
import { QrCode, CreditCard, Landmark, CheckCircle2, AlertCircle, Loader2, X, ShieldCheck } from 'lucide-react';

export const SimulatedPaymentModal = ({ isOpen, onClose, amount, orderDetails, onPaymentSuccess }) => {
  const [method, setMethod] = useState('demo'); // 'demo' | 'upi' | 'card' | 'netbanking'
  const [status, setStatus] = useState('idle'); // 'idle' | 'processing' | 'success' | 'failed'
  const [upiId, setUpiId] = useState('buyer@okhdfcbank');
  const [cardData, setCardData] = useState({ number: '4532 •••• •••• 8821', name: 'Priya Sundaram', exp: '08/28', cvv: '•••' });
  const [errorMessage, setErrorMessage] = useState('');

  if (!isOpen) return null;

  const handlePay = (forceSuccess = true) => {
    setStatus('processing');
    setErrorMessage('');

    setTimeout(() => {
      if (forceSuccess) {
        setStatus('success');
        setTimeout(() => {
          onPaymentSuccess({
            payment_method: method,
            transaction_id: `SIM-TXN-${Date.now()}`,
            amount: amount,
            status: 'success'
          });
        }, 1200);
      } else {
        setStatus('failed');
        setErrorMessage('Simulated transaction declined by issuer. Please retry.');
      }
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden border border-slate-100">
        {/* Header */}
        <div className="bg-slate-900 text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-forest-600/30 border border-forest-500/40 flex items-center justify-center text-forest-400 font-bold">
              ₹
            </div>
            <div>
              <p className="text-xs text-slate-400 font-medium">Cooperative Secure Gateway</p>
              <h3 className="font-extrabold text-base text-white">Simulated Payment</h3>
            </div>
          </div>
          <button
            disabled={status === 'processing'}
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Amount bar */}
        <div className="bg-rural-50/70 px-6 py-3.5 border-b border-slate-100 flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-600">Total Payable Amount:</span>
          <span className="text-lg font-black text-slate-900">₹{amount.toFixed(2)}</span>
        </div>

        {/* Modal Body */}
        <div className="p-6">
          {status === 'processing' && (
            <div className="py-12 flex flex-col items-center text-center space-y-3">
              <Loader2 size={42} className="text-rural-600 animate-spin" />
              <p className="font-bold text-slate-800 text-sm">Processing Payment Securely...</p>
              <p className="text-xs text-slate-500">Contacting simulated banking gateway & verifying token</p>
            </div>
          )}

          {status === 'success' && (
            <div className="py-10 flex flex-col items-center text-center space-y-3 animate-in zoom-in-95">
              <div className="w-14 h-14 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600">
                <CheckCircle2 size={36} />
              </div>
              <h4 className="font-extrabold text-slate-900 text-base">Payment Verified!</h4>
              <p className="text-xs text-slate-600">Generating order confirmation & dispatching logistics...</p>
            </div>
          )}

          {status === 'failed' && (
            <div className="py-6 flex flex-col items-center text-center space-y-3">
              <div className="w-12 h-12 bg-rose-100 rounded-full flex items-center justify-center text-rose-600">
                <AlertCircle size={30} />
              </div>
              <h4 className="font-bold text-slate-900 text-sm">Payment Simulation Failed</h4>
              <p className="text-xs text-rose-600">{errorMessage}</p>
              <button
                onClick={() => setStatus('idle')}
                className="mt-2 px-4 py-2 bg-rural-600 text-white text-xs font-bold rounded-xl"
              >
                Try Again
              </button>
            </div>
          )}

          {status === 'idle' && (
            <div className="space-y-5">
              {/* Payment Method Selector */}
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setMethod('demo')}
                  className={`p-3 rounded-2xl border text-xs font-bold flex flex-col items-center gap-1.5 transition-all ${
                    method === 'demo'
                      ? 'border-rural-600 bg-rural-50 text-rural-800 shadow-sm'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <span className="text-lg">⚡</span>
                  1-Click Demo
                </button>
                <button
                  type="button"
                  onClick={() => setMethod('upi')}
                  className={`p-3 rounded-2xl border text-xs font-bold flex flex-col items-center gap-1.5 transition-all ${
                    method === 'upi'
                      ? 'border-rural-600 bg-rural-50 text-rural-800 shadow-sm'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <QrCode size={18} className="text-forest-600" />
                  UPI / QR
                </button>
                <button
                  type="button"
                  onClick={() => setMethod('card')}
                  className={`p-3 rounded-2xl border text-xs font-bold flex flex-col items-center gap-1.5 transition-all ${
                    method === 'card'
                      ? 'border-rural-600 bg-rural-50 text-rural-800 shadow-sm'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <CreditCard size={18} className="text-indigo-600" />
                  Card
                </button>
              </div>

              {/* Method Panels */}
              {method === 'demo' && (
                <div className="p-4 bg-rural-50 rounded-2xl border border-rural-200 space-y-3">
                  <div className="flex items-center gap-2 text-rural-800 font-bold text-xs">
                    <ShieldCheck size={16} className="text-forest-600" />
                    Instant Demo Sandbox Mode
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Test full order placement, producer notifications, and order tracking instantly without entering real financial details.
                  </p>
                  <div className="flex gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => handlePay(true)}
                      className="flex-1 py-2.5 bg-forest-600 hover:bg-forest-700 text-white rounded-xl text-xs font-bold shadow-sm transition-all"
                    >
                      Simulate Success (₹{amount.toFixed(2)})
                    </button>
                    <button
                      type="button"
                      onClick={() => handlePay(false)}
                      className="px-3 py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-xl text-xs font-bold border border-rose-200 transition-all"
                    >
                      Simulate Fail
                    </button>
                  </div>
                </div>
              )}

              {method === 'upi' && (
                <div className="space-y-3">
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex items-center justify-between">
                    <div>
                      <p className="text-[11px] text-slate-500 font-medium">UPI VPA Address</p>
                      <input
                        type="text"
                        value={upiId}
                        onChange={(e) => setUpiId(e.target.value)}
                        className="bg-transparent font-mono text-xs font-bold text-slate-800 focus:outline-none w-full"
                      />
                    </div>
                    <span className="text-xs bg-forest-100 text-forest-800 px-2 py-0.5 rounded font-bold">
                      VERIFIED
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handlePay(true)}
                    className="w-full py-3 bg-forest-600 hover:bg-forest-700 text-white font-bold text-xs rounded-xl shadow-sm transition-all"
                  >
                    Authorize UPI Payment (₹{amount.toFixed(2)})
                  </button>
                </div>
              )}

              {method === 'card' && (
                <div className="space-y-3">
                  <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-500">Card Number</span>
                      <span className="font-bold text-slate-700">VISA Demo</span>
                    </div>
                    <input
                      type="text"
                      value={cardData.number}
                      readOnly
                      className="bg-transparent font-mono text-xs font-bold text-slate-800 w-full"
                    />
                    <div className="flex gap-2 pt-1">
                      <input
                        type="text"
                        value={cardData.exp}
                        readOnly
                        className="bg-slate-100 rounded px-2 py-1 text-xs w-1/2"
                      />
                      <input
                        type="text"
                        value={cardData.cvv}
                        readOnly
                        className="bg-slate-100 rounded px-2 py-1 text-xs w-1/2"
                      />
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handlePay(true)}
                    className="w-full py-3 bg-forest-600 hover:bg-forest-700 text-white font-bold text-xs rounded-xl shadow-sm transition-all"
                  >
                    Pay with Card (₹{amount.toFixed(2)})
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Security badge */}
        <div className="bg-slate-50 px-6 py-3 text-center border-t border-slate-100 text-[10px] text-slate-400 flex items-center justify-center gap-1.5">
          <ShieldCheck size={13} className="text-forest-600" />
          256-Bit SSL Demo Gateway • 0% Middleman Exploitation
        </div>
      </div>
    </div>
  );
};
