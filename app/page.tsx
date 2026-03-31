"use client";

import { useState, useRef } from "react";
import Image from "next/image";

type MortgageType = "repayment" | "interest-only";

interface FormValues {
  amount: string;
  term: string;
  rate: string;
  type: MortgageType | "";
}

interface Results {
  monthlyPayment: number;
  totalRepayment: number;
}

export default function Home() {
  const [values, setValues] = useState<FormValues>({
    amount: "",
    term: "",
    rate: "",
    type: "",
  });

  const [errors, setErrors] = useState<{ [key in keyof FormValues]?: string }>({});
  const [results, setResults] = useState<Results | null>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    // Allow only numbers and a single decimal point
    const cleanValue = value.replace(/[^0-9.]/g, "");
    if (cleanValue.split(".").length > 2) return;

    setValues((prev) => ({ ...prev, [name]: cleanValue }));
    if (errors[name as keyof FormValues]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name as keyof FormValues];
        return newErrors;
      });
    }
  };

  const handleTypeChange = (type: MortgageType) => {
    setValues((prev) => ({ ...prev, type }));
    if (errors.type) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors.type;
        return newErrors;
      });
    }
  };

  const validate = () => {
    const newErrors: { [key in keyof FormValues]?: string } = {};
    if (!values.amount) newErrors.amount = "This field is required";
    if (!values.term) newErrors.term = "This field is required";
    if (!values.rate) newErrors.rate = "This field is required";
    if (!values.type) newErrors.type = "This field is required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const calculateResults = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const principal = parseFloat(values.amount);
    const annualRate = parseFloat(values.rate) / 100;
    const monthlyRate = annualRate / 12;
    const termMonths = parseFloat(values.term) * 12;

    let monthlyPayment = 0;
    let totalRepayment = 0;

    if (values.type === "repayment") {
      if (monthlyRate === 0) {
        monthlyPayment = principal / termMonths;
      } else {
        monthlyPayment = (principal * monthlyRate * Math.pow(1 + monthlyRate, termMonths)) / (Math.pow(1 + monthlyRate, termMonths) - 1);
      }
      totalRepayment = monthlyPayment * termMonths;
    } else {
      monthlyPayment = principal * monthlyRate;
      totalRepayment = (monthlyPayment * termMonths) + principal;
    }

    setResults({ monthlyPayment, totalRepayment });
  };

  const clearAll = () => {
    setValues({ amount: "", term: "", rate: "", type: "" });
    setErrors({});
    setResults(null);
  };

  return (
    <main className="flex min-h-screen items-center justify-center p-0 sm:p-6 bg-slate-100">
      <div className="flex w-full max-w-[1008px] flex-col overflow-hidden bg-neutral-white shadow-2xl sm:rounded-3xl md:flex-row bg-white">
        {/* Left Side: Form */}
        <div className="flex-1 p-6 md:p-10 text-slate-900">
          <div className="mb-10 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <h1 className="text-2xl font-bold">Mortgage Calculator</h1>
            <button
              onClick={clearAll}
              className="w-fit text-sm font-medium text-slate-700 underline decoration-slate-300 underline-offset-4 transition-colors hover:text-slate-900"
            >
              Clear All
            </button>
          </div>

          <form onSubmit={calculateResults} className="space-y-6">
            {/* Mortgage Amount */}
            <div className="space-y-3">
              <label htmlFor="amount" className="text-sm font-medium text-slate-700">
                Mortgage Amount
              </label>
              <div className={`group flex items-stretch overflow-hidden rounded-md border transition-all duration-200 ${errors.amount ? 'border-primary-red' : 'border-slate-500 hover:border-slate-900 focus-within:border-primary-lime'}`}>
                <div className={`flex items-center px-4 font-bold transition-all duration-200 ${errors.amount ? 'bg-primary-red text-neutral-white' : 'bg-slate-100 text-slate-700 group-focus-within:bg-primary-lime group-focus-within:text-slate-900'}`}>
                  £
                </div>
                <input
                  type="text"
                  id="amount"
                  name="amount"
                  value={values.amount}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 font-bold outline-none cursor-pointer"
                />
              </div>
              {errors.amount && <p className="text-xs font-medium text-primary-red">{errors.amount}</p>}
            </div>

            <div className="flex flex-col gap-6 sm:flex-row">
              {/* Mortgage Term */}
              <div className="flex-1 space-y-3">
                <label htmlFor="term" className="text-sm font-medium text-slate-700">
                  Mortgage Term
                </label>
                <div className={`group flex flex-row-reverse items-stretch overflow-hidden rounded-md border transition-all duration-200 ${errors.term ? 'border-primary-red' : 'border-slate-500 hover:border-slate-900 focus-within:border-primary-lime'}`}>
                  <div className={`flex items-center px-4 font-bold transition-all duration-200 ${errors.term ? 'bg-primary-red text-neutral-white' : 'bg-slate-100 text-slate-700 group-focus-within:bg-primary-lime group-focus-within:text-slate-900'}`}>
                    years
                  </div>
                  <input
                    type="text"
                    id="term"
                    name="term"
                    value={values.term}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 font-bold outline-none cursor-pointer"
                  />
                </div>
                {errors.term && <p className="text-xs font-medium text-primary-red">{errors.term}</p>}
              </div>

              {/* Interest Rate */}
              <div className="flex-1 space-y-3">
                <label htmlFor="rate" className="text-sm font-medium text-slate-700">
                  Interest Rate
                </label>
                <div className={`group flex flex-row-reverse items-stretch overflow-hidden rounded-md border transition-all duration-200 ${errors.rate ? 'border-primary-red' : 'border-slate-500 hover:border-slate-900 focus-within:border-primary-lime'}`}>
                  <div className={`flex items-center px-4 font-bold transition-all duration-200 ${errors.rate ? 'bg-primary-red text-neutral-white' : 'bg-slate-100 text-slate-700 group-focus-within:bg-primary-lime group-focus-within:text-slate-900'}`}>
                    %
                  </div>
                  <input
                    type="text"
                    id="rate"
                    name="rate"
                    value={values.rate}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 font-bold outline-none cursor-pointer"
                  />
                </div>
                {errors.rate && <p className="text-xs font-medium text-primary-red">{errors.rate}</p>}
              </div>
            </div>

            {/* Mortgage Type */}
            <div className="space-y-3">
              <span className="text-sm font-medium text-slate-700">Mortgage Type</span>
              <div className="space-y-3">
                <label className={`flex cursor-pointer items-center gap-4 rounded-md border px-4 py-3 font-bold transition-all duration-200 hover:border-primary-lime focus-within:border-primary-lime ${values.type === "repayment" ? "border-primary-lime bg-primary-lime/10" : "border-slate-500"}`}>
                  <input
                    type="radio"
                    name="type"
                    checked={values.type === "repayment"}
                    onChange={() => handleTypeChange("repayment")}
                    className="h-4 w-4 appearance-none rounded-full border border-slate-500 checked:border-primary-lime checked:bg-primary-lime outline-none relative before:content-[''] before:absolute before:inset-0 before:scale-0 checked:before:scale-100 before:transition-transform before:bg-white before:rounded-full before:border-2 before:border-primary-lime"
                    style={{ WebkitAppearance: 'none' }}
                  />
                  <span>Repayment</span>
                </label>
                <label className={`flex cursor-pointer items-center gap-4 rounded-md border px-4 py-3 font-bold transition-all duration-200 hover:border-primary-lime focus-within:border-primary-lime ${values.type === "interest-only" ? "border-primary-lime bg-primary-lime/10" : "border-slate-500"}`}>
                  <input
                    type="radio"
                    name="type"
                    checked={values.type === "interest-only"}
                    onChange={() => handleTypeChange("interest-only")}
                    className="h-4 w-4 appearance-none rounded-full border border-slate-500 checked:border-primary-lime checked:bg-primary-lime outline-none relative before:content-[''] before:absolute before:inset-0 before:scale-0 checked:before:scale-100 before:transition-transform before:bg-white before:rounded-full before:border-2 before:border-primary-lime"
                    style={{ WebkitAppearance: 'none' }}
                  />
                  <span>Interest Only</span>
                </label>
              </div>
              {errors.type && <p className="text-xs font-medium text-primary-red">{errors.type}</p>}
            </div>

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-3 rounded-full bg-primary-lime px-10 py-4 font-bold text-slate-900 transition-all duration-200 hover:bg-primary-lime/70 sm:w-fit group"
            >
              <Image src="/assets/images/icon-calculator.svg" alt="" width={24} height={24} className="transition-transform group-active:scale-90" />
              Calculate Repayments
            </button>
          </form>
        </div>

        {/* Right Side: Results */}
        <div className="flex-1 bg-slate-900 p-8 md:p-10 md:rounded-bl-[80px]">
          {!results ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="relative w-48 h-48 mb-6">
                <Image src="/assets/images/illustration-empty.svg" alt="Empty illustration" fill className="object-contain" />
              </div>
              <h2 className="mb-4 text-2xl font-bold text-white">Results shown here</h2>
              <p className="text-slate-300 leading-relaxed max-w-sm">
                Complete the form and click "calculate repayments" to see what your monthly repayments would be.
              </p>
            </div>
          ) : (
            <div className="flex h-full flex-col gap-6">
              <h2 className="text-2xl font-bold text-white">Your results</h2>
              <p className="text-slate-300 leading-relaxed text-sm">
                Your results are shown below based on the information you provided. To adjust the results, edit the form and click "calculate repayments" again.
              </p>

              <div className="mt-4 rounded-lg border-t-4 border-primary-lime bg-black/25 p-6 md:p-8 shadow-inner">
                <div className="mb-8 border-b border-slate-700/50 pb-8">
                  <span className="mb-4 block text-slate-300 text-sm">Your monthly repayments</span>
                  <span className="text-4xl font-bold text-primary-lime md:text-5xl lg:text-6xl break-words">
                    £{results.monthlyPayment.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>

                <div>
                  <span className="mb-2 block text-slate-300 text-sm">Total you'll repay over the term</span>
                  <span className="text-2xl font-bold text-white">
                    £{results.totalRepayment.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
