# Consumer Loan Interest Rate Ranges (U.S., 2025)

This document summarizes the **typical APR ranges** that consumers encounter across the major categories of loans in the U.S. market as of late 2025.

---

## 🏦 Secured Loans (Collateralized)

| Loan Type | Typical APR Range | Notes |
|------------|------------------|-------|
| **Mortgage (Prime Borrower)** | 5% – 8% | Depends on Fed rate, credit score, LTV, and term (15 vs 30 yr). |
| **Mortgage (Subprime)** | 8% – 12%+ | May involve adjustable-rate or non-qualified mortgages. |
| **Auto Loan (New Car)** | 5% – 9% | Dealer incentives or credit unions can lower this. |
| **Auto Loan (Used/Subprime)** | 9% – 20%+ | Deep subprime lenders can exceed 25%. |
| **Home Equity Line (HELOC)** | 8% – 12% | Variable rate, often pegged to prime + margin. |
| **Secured Personal Loan** | 7% – 18% | Rare; sometimes collateralized by savings/CDs. |

---

## 💳 Unsecured / Revolving Credit

| Loan Type | Typical APR Range | Notes |
|------------|------------------|-------|
| **Credit Cards (Prime)** | 18% – 25% | Fed rate hikes pushed average near 21%. |
| **Credit Cards (Subprime / Retail)** | 25% – 36% | Store cards, fintech cards, or high-risk issuers. |
| **Buy Now, Pay Later (BNPL)** | 0% – 36% | 0% for promo periods; otherwise similar to personal-loan APRs. |

---

## 👤 Unsecured Installment Loans

| Loan Type | Typical APR Range | Notes |
|------------|------------------|-------|
| **Personal Loan (Prime)** | 8% – 15% | Banks or fintech lenders like SoFi, Upgrade, etc. |
| **Personal Loan (Subprime)** | 15% – 36% | 36% is the legal cap for most states under small-loan laws. |
| **Payday / Cash Advance** | 100% – 400%+ (EFF APR) | Technically short-term fees, but effective APRs are extreme. |

---

## 🎓 Special Purpose Loans

| Loan Type | Typical APR Range | Notes |
|------------|------------------|-------|
| **Federal Student Loans (Undergrad)** | ~5.5% fixed | Government-set; graduate loans around 7%. |
| **Private Student Loans** | 7% – 14% | Credit-based, often variable. |
| **Medical / Dental Financing** | 0% – 25% | Depends on provider promotions. |

---

## 💡 Summary by Credit Tier

| Credit Tier | Rough APR Range Across All Products |
|--------------|------------------------------------|
| **Super-prime (760 +)** | 5 – 15 % |
| **Prime (660 – 759)** | 8 – 25 % |
| **Near-prime (600 – 659)** | 15 – 30 % |
| **Subprime (< 600)** | 25 – 36 % (or higher for payday / title loans) |

---

## Implementation in Simulator

The credit simulator uses these ranges with some adjustments:

**Auto Loans:** 6% → 20% (secured, lower rates)
**Personal Loans:** 10% → 34% (unsecured, moderate rates)
**Credit Cards:** 19% → 35% (unsecured revolving, highest rates)

All loans capped at 36% APR to comply with typical state small-loan laws. Payday lending (100%+ APR) is not modeled as it's outside mainstream consumer credit.

---

### Summary

Consumer loan rates in 2025 span roughly **5% to 36%** for mainstream credit, with fringe or payday lending far higher. The variation mostly reflects:

- **Risk:** borrower creditworthiness
- **Collateral:** secured vs unsecured
- **Duration:** short-term vs long-term loans

Lower risk and collateralized loans (like mortgages) yield the lowest rates, while short-term unsecured credit (like payday or retail cards) sits at the top of the range.
