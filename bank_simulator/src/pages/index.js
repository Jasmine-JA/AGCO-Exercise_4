// pages/index.js
import { useState } from 'react';
import Head from 'next/head';
import styles from '../styles/BankSimulator.module.css';

function checkBalance(amount, currentBalance) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (Math.random() < 0.05) {
        reject(new Error("Balance check failed - Service temporarily unavailable"));
        return;
      }
      
      if (currentBalance < amount) {
        reject(new Error("Insufficient funds"));
        return;
      }
      
      resolve(`Balance verified: ${currentBalance.toFixed(2)}`);
    }, 1500);
  });
}

function deductAmount(amount) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (Math.random() < 0.03) {
        reject(new Error("Deduction failed - Database error"));
        return;
      }
      
      resolve(`Amount deducted: ${amount.toFixed(2)}`);
    }, 1500);
  });
}

function confirmTransaction() {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (Math.random() < 0.02) {
        reject(new Error("Transaction confirmation failed - Network timeout"));
        return;
      }
      
      resolve("Transaction complete");
    }, 1500);
  });
}

export default function BankSimulator() {
  const [currentBalance, setCurrentBalance] = useState(1000);
  const [amount, setAmount] = useState('');
  const [isTransferring, setIsTransferring] = useState(false);
  const [status, setStatus] = useState({ message: '', type: '', visible: false });
  
  const [steps, setSteps] = useState([
    { id: 1, text: 'Check Balance', status: 'pending' },
    { id: 2, text: 'Deduct Amount', status: 'pending' },
    { id: 3, text: 'Confirm Transaction', status: 'pending' }
  ]);

  const updateStepStatus = (stepNumber, status) => {
    setSteps(prevSteps => 
      prevSteps.map(step => 
        step.id === stepNumber ? { ...step, status } : step
      )
    );
  };

  const updateStatus = (message, type, visible = true) => {
    setStatus({ message, type, visible });
  };

  const resetSteps = () => {
    setSteps(steps => steps.map(step => ({ ...step, status: 'pending' })));
  };

  const startTransfer = async () => {
    const transferAmount = parseFloat(amount);

    if (!transferAmount || transferAmount <= 0) {
      updateStatus('Please enter a valid amount', 'error');
      return;
    }

    setIsTransferring(true);
    resetSteps();
    setStatus({ message: '', type: '', visible: false });
    let tempBalance = currentBalance;

    try {
      updateStepStatus(1, 'processing');
      updateStatus('Checking balance...', 'processing');
      
      await checkBalance(transferAmount, currentBalance);
      updateStepStatus(1, 'completed');

      updateStepStatus(2, 'processing');
      updateStatus('Deducting amount...', 'processing');
      
      await deductAmount(transferAmount);
      updateStepStatus(2, 'completed');
      
      tempBalance = currentBalance - transferAmount;
      setCurrentBalance(tempBalance);

      updateStepStatus(3, 'processing');
      updateStatus('Confirming transaction...', 'processing');
      
      await confirmTransaction();
      updateStepStatus(3, 'completed');
      
      updateStatus('Transaction completed successfully!', 'success');
      setAmount('');

    } catch (error) {
      setSteps(currentSteps => {
        const processingStep = currentSteps.find(step => step.status === 'processing');
        
        if (processingStep) {
          return currentSteps.map(step => 
            step.id === processingStep.id 
              ? { ...step, status: 'failed' }
              : step
          );
        }
        return currentSteps;
      });

      if (steps.find(s => s.id === 2)?.status === 'processing' || 
          steps.find(s => s.id === 3)?.status === 'processing') {
        setCurrentBalance(currentBalance);
      }

      updateStatus(`Transaction failed: ${error.message}`, 'error');
    } finally {
      setIsTransferring(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !isTransferring) {
      startTransfer();
    }
  };
  
  return (
    <>
      <Head>
        <title>Bank Transaction Simulator</title>
        <meta name="description" content="A simulation of bank transaction processing" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <div className={styles.container}>
        <div className={styles.card}>
          <h1 className={styles.title}>
            🏦 Bank Transaction Simulator
          </h1>
          
          <div className={styles.balanceContainer}>
            <div className={styles.balanceLabel}>Account Balance</div>
            <div className={styles.balanceAmount}>
              ${currentBalance.toFixed(2)}
            </div>
          </div>

          <div className={styles.inputContainer}>
            <label className={styles.inputLabel}>
              Transfer Amount ($)
            </label>
            <input
              type="number"
              min="1"
              step="0.01"
              placeholder="Enter amount to transfer"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              onKeyPress={handleKeyPress}
              className={styles.amountInput}
            />
          </div>

          <button
            onClick={startTransfer}
            disabled={isTransferring}
            className={styles.transferButton}
          >
            {isTransferring ? 'Processing...' : 'Start Transfer'}
          </button>

          {status.visible && (
            <div className={`${styles.statusMessage} ${styles[status.type]}`}>
              {status.message}
            </div>
          )}

          <div className={styles.stepsContainer}>
            <h3 className={styles.stepsTitle}>
              Transaction Steps
            </h3>
            {steps.map((step) => (
              <div
                key={step.id}
                className={`${styles.stepItem} ${styles[step.status]}`}
              >
                <div className={`${styles.stepIcon} ${styles[step.status]}`}>
                  {step.status === 'completed' ? '✓' :
                   step.status === 'failed' ? '✗' : step.id}
                </div>
                <div>{step.text}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}