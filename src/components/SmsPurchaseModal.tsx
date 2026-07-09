import React, { useState } from 'react';
import { X, ShieldCheck, Check, CreditCard, Smartphone, Sparkles, AlertTriangle } from 'lucide-react';

interface SmsPurchaseModalProps {
  smsCredits: number;
  setSmsCredits: React.Dispatch<React.SetStateAction<number>>;
  onClose: () => void;
  addLog: (type: 'info' | 'success' | 'warning' | 'alert', message: string) => void;
}

interface SmsPackage {
  id: string;
  name: string;
  credits: number;
  price: string;
  popular?: boolean;
  value?: string;
}

export default function SmsPurchaseModal({
  smsCredits,
  setSmsCredits,
  onClose,
  addLog,
}: SmsPurchaseModalProps) {
  const [selectedPkg, setSelectedPkg] = useState<string>('pkg-medium');
  const [paymentMethod, setPaymentMethod] = useState<'momo' | 'card'>('momo');
  const [momoProvider, setMomoProvider] = useState<'mtn' | 'telecel' | 'at'>('mtn');
  const [phoneNumber, setPhoneNumber] = useState<string>('');
  const [cardNumber, setCardNumber] = useState<string>('');
  const [cardExpiry, setCardExpiry] = useState<string>('');
  const [cardCvv, setCardCvv] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [purchaseStep, setPurchaseStep] = useState<'select' | 'processing' | 'success'>('select');

  const packages: SmsPackage[] = [
    {
      id: 'pkg-basic',
      name: 'Failsafe Basic',
      credits: 150,
      price: '$2.99',
      value: 'Save 10%'
    },
    {
      id: 'pkg-medium',
      name: 'Distress Guard',
      credits: 400,
      price: '$5.99',
      popular: true,
      value: 'Best Seller'
    },
    {
      id: 'pkg-pro',
      name: 'Universal Secure',
      credits: 1000,
      price: '$11.99',
      value: 'Best Value'
    }
  ];

  const handleCheckout = () => {
    // Basic validation
    if (paymentMethod === 'momo' && !phoneNumber) {
      addLog('warning', '⚠️ Please enter your mobile wallet number to continue.');
      return;
    }
    if (paymentMethod === 'card' && (!cardNumber || !cardExpiry || !cardCvv)) {
      addLog('warning', '⚠️ Please enter all payment card credentials.');
      return;
    }

    setIsProcessing(true);
    setPurchaseStep('processing');
    addLog('info', `💸 Initiated payment check-out for ${packages.find(p => p.id === selectedPkg)?.name}...`);

    setTimeout(() => {
      const selectedPack = packages.find(p => p.id === selectedPkg);
      if (selectedPack) {
        const addedCredits = selectedPack.credits;
        setSmsCredits(prev => prev + addedCredits);
        addLog('success', `🎉 Payment successful! Added ${addedCredits} non-expiring failsafe SMS credits to your offline telemetry vault.`);
        setPurchaseStep('success');
      }
      setIsProcessing(false);
    }, 2200);
  };

  return (
    <div className="absolute inset-0 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-[fadeIn_0.15s_ease-out]">
      <div className="bg-slate-900 border border-slate-700/80 p-5 rounded-2xl w-full max-w-[290px] shadow-2xl relative space-y-4 max-h-[92%] overflow-y-auto scrollbar-none text-left">
        
        {/* Header */}
        <div className="flex justify-between items-center pb-2 border-b border-slate-800">
          <div className="flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-teal-400" />
            <h3 className="text-xs font-black uppercase text-slate-200 tracking-wider">SMS Telemetry Refill</h3>
          </div>
          <button 
            onClick={onClose}
            disabled={isProcessing}
            className="text-zinc-500 hover:text-white p-1 rounded transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {purchaseStep === 'select' && (
          <div className="space-y-3.5">
            <div className="space-y-1">
              <span className="text-[9px] font-bold text-teal-400 block uppercase">Why buy non-expiring SMS credits?</span>
              <p className="text-[8px] text-zinc-400 leading-normal">
                WhatsApp, SMS bundles, and Email require internet access. Under severe network interference or zero data balances, standard signals fail. Carrier-routed SMS credits ensure signals deploy instantly.
              </p>
            </div>

            {/* Packages Selector */}
            <div className="space-y-2">
              <span className="text-[8.5px] uppercase font-bold text-zinc-500 block">Select Failsafe Package:</span>
              <div className="space-y-1.5">
                {packages.map((pkg) => (
                  <button
                    key={pkg.id}
                    onClick={() => setSelectedPkg(pkg.id)}
                    className={`w-full p-2.5 rounded-xl border text-left transition-all relative flex justify-between items-center cursor-pointer ${
                      selectedPkg === pkg.id
                        ? 'bg-teal-950/30 border-teal-500/80 shadow shadow-teal-950'
                        : 'bg-slate-950 hover:bg-slate-950/65 border-slate-850'
                    }`}
                  >
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-black text-slate-200">{pkg.name}</span>
                        {pkg.popular && (
                          <span className="text-[6.5px] font-black uppercase bg-teal-500 text-slate-950 px-1 py-0.2 rounded leading-none">
                            Popular
                          </span>
                        )}
                      </div>
                      <span className="text-[9px] text-zinc-400 font-medium block">
                        +{pkg.credits} Non-Expiring SMS Credits
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-[11px] font-black text-teal-400">{pkg.price}</span>
                      <span className="text-[6.5px] text-zinc-500 block font-mono font-bold">{pkg.value}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Payment Method Selector */}
            <div className="space-y-2 border-t border-slate-800/80 pt-2.5">
              <span className="text-[8.5px] uppercase font-bold text-zinc-500 block">Payment Method:</span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('momo')}
                  className={`py-1.5 rounded-lg border text-[9px] font-black uppercase tracking-wider flex items-center justify-center gap-1 cursor-pointer transition-all ${
                    paymentMethod === 'momo'
                      ? 'bg-slate-950 text-amber-400 border-amber-500/70'
                      : 'bg-slate-950/40 text-zinc-500 border-transparent hover:text-zinc-300'
                  }`}
                >
                  <Smartphone className="w-3 h-3" />
                  Momo Wallet
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('card')}
                  className={`py-1.5 rounded-lg border text-[9px] font-black uppercase tracking-wider flex items-center justify-center gap-1 cursor-pointer transition-all ${
                    paymentMethod === 'card'
                      ? 'bg-slate-950 text-teal-400 border-teal-500/70'
                      : 'bg-slate-950/40 text-zinc-500 border-transparent hover:text-zinc-300'
                  }`}
                >
                  <CreditCard className="w-3 h-3" />
                  Card Checkout
                </button>
              </div>

              {/* Dynamic Payment Fields */}
              {paymentMethod === 'momo' ? (
                <div className="space-y-2 animate-[fadeIn_0.1s_ease-out]">
                  {/* Momo Providers */}
                  <div className="flex gap-1">
                    {(['mtn', 'telecel', 'at'] as const).map((prov) => (
                      <button
                        key={prov}
                        type="button"
                        onClick={() => setMomoProvider(prov)}
                        className={`flex-1 text-[7.5px] font-extrabold uppercase py-1 border rounded transition-all cursor-pointer ${
                          momoProvider === prov
                            ? 'bg-amber-950/30 text-amber-400 border-amber-600/50'
                            : 'bg-slate-950 text-zinc-500 border-slate-850 hover:text-zinc-300'
                        }`}
                      >
                        {prov === 'mtn' ? 'MTN Momo' : prov === 'telecel' ? 'Telecel' : 'AT Cash'}
                      </button>
                    ))}
                  </div>
                  <input
                    type="tel"
                    placeholder="Mobile Money Number (e.g. +233...)"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded p-1.5 text-[10px] text-slate-200 focus:outline-none focus:border-amber-550 font-mono"
                  />
                </div>
              ) : (
                <div className="space-y-2 animate-[fadeIn_0.1s_ease-out]">
                  <input
                    type="text"
                    placeholder="Card Number (4111 2222 ...)"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded p-1.5 text-[10px] text-slate-200 focus:outline-none focus:border-teal-550 font-mono"
                  />
                  <div className="grid grid-cols-2 gap-1.5">
                    <input
                      type="text"
                      placeholder="MM/YY"
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                      className="bg-slate-950 border border-slate-800 rounded p-1.5 text-[10px] text-slate-200 focus:outline-none focus:border-teal-550 font-mono text-center"
                    />
                    <input
                      type="password"
                      placeholder="CVV"
                      value={cardCvv}
                      maxLength={3}
                      onChange={(e) => setCardCvv(e.target.value)}
                      className="bg-slate-950 border border-slate-800 rounded p-1.5 text-[10px] text-slate-200 focus:outline-none focus:border-teal-550 font-mono text-center"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Button */}
            <button
              onClick={handleCheckout}
              className="w-full py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-black text-[10px] uppercase tracking-widest transition-all cursor-pointer shadow-md text-center"
            >
              Complete Safe Checkout
            </button>
          </div>
        )}

        {purchaseStep === 'processing' && (
          <div className="py-8 flex flex-col items-center justify-center text-center space-y-4 animate-pulse">
            <div className="relative flex items-center justify-center">
              <div className="animate-spin rounded-full h-10 w-10 border-2 border-slate-800 border-t-teal-400"></div>
              <ShieldCheck className="w-4 h-4 text-teal-400 absolute" />
            </div>
            <div className="space-y-1">
              <span className="text-[10px] font-black uppercase text-slate-200 tracking-wider">Authorizing Transaction</span>
              <p className="text-[8px] text-zinc-400 leading-normal">
                Verifying routing numbers and handshakes with carrier banking terminals...
              </p>
            </div>
          </div>
        )}

        {purchaseStep === 'success' && (
          <div className="py-4 flex flex-col items-center justify-center text-center space-y-4 animate-[fadeIn_0.2s_ease-out]">
            <div className="w-10 h-10 rounded-full bg-teal-950/60 border border-teal-550 flex items-center justify-center text-teal-400">
              <Check className="w-6 h-6 animate-bounce" />
            </div>
            <div className="space-y-1">
              <span className="text-[10px] font-black uppercase text-teal-400 tracking-wider">Purchase Successful!</span>
              <p className="text-[8px] text-zinc-300 leading-normal">
                Non-expiring carrier routing credentials are now cryptographically assigned to your secure device key.
              </p>
              <div className="p-2 rounded bg-slate-950 border border-teal-900/60 font-mono text-[9px] text-teal-300 mt-2 flex justify-between items-center w-full">
                <span>New Vault Balance:</span>
                <span className="font-black text-[10.5px] text-white">{smsCredits} SMS</span>
              </div>
            </div>

            <button
              onClick={onClose}
              className="w-full py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white font-black text-[9px] uppercase tracking-wider transition-all cursor-pointer mt-1"
            >
              Back to Console
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
