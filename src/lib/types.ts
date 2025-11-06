// Core Types for Credit Simulation System

export type Money = number; // dollars

export type TradelineType = "CreditCard" | "PersonalLoan" | "Auto" | "Mortgage" | "BNPL";

export type TradelineStatus = "Current" | "Late30" | "Late60" | "Defaulted" | "Closed";

export type LoanStatus = "Active" | "Defaulted" | "PaidOff" | "Sold";

export interface BorrowerProfile {
  id: string;
  name: string;
  monthlyIncome: Money;
  monthlyExpenses: Money;
  cashOnHand: Money;
}

export interface TradelineSnapshot {
  lenderId: string;
  type: TradelineType;
  openedAtMonth: number;
  creditLimit?: Money;
  principalOriginal: Money;
  principalCurrent: Money;
  status: TradelineStatus;
}

export interface BureauRecord {
  borrowerId: string;
  score: number; // FICO-like 300-850
  tradelines: TradelineSnapshot[];
  lastUpdatedMonth: number;
}

export interface LoanTerms {
  apr: number; // e.g., 0.24 = 24% APR
  termMonths: number;
  originationFeePct: number; // taken up-front
  type: TradelineType;
}

export interface Loan {
  id: string;
  borrowerId: string;
  originatorId: string;
  terms: LoanTerms;
  principalOriginal: Money;
  principalCurrent: Money;
  monthlyPayment: Money; // fixed payment for simplicity
  status: LoanStatus;
  openedAtMonth: number;
}

export interface OriginatorConfig {
  id: string;
  name: string;
  targetROA: number; // baked into pricing/fees
  servicingPartnerId: string;
}

export interface ServicerConfig {
  id: string;
  name: string;
  annualServicingFeePct: number; // extracted from cash flows
  daysToReportToBureau: number; // latency
}

export interface Security {
  id: string;
  name: string;
  collateralLoanIds: string[];
  couponAPR: number; // what the security promises to pay investors
  servicerId: string;
  creationMonth: number;
  status: "Active" | "Matured";
  poolPrincipalCurrent: Money;
}

export interface InvestorPosition {
  investorId: string;
  securityId: string;
  invested: Money;
  accruedInterest: Money;
}

export interface Investor {
  id: string;
  name: string;
  costOfCapitalAPR: number; // hurdle/expectation
  cash: Money;
  positions: InvestorPosition[];
}

export type RegulatoryEvent =
  | { type: "ECOA_NoticeLogged"; borrowerId: string; originatorId: string; month: number }
  | { type: "FCRA_AdverseActionLogged"; borrowerId: string; originatorId: string; month: number; reason: string }
  | { type: "TILA_DisclosureProvided"; borrowerId: string; originatorId: string; apr: number; month: number };

export type DomainEvent =
  | { type: "CreditApplied"; borrowerId: string; month: number }
  | { type: "CreditDecisioned"; borrowerId: string; originatorId: string; loanId: string; approved: boolean; apr: number; month: number }
  | { type: "FundsDisbursed"; loanId: string; amount: Money; feesTaken: Money; month: number }
  | { type: "PaymentPosted"; loanId: string; borrowerId: string; amount: Money; interest: Money; principal: Money; servicerId: string; month: number }
  | { type: "DelinquencyUpdated"; loanId: string; status: TradelineStatus; month: number }
  | { type: "BureauReportReady"; borrowerId: string; tradeline: TradelineSnapshot; scheduledMonth: number }
  | { type: "BureauUpdated"; borrowerId: string; score: number; month: number }
  | { type: "LoansSecuritized"; securityId: string; loanIds: string[]; couponAPR: number; month: number }
  | { type: "InvestorSubscribed"; investorId: string; securityId: string; amount: Money; month: number }
  | { type: "SecurityDistribution"; securityId: string; investorId: string; interest: Money; principal: Money; month: number };

export interface ScoreFactors {
  baseScore: number;
  utilizationPenalty: number;
  delinquencyPenalty: number;
  ageBonus: number;
  finalScore: number;
  utilization: number;
  worstStatus: TradelineStatus;
}
