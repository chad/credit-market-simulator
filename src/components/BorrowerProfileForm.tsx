import { useState } from 'react';
import { BorrowerProfile } from '../lib/types';

interface BorrowerProfileFormProps {
  onSubmit: (profile: BorrowerProfile) => void;
}

export function BorrowerProfileForm({ onSubmit }: BorrowerProfileFormProps) {
  const [name, setName] = useState('');
  const [monthlyIncome, setMonthlyIncome] = useState('5000');
  const [monthlyExpenses, setMonthlyExpenses] = useState('3000');
  const [cashOnHand, setCashOnHand] = useState('1000');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const profile: BorrowerProfile = {
      id: 'B1',
      name: name || 'John Doe',
      monthlyIncome: parseFloat(monthlyIncome),
      monthlyExpenses: parseFloat(monthlyExpenses),
      cashOnHand: parseFloat(cashOnHand),
    };

    onSubmit(profile);
  };

  return (
    <form className="profile-form" onSubmit={handleSubmit}>
      <div className="form-group">
        <label>Your Name</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="John Doe"
        />
      </div>

      <div className="form-group">
        <label>Monthly Income</label>
        <input
          type="number"
          value={monthlyIncome}
          onChange={(e) => setMonthlyIncome(e.target.value)}
          required
          min="0"
          step="100"
        />
      </div>

      <div className="form-group">
        <label>Monthly Expenses</label>
        <input
          type="number"
          value={monthlyExpenses}
          onChange={(e) => setMonthlyExpenses(e.target.value)}
          required
          min="0"
          step="100"
        />
      </div>

      <div className="form-group">
        <label>Cash on Hand</label>
        <input
          type="number"
          value={cashOnHand}
          onChange={(e) => setCashOnHand(e.target.value)}
          required
          min="0"
          step="100"
        />
      </div>

      <button type="submit" className="btn btn-primary">
        Start Simulation
      </button>
    </form>
  );
}
