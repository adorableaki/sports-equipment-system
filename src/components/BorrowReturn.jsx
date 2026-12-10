import { useState, useEffect } from 'react';

const API_URL_EQUIPMENT = 'http://localhost:3001/api/equipment';
const API_URL_RECORDS = 'http://localhost:3001/api/records';

export default function BorrowReturn() {
  const [equipment, setEquipment] = useState([]);
  const [records, setRecords] = useState([]);
  const [selectedItem, setSelectedItem] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    yearSection: '',
    studentId: '',
    collegeProgram: '',
    contactNumber: '',
    purpose: '',
    borrowDate: new Date().toISOString().split('T')[0],
    dueDate: ''
  });
  const [message, setMessage] = useState({ text: '', type: '' });

  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = async () => {
    try {
      const equipRes = await fetch(API_URL_EQUIPMENT);
      const recRes = await fetch(API_URL_RECORDS);
      
      const equipData = await equipRes.json();
      const recData = await recRes.json();
      
      setEquipment(Array.isArray(equipData) ? equipData : []);
      setRecords(Array.isArray(recData) ? recData : []);
    } catch (err) {
      console.error('Error loading data:', err);
      setEquipment([]);
      setRecords([]);
    }
  };

  const showMessage = (text, type = 'success') => {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: '', type: '' }), 3000);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleBorrow = async (e) => {
    e.preventDefault();
    const { name, yearSection, studentId, collegeProgram, contactNumber, purpose, borrowDate, dueDate } = formData;
    
    if (!selectedItem || !name.trim() || !yearSection.trim() || !studentId.trim() || 
        !collegeProgram.trim() || !contactNumber.trim() || !purpose.trim() || !borrowDate || !dueDate) {
      showMessage('Please fill in ALL fields!', 'error');
      return;
    }

    if (new Date(dueDate) < new Date(borrowDate)) {
      showMessage('Due date cannot be earlier than borrow date!', 'error');
      return;
    }

    const item = equipment.find(eq => eq.id === parseInt(selectedItem));
    if (!item || item.available_qty <= 0) {
      showMessage('Sorry, this item is currently unavailable!', 'error');
      return;
    }

    try {
      const res = await fetch(API_URL_RECORDS, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          item_id: item.id,
          item_name: item.name,
          borrower_name: name.trim(),
          year_section: yearSection.trim(),
          student_id: studentId.trim(),
          college_program: collegeProgram.trim(),
          contact_number: contactNumber.trim(),
          purpose: purpose.trim(),
          borrow_date: new Date(borrowDate).toLocaleDateString(),
          due_date: new Date(dueDate).toLocaleDateString()
        })
      });

      if (res.ok) {
        showMessage(`Successfully borrowed "${item.name}"! Due: ${new Date(dueDate).toLocaleDateString()}`);
        setSelectedItem('');
        setFormData({
          name: '', yearSection: '', studentId: '', collegeProgram: '',
          contactNumber: '', purpose: '', borrowDate: new Date().toISOString().split('T')[0], dueDate: ''
        });
        await loadAllData();
      }
    } catch (err) {
      showMessage('Error borrowing item', 'error');
      console.error(err);
    }
  };

  const handleReturn = async (record) => {
    try {
      const res = await fetch(`${API_URL_RECORDS}/${record.id}/return`, { method: 'PUT' });
      
      if (res.ok) {
        showMessage(`"${record.item_name}" returned successfully!`);
        await loadAllData();
      }
    } catch (err) {
      showMessage('Error returning item', 'error');
      console.error(err);
    }
  };

  const activeBorrows = records.filter(r => r.status === 'Borrowed');
  const history = records.filter(r => r.status === 'Returned');

  return (
    <div>
      <h2>Borrow & Return</h2>

      {message.text && <div className={`message ${message.type}`}>{message.text}</div>}

      <div className="form-card">
        <h3>Borrow an Item</h3>
        <form onSubmit={handleBorrow} className="form-group">
          <select
            value={selectedItem}
            onChange={(e) => setSelectedItem(e.target.value)}
          >
            <option value="">-- Select Equipment --</option>
            {equipment.filter(i => i.available_qty > 0).map(item => (
              <option key={item.id} value={item.id}>
                {item.name} — Available: {item.available_qty}
              </option>
            ))}
          </select>

          <input
            type="text"
            name="name"
            placeholder="Full Name"
            value={formData.name}
            onChange={handleInputChange}
          />
          <input
            type="text"
            name="yearSection"
            placeholder="Year & Section"
            value={formData.yearSection}
            onChange={handleInputChange}
          />
          <input
            type="text"
            name="studentId"
            placeholder="Student ID Number"
            value={formData.studentId}
            onChange={handleInputChange}
          />
          <input
            type="text"
            name="collegeProgram"
            placeholder="College & Program"
            value={formData.collegeProgram}
            onChange={handleInputChange}
          />
          <input
            type="text"
            name="contactNumber"
            placeholder="Contact Number"
            value={formData.contactNumber}
            onChange={handleInputChange}
          />
          <textarea
            name="purpose"
            placeholder="Purpose of Borrowing"
            value={formData.purpose}
            onChange={handleInputChange}
            style={{ minHeight: '150px', resize: 'vertical', width: '100%', padding: '0.75rem' }}
          />
          
          <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
            <div style={{ flex: 1 }}>
              <label style={{ fontSize: '0.9rem', color: '#666' }}>Borrow Date</label>
              <input
                type="date"
                name="borrowDate"
                value={formData.borrowDate}
                onChange={handleInputChange}
                style={{ width: '100%', padding: '0.5rem' }}
              />
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ fontSize: '0.9rem', color: '#666' }}>Due Date</label>
              <input
                type="date"
                name="dueDate"
                value={formData.dueDate}
                onChange={handleInputChange}
                style={{ width: '100%', padding: '0.5rem' }}
              />
            </div>
          </div>

          <button type="submit" className="btn btn-primary" style={{ marginTop: '1rem' }}>Borrow Now</button>
        </form>
      </div>

      <h3>Currently Borrowed</h3>
      {activeBorrows.length === 0 ? (
        <div className="table-container empty-state">
          No items currently borrowed.
        </div>
      ) : (
        <div className="table-container" style={{ overflowX: 'auto' }}>
          <table>
            <thead>
              <tr>
                <th>Item</th>
                <th>Borrower</th>
                <th>Student ID</th>
                <th>Contact</th>
                <th>Purpose</th>
                <th>Borrow Date</th>
                <th>Due Date</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {activeBorrows.map(r => (
                <tr key={r.id}>
                  <td><strong>{r.item_name}</strong></td>
                  <td>
                    {r.borrower_name}<br />
                    <small>{r.year_section} • {r.college_program}</small>
                  </td>
                  <td>{r.student_id}</td>
                  <td>{r.contact_number || '-'}</td>
                  <td><small>{r.purpose || '-'}</small></td>
                  <td>{r.borrow_date}</td>
                  <td>{r.due_date}</td>
                  <td>
                    <button
                      className="btn btn-primary"
                      onClick={() => handleReturn(r)}
                    >
                      Mark as Returned
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <h3>Borrow History</h3>
      {history.length === 0 ? (
        <div className="table-container empty-state">
          No return history yet.
        </div>
      ) : (
        <div className="table-container" style={{ overflowX: 'auto' }}>
          <table>
            <thead>
              <tr>
                <th>Item</th>
                <th>Borrower</th>
                <th>Student ID</th>
                <th>Contact</th>
                <th>Purpose</th>
                <th>Borrowed</th>
                <th>Due</th>
                <th>Returned</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {history.map(r => (
                <tr key={r.id}>
                  <td>{r.item_name}</td>
                  <td>
                    {r.borrower_name}<br />
                    <small>{r.year_section} • {r.college_program}</small>
                  </td>
                  <td>{r.student_id}</td>
                  <td>{r.contact_number || '-'}</td>
                  <td><small>{r.purpose || '-'}</small></td>
                  <td>{r.borrow_date}</td>
                  <td>{r.due_date}</td>
                  <td>{r.return_date}</td>
                  <td><span style={{ color: 'var(--success)', fontWeight: '600' }}>Returned</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
