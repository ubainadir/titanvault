import { useState } from 'react';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { useAccount, useReadContract, useWriteContract } from 'wagmi';
import { parseEther, formatEther } from 'viem';

const CONTRACT = import.meta.env.VITE_CONTRACT_ADDRESS as `0x${string}`;
const ABI = [
  { name: 'deposit',      type: 'function', stateMutability: 'payable',    inputs: [],                                        outputs: [] },
  { name: 'withdraw',     type: 'function', stateMutability: 'nonpayable', inputs: [{ name: 'shareAmt', type: 'uint256' }],   outputs: [] },
  { name: 'totalAssets',  type: 'function', stateMutability: 'view',       inputs: [],                                        outputs: [{ type: 'uint256' }] },
  { name: 'totalShares',  type: 'function', stateMutability: 'view',       inputs: [],                                        outputs: [{ type: 'uint256' }] },
  { name: 'pricePerShare',type: 'function', stateMutability: 'view',       inputs: [],                                        outputs: [{ type: 'uint256' }] },
  { name: 'myShares',     type: 'function', stateMutability: 'view',       inputs: [{ name: 'user', type: 'address' }],       outputs: [{ type: 'uint256' }] },
] as const;

export default function App() {
  const { address, isConnected } = useAccount();
  const { writeContract, isPending } = useWriteContract();
  const [depositAmt, setDepositAmt] = useState('');
  const [withdrawAmt, setWithdrawAmt] = useState('');

  const { data: assets }   = useReadContract({ address: CONTRACT, abi: ABI, functionName: 'totalAssets' });
  const { data: tShares }  = useReadContract({ address: CONTRACT, abi: ABI, functionName: 'totalShares' });
  const { data: price }    = useReadContract({ address: CONTRACT, abi: ABI, functionName: 'pricePerShare' });
  const { data: myShares } = useReadContract({ address: CONTRACT, abi: ABI, functionName: 'myShares', args: [address ?? '0x0000000000000000000000000000000000000000'] });

  return (
    <div style={{ minHeight: '100vh', background: '#0f172a', color: '#f1f5f9', fontFamily: 'system-ui', padding: '2rem' }}>
      <div style={{ maxWidth: 480, margin: '0 auto' }}>
        <div style={{ background: '#6366f1', borderRadius: 16, padding: '1.5rem', marginBottom: '1.5rem', textAlign: 'center' }}>
          <h1 style={{ margin: 0, fontSize: '1.8rem', fontWeight: 700 }}>TitanVault</h1>
          <p style={{ margin: '0.5rem 0 0', opacity: 0.9 }}>Auto-Yield USDC Vault</p>
        </div>
        <div style={{ marginBottom: '1rem', display: 'flex', justifyContent: 'center' }}><ConnectButton /></div>
        {isConnected && (
          <>
            <div style={{ background: '#1e293b', borderRadius: 12, padding: '1rem', marginBottom: '1rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div style={{ textAlign: 'center' }}><div style={{ fontSize: '1.4rem', fontWeight: 700, color: '#6366f1' }}>{assets ? formatEther(assets) : '0'}</div><div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Total USDC</div></div>
              <div style={{ textAlign: 'center' }}><div style={{ fontSize: '1.4rem', fontWeight: 700, color: '#22c55e' }}>{myShares ? formatEther(myShares) : '0'}</div><div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>My Shares</div></div>
            </div>
            <div style={{ background: '#1e293b', borderRadius: 12, padding: '1rem', marginBottom: '1rem', textAlign: 'center' }}>
              <div style={{ color: '#94a3b8', fontSize: '0.85rem' }}>1 Share = {price ? Number(formatEther(price)).toFixed(4) : '1.0000'} USDC</div>
            </div>
            <div style={{ background: '#1e293b', borderRadius: 12, padding: '1rem', marginBottom: '1rem' }}>
              <input value={depositAmt} onChange={e => setDepositAmt(e.target.value)} placeholder="Deposit USDC"
                style={{ width: '100%', padding: '0.6rem', borderRadius: 8, border: 'none', background: '#334155', color: '#f1f5f9', marginBottom: '0.5rem', boxSizing: 'border-box' }} />
              <button disabled={isPending || !depositAmt} onClick={() => writeContract({ address: CONTRACT, abi: ABI, functionName: 'deposit', value: parseEther(depositAmt || '0') })}
                style={{ width: '100%', padding: '0.7rem', borderRadius: 8, border: 'none', background: '#6366f1', color: '#fff', fontWeight: 600, cursor: 'pointer' }}>
                {isPending ? 'Depositing…' : 'Deposit USDC'}
              </button>
            </div>
            <div style={{ background: '#1e293b', borderRadius: 12, padding: '1rem', display: 'flex', gap: '0.5rem' }}>
              <input value={withdrawAmt} onChange={e => setWithdrawAmt(e.target.value)} placeholder="Shares to withdraw"
                style={{ flex: 1, padding: '0.6rem', borderRadius: 8, border: 'none', background: '#334155', color: '#f1f5f9' }} />
              <button disabled={isPending} onClick={() => writeContract({ address: CONTRACT, abi: ABI, functionName: 'withdraw', args: [parseEther(withdrawAmt || '0')] })}
                style={{ padding: '0.6rem 1.2rem', borderRadius: 8, border: 'none', background: '#ef4444', color: '#fff', cursor: 'pointer', fontWeight: 600 }}>Withdraw</button>
            </div>
          </>
        )}
        <p style={{ textAlign: 'center', fontSize: '0.75rem', color: '#475569', marginTop: '1.5rem' }}>Robinhood Testnet · USDC Native · <a href={`https://explorer.testnet.chain.robinhood.com/address/${CONTRACT}`} style={{ color: '#6366f1' }} target="_blank">Contract ↗</a></p>
      </div>
    </div>
  );
}