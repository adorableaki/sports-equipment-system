import { useState } from 'react';
import Inventory from './components/inventory';
import BorrowReturn from './components/Borrowreturn';

function App() {
  const [activeTab, setActiveTab] = useState('inventory');

  return (
    <div className="app">
      {/* Polished Header — Left to Right Layout */}
      <header 
        className="header"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'flex-start',
          padding: '1rem 2rem',
          gap: '1.5rem'
        }}
      >
        {/* Logo — Far Left */}
        <img
          src="\src\assets\Art_-removebg-preview.png"
          alt="System Logo"
          style={{
            height: '55px',
            width: 'auto',
            objectFit: 'contain',
            flexShrink: 0
          }}
        />

        {/* Title & Subtitle — Next to Logo */}
        <div style={{ textAlign: 'left' }}>
          <h1 style={{ 
            margin: 0, 
            fontSize: '1.5rem',
            fontWeight: '700',
            lineHeight: '1.2'
          }}>
            Sports Equipment System
          </h1>
          <p style={{ 
            margin: '0.25rem 0 0 0', 
            fontSize: '0.9rem',
            opacity: 0.9
          }}>
            Borrow • Return • Inventory Management
          </p>
        </div>
      </header>

      <nav className="tabs">
        <button
          className={`tab-btn ${activeTab === 'inventory' ? 'active' : ''}`}
          onClick={() => setActiveTab('inventory')}
        >
          Inventory
        </button>
        <button
          className={`tab-btn ${activeTab === 'borrow' ? 'active' : ''}`}
          onClick={() => setActiveTab('borrow')}
        >
          Borrow / Return
        </button>
      </nav>

      <main className="container">
        {activeTab === 'inventory' && <Inventory />}
        {activeTab === 'borrow' && <BorrowReturn />}
      </main>

      <footer style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--text-light)', fontSize: '0.85rem' }}>
        Sports Equipment System &copy; 2024. All rights reserved.
      </footer>
    </div>
  );
}

export default App;
