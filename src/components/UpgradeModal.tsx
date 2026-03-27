import { useState } from 'react';
import { motion } from 'motion/react';

interface UpgradeModalProps {
  onClose: () => void;
}

export default function UpgradeModal({ onClose }: UpgradeModalProps) {
  const [selectedPlan, setSelectedPlan] = useState<number | null>(1); // 0: 10 days, 1: 1 month, 2: 1 year
  const [paymentMethod, setPaymentMethod] = useState<string>('upi');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const plans = [
    {
      id: 0,
      name: "10-Day Pass",
      price: "₹99",
      duration: "10 Days",
      features: ["Full AI Engine Access", "Advanced Neuro-Formatting", "Standard Support"]
    },
    {
      id: 1,
      name: "Pro Monthly",
      price: "₹249",
      duration: "Per Month",
      features: ["Everything in 10-Day", "Unlimited Cloud Storage", "Priority AI Processing", "Offline Mode"],
      recommended: true
    },
    {
      id: 2,
      name: "Pro Annual",
      price: "₹1,999",
      duration: "Per Year",
      features: ["Everything in Monthly", "Save 33% Annually", "Early Access to Features", "Dedicated Account Manager"]
    }
  ];

  const handlePayment = () => {
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      setIsSuccess(true);
      setTimeout(() => {
        onClose();
      }, 1500);
    }, 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
        onClick={onClose}
      />
      
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="relative z-20 w-full max-w-4xl bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col md:flex-row"
      >
        {isSuccess ? (
          <div className="flex-1 p-12 flex flex-col items-center justify-center text-center space-y-4">
            <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center text-green-500 mb-4">
              <span className="material-symbols-outlined text-5xl">check_circle</span>
            </div>
            <h2 className="text-3xl font-black text-slate-900">Payment Successful!</h2>
            <p className="text-slate-500 text-lg">Welcome to NeuroLibrary Pro. Your account has been upgraded.</p>
          </div>
        ) : (
          <>
            <div className="flex-1 p-8 bg-slate-50 border-r border-slate-100 overflow-y-auto max-h-[85vh]">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl font-black text-slate-900">Choose your plan</h2>
                <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full transition-colors text-slate-500 md:hidden">
                  <span className="material-symbols-outlined">close</span>
                </button>
              </div>

              <div className="space-y-4">
                {plans.map((plan) => (
                  <div 
                    key={plan.id}
                    onClick={() => setSelectedPlan(plan.id)}
                    className={`relative p-5 rounded-xl border-2 cursor-pointer transition-all ${selectedPlan === plan.id ? 'border-primary bg-primary/5 shadow-md' : 'border-slate-200 bg-white hover:border-primary/40'}`}
                  >
                    {plan.recommended && (
                      <span className="absolute -top-3 right-4 bg-gradient-to-r from-orange-400 to-amber-500 text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-sm">
                        Most Popular
                      </span>
                    )}
                    <div className="flex justify-between items-center mb-2">
                      <h3 className="font-bold text-slate-900 text-lg">{plan.name}</h3>
                      <div className="text-right">
                        <span className="text-xl font-black text-primary">{plan.price}</span>
                        <span className="text-xs text-slate-500 block">{plan.duration}</span>
                      </div>
                    </div>
                    <ul className="space-y-2 mt-4">
                      {plan.features.map((feature, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-slate-600">
                          <span className="material-symbols-outlined text-[16px] text-green-500 flex-shrink-0">check_circle</span>
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>

            <div className="w-full md:w-80 p-8 flex flex-col justify-between relative bg-white">
              <button onClick={onClose} className="absolute top-4 right-4 p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-500 hidden md:block">
                <span className="material-symbols-outlined">close</span>
              </button>

              <div className="mt-8 md:mt-0">
                <h3 className="font-bold text-lg mb-6 text-slate-900">Payment Details</h3>
                
                <div className="space-y-3 mb-8">
                  <label className="flex items-center justify-between p-3 border rounded-lg cursor-pointer hover:bg-slate-50 transition-colors border-slate-200">
                    <div className="flex items-center gap-3">
                      <span className="material-symbols-outlined text-slate-400">qr_code_scanner</span>
                      <span className="font-medium text-sm">UPI (GPay, PhonePe)</span>
                    </div>
                    <input type="radio" name="payment" value="upi" checked={paymentMethod === 'upi'} onChange={(e) => setPaymentMethod(e.target.value)} className="w-4 h-4 text-primary" />
                  </label>
                  
                  <label className="flex items-center justify-between p-3 border rounded-lg cursor-pointer hover:bg-slate-50 transition-colors border-slate-200">
                    <div className="flex items-center gap-3">
                      <span className="material-symbols-outlined text-slate-400">credit_card</span>
                      <span className="font-medium text-sm">Credit / Debit Card</span>
                    </div>
                    <input type="radio" name="payment" value="card" checked={paymentMethod === 'card'} onChange={(e) => setPaymentMethod(e.target.value)} className="w-4 h-4 text-primary" />
                  </label>
                  
                  <label className="flex items-center justify-between p-3 border rounded-lg cursor-pointer hover:bg-slate-50 transition-colors border-slate-200">
                    <div className="flex items-center gap-3">
                      <span className="material-symbols-outlined text-slate-400">account_balance</span>
                      <span className="font-medium text-sm">Net Banking</span>
                    </div>
                    <input type="radio" name="payment" value="netbanking" checked={paymentMethod === 'netbanking'} onChange={(e) => setPaymentMethod(e.target.value)} className="w-4 h-4 text-primary" />
                  </label>
                </div>

                <div className="border-t border-slate-100 pt-4 mb-6">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-slate-500 text-sm">Subtotal</span>
                    <span className="font-medium">{selectedPlan !== null ? plans[selectedPlan].price : '₹0'}</span>
                  </div>
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-slate-500 text-sm">Taxes (18% GST)</span>
                    <span className="font-medium text-xs text-slate-400">Included</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-slate-900">Total</span>
                    <span className="font-black text-xl text-primary">{selectedPlan !== null ? plans[selectedPlan].price : '₹0'}</span>
                  </div>
                </div>
              </div>

              <button 
                onClick={handlePayment}
                disabled={isProcessing || selectedPlan === null}
                className={`w-full text-white font-bold py-4 rounded-xl shadow-lg flex items-center justify-center gap-3 transition-all ${isProcessing ? 'bg-primary/70 cursor-not-allowed shadow-none' : 'bg-primary hover:bg-primary/90 shadow-primary/30 active:scale-[0.98]'}`}
              >
                {isProcessing ? (
                  <>
                    <div className="size-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    <span>Processing Payment...</span>
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined">lock</span>
                    <span>Pay Securely</span>
                  </>
                )}
              </button>
            </div>
          </>
        )}
      </motion.div>
    </div>
  );
}
