import React, { useState, useEffect } from 'react';
import AiChat from '../components/AiChat';
import './PatientDashboard.css';

const PatientDashboard = ({ navigate }) => {
  const [activeTab, setActiveTab] = useState('overview'); // 'overview', 'consultation', 'reports', 'prescriptions', 'chat'
  const [consultationStep, setConsultationStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  // Profile data (can be updated in Section 1)
  const [profile, setProfile] = useState({
    name: '',
    age: '',
    gender: '',
    bloodGroup: '',
    height: '',
    weight: '',
    emergencyContact: '',
  });

  // Symptoms Section Form State
  const [symptoms, setSymptoms] = useState({
    chiefComplaint: '',
    description: '',
    duration: '',
    painLevel: 5,
    fever: 'No',
    difficultyBreathing: 'No',
    additionalSymptoms: '',
  });

  // Medical History Form State
  const [history, setHistory] = useState({
    diabetes: false,
    hypertension: false,
    asthma: false,
    heartDisease: false,
    surgeries: '',
    otherConditions: '',
  });

  // Allergies
  const [allergies, setAllergies] = useState({
    medicine: '',
    food: '',
    environmental: '',
  });

  // Current Medications list
  const [medications, setMedications] = useState([]);
  const [tempMed, setTempMed] = useState({ name: '', dosage: '', frequency: '' });

  // Uploaded Files
  const [files, setFiles] = useState([]);

  // Additional Notes
  const [notes, setNotes] = useState('');

  // Fetched reports/consultations from backend
  const [fetchedConsultations, setFetchedConsultations] = useState([]);
  const [loadingReports, setLoadingReports] = useState(false);

  // Fetched consultation booking history from backend
  const [consultationHistory, setConsultationHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  // Active consultation count from backend
  const [activeConsultationCount, setActiveConsultationCount] = useState(0);

  // Upcoming visits from backend
  const [upcomingVisits, setUpcomingVisits] = useState([]);
  const [loadingUpcoming, setLoadingUpcoming] = useState(false);

  const fetchUpcomingVisits = async () => {
    setLoadingUpcoming(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) return;
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000';
      const response = await fetch(`${apiUrl}/consultation/upcoming`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      if (response.ok && data.response === 'success' && Array.isArray(data.data)) {
        setUpcomingVisits(data.data);
      } else {
        setUpcomingVisits([]);
      }
    } catch (err) {
      console.error('Failed to fetch upcoming visits:', err);
    } finally {
      setLoadingUpcoming(false);
    }
  };

  const fetchActiveConsultationCount = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000';
      const response = await fetch(`${apiUrl}/consultation/active-count`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      if (response.ok && data.response === 'success') {
        setActiveConsultationCount(Number(data.data) || 0);
      }
    } catch (err) {
      console.error('Failed to fetch active consultation count:', err);
    }
  };

  const fetchConsultationHistory = async () => {
    setLoadingHistory(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) return;
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000';
      const response = await fetch(`${apiUrl}/consultation/history/consultation`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      if (response.ok && data.response === 'success' && Array.isArray(data.data)) {
        setConsultationHistory(data.data);
      } else {
        setConsultationHistory([]);
      }
    } catch (err) {
      console.error('Failed to fetch consultation history:', err);
    } finally {
      setLoadingHistory(false);
    }
  };

  const fetchReports = async () => {
    setLoadingReports(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) return;
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000';
      const response = await fetch(`${apiUrl}/patient/consultations`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      if (response.ok && data.success) {
        setFetchedConsultations(data.consultations || []);
      }
    } catch (err) {
      console.error('Failed to fetch consultations:', err);
    } finally {
      setLoadingReports(false);
    }
  };

  useEffect(() => {
    fetchReports();
    fetchConsultationHistory();
    fetchActiveConsultationCount();
    fetchUpcomingVisits();
  }, []);

  useEffect(() => {
    if (activeTab === 'reports' || activeTab === 'overview') {
      fetchReports();
      fetchConsultationHistory();
      fetchActiveConsultationCount();
      fetchUpcomingVisits();
    }
  }, [activeTab]);

  // Handle profile edits
  const handleProfileChange = (field, val) => {
    setProfile(prev => ({ ...prev, [field]: val }));
  };

  // Add Medication to Table
  const addMedication = () => {
    if (tempMed.name.trim()) {
      setMedications([...medications, tempMed]);
      setTempMed({ name: '', dosage: '', frequency: '' });
    }
  };

  // Remove Medication
  const removeMedication = (index) => {
    setMedications(medications.filter((_, i) => i !== index));
  };

  // File Upload
  const handleFileUpload = (e) => {
    const uploadedFiles = Array.from(e.target.files);
    const newFiles = uploadedFiles.map(file => ({
      rawFile: file,
      name: file.name,
      size: (file.size / (1024 * 1024)).toFixed(2) + ' MB',
      type: file.type,
      preview: URL.createObjectURL(file)
    }));
    setFiles([...files, ...newFiles]);
  };

  const removeFile = (index) => {
    setFiles(files.filter((_, i) => i !== index));
  };

  // Submit Consultation Form
  const handleSubmitConsultation = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        alert('You are not logged in. Please log in first.');
        navigate('login');
        return;
      }
      const formData = new FormData();
      formData.append('age', Number(profile.age) || 0);
      formData.append('bloodGroup', profile.bloodGroup || '');
      formData.append('height', profile.height || '');
      formData.append('weight', profile.weight || '');
      formData.append('emergencyContact', profile.emergencyContact || '');
      formData.append('chiefComplaint', symptoms.chiefComplaint || '');
      formData.append('description', symptoms.description || '');
      formData.append('duration', symptoms.duration || '');
      formData.append('painLevel', Number(symptoms.painLevel) || 1);
      formData.append('fever', symptoms.fever || 'No');
      formData.append('difficultyBreathing', symptoms.difficultyBreathing || 'No');
      formData.append('additionalSymptoms', symptoms.additionalSymptoms || '');
      formData.append('preExistingConditions', JSON.stringify({
        diabetes: !!history.diabetes,
        hypertension: !!history.hypertension,
        asthma: !!history.asthma,
        heartDisease: !!history.heartDisease,
        surgeries: history.surgeries || '',
        otherConditions: history.otherConditions || ''
      }));
      formData.append('allergies', JSON.stringify({
        medicine: allergies.medicine || '',
        food: allergies.food || '',
        environmental: allergies.environmental || ''
      }));
      formData.append('currentMedications', JSON.stringify(medications));
      formData.append('additionalNotes', notes || '');

      files.forEach((file) => {
        if (file.rawFile) {
          formData.append('reports', file.rawFile);
        }
      });

      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000'
      const response = await fetch(`${apiUrl}/patient/save/consultation`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });
      const data = await response.json();
      if (response.ok && data.success) {
        setIsSubmitting(false);
        setSubmitSuccess(true);
      } else {
        alert(data.message || 'Failed to save consultation');
        setIsSubmitting(false);
      }
    } catch (err) {
      console.error(err);
      alert('Unable to connect to server. Please try again.');
      setIsSubmitting(false);
    }
  };

  const resetConsultation = () => {
    setConsultationStep(1);
    setSymptoms({
      chiefComplaint: '',
      description: '',
      duration: '',
      painLevel: 5,
      fever: 'No',
      difficultyBreathing: 'No',
      additionalSymptoms: '',
    });
    setHistory({
      diabetes: false,
      hypertension: false,
      asthma: false,
      heartDisease: false,
      surgeries: '',
      otherConditions: '',
    });
    setAllergies({ medicine: '', food: '', environmental: '' });
    setMedications([]);
    setFiles([]);
    setNotes('');
    setSubmitSuccess(false);
    setActiveTab('overview');
  };

  return (
    <div className="patient-dashboard-container">
      {/* Animated Background Blobs */}
      <div className="bg-glow-orb orb-1"></div>
      <div className="bg-glow-orb orb-2"></div>
      <div className="bg-glow-orb orb-3"></div>

      {/* Sidebar */}
      <aside className="patient-sidebar">
        <div className="sidebar-brand">
          <svg width="28" height="28" viewBox="0 0 32 32" fill="none">
            <rect width="32" height="32" rx="10" fill="url(#db-logo)" />
            <path d="M16 7v18M7 16h18" stroke="#050d1a" strokeWidth="3.5" strokeLinecap="round"/>
            <defs>
              <linearGradient id="db-logo" x1="0" y1="0" x2="32" y2="32">
                <stop stopColor="#00d4ff"/>
                <stop offset="1" stopColor="#06ffa5"/>
              </linearGradient>
            </defs>
          </svg>
          <span className="sidebar-brand-text">Medi<span className="gradient-text">Care</span></span>
        </div>

        <div className="patient-profile-summary">
          <div className="profile-avatar">{profile.name.split(' ').map(n=>n[0]).join('')}</div>
          <div className="profile-details">
            <h4>{profile.name}</h4>
            <span className="badge badge-primary" style={{ fontSize: '0.65rem' }}>Patient Account</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          <button className={`nav-item ${activeTab === 'overview' ? 'active' : ''}`} onClick={() => { setActiveTab('overview'); setSubmitSuccess(false); }}>
            <span className="nav-icon">📊</span> Overview
          </button>
          <button className={`nav-item ${activeTab === 'consultation' ? 'active' : ''}`} onClick={() => setActiveTab('consultation')}>
            <span className="nav-icon" style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>+</span> New Consultation
          </button>
          <button className={`nav-item ${activeTab === 'reports' ? 'active' : ''}`} onClick={() => setActiveTab('reports')}>
            <span className="nav-icon">📂</span> Medical Reports
          </button>
          <button className={`nav-item ${activeTab === 'prescriptions' ? 'active' : ''}`} onClick={() => setActiveTab('prescriptions')}>
            <span className="nav-icon">💊</span> Prescriptions
          </button>
        </nav>

        <div className="sidebar-footer">
          <button className="btn btn-secondary btn-sm" style={{ width: '100%' }} onClick={() => navigate('home')}>
            Log Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="dashboard-main-content">
        <header className="content-header">
          <div className="header-title-area">
            <h1>Patient Portal Dashboard</h1>
            <p>Welcome back, {profile.name}. Manage your appointments and consultations here.</p>
          </div>
          <button className="btn btn-primary" onClick={() => setActiveTab('consultation')}>
            <span className="nav-icon" style={{ fontSize: '1.2rem', fontWeight: 'bold', marginRight: '4px' }}>+</span> Start New Consultation
          </button>
        </header>

        {/* Dashboard Tabs Rendering */}
        <div className="dashboard-content-body">
          {activeTab === 'overview' && (
            <div className="tab-panel overview-panel">
              {/* Stats & Cards Row */}
              <div className="grid-3">
                <div className="glass-card stat-card">
                  <div className="card-badge bg-primary">📅</div>
                  <h3>Upcoming Visits</h3>
                  <div className="divider"></div>
                  {loadingUpcoming ? (
                    <div style={{ padding: 'var(--space-3)', color: 'var(--color-text-secondary)', textAlign: 'center' }}>
                      Loading…
                    </div>
                  ) : upcomingVisits.length === 0 ? (
                    <div style={{ padding: 'var(--space-3)', color: 'var(--color-text-secondary)', textAlign: 'center' }}>
                      No upcoming visits scheduled.
                    </div>
                  ) : (
                    upcomingVisits.map((visit, idx) => (
                      <div key={visit.id || visit.ConsultationId || idx} className="visit-item">
                        <p className="visit-time">{visit.day}, {visit.time}</p>
                        <p className="doctor-name">{visit.doctor?.name ? `Dr. ${visit.doctor.name}` : 'Doctor'}</p>
                        {visit.doctor?.specialization && (
                          <span className="badge badge-accent">{visit.doctor.specialization}</span>
                        )}
                      </div>
                    ))
                  )}
                </div>

                <div className="glass-card stat-card">
                  <div className="card-badge bg-secondary">📑</div>
                  <h3>Active Consultations</h3>
                  <p className="large-stat">{activeConsultationCount}</p>
                  <p className="stat-sub">AI is currently processing your intake form.</p>
                </div>

                <div className="glass-card stat-card">
                  <div className="card-badge bg-accent">🤖</div>
                  <h3>AI Assistant Chat</h3>
                  <p className="card-desc">Need immediate support or have quick questions?</p>
                  <button className="btn btn-secondary btn-sm" style={{ marginTop: 'var(--space-3)' }} onClick={() => setActiveTab('chat')}>
                    Ask AI Assistant
                  </button>
                </div>
              </div>

              {/* Booked Consultations Status */}
              <div className="glass-card list-card" style={{ marginTop: 'var(--space-8)' }}>
                <h3>Booked Consultations & Status</h3>
                <p className="section-subtitle">Track the status of your submitted consultation requests.</p>
                <div className="divider"></div>
                <div className="list-items" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
                  {fetchedConsultations.length === 0 ? (
                    <div style={{ padding: 'var(--space-4)', color: 'var(--color-text-secondary)', textAlign: 'center' }}>
                      No booked consultations found. Click "Start New Consultation" to book one.
                    </div>
                  ) : (
                    fetchedConsultations.map((c, idx) => (
                      <div key={c._id || c.id || idx} className="list-item" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 'var(--space-3) var(--space-4)', background: 'var(--color-bg-secondary)', borderRadius: 'var(--radius-md)' }}>
                        <div className="item-meta">
                          <span className="item-title" style={{ fontWeight: '600', color: 'var(--color-text-primary)' }}>{c.chiefComplaint || 'General consultation'}</span>
                          <span className="item-sub" style={{ display: 'block', fontSize: '0.8rem', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
                            Booked on: {c.createdAt ? new Date(c.createdAt).toLocaleString() : 'Just now'}
                          </span>
                        </div>
                        <span 
                          className="badge" 
                          style={{
                            backgroundColor: c.status === 'approved' ? 'rgba(6, 255, 165, 0.15)' : c.status === 'rejected' ? 'rgba(255, 87, 87, 0.15)' : 'rgba(255, 193, 7, 0.15)',
                            color: c.status === 'approved' ? '#06ffa5' : c.status === 'rejected' ? '#ff5757' : '#ffc107',
                            border: `1px solid ${c.status === 'approved' ? '#06ffa5' : c.status === 'rejected' ? '#ff5757' : '#ffc107'}`,
                            padding: '4px 10px',
                            borderRadius: 'var(--radius-full)',
                            fontSize: '0.75rem',
                            fontWeight: 'bold',
                            textTransform: 'capitalize'
                          }}
                        >
                          {c.status || 'pending'}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Lists Section */}
              <div className="grid-2" style={{ marginTop: 'var(--space-8)' }}>
                {/* Previous Visits */}
                <div className="glass-card list-card">
                  <h3>Previous Visits</h3>
                  <div className="divider"></div>
                  <div className="list-items">
                    {loadingHistory ? (
                      <div style={{ padding: 'var(--space-4)', color: 'var(--color-text-secondary)', textAlign: 'center' }}>
                        Loading history…
                      </div>
                    ) : consultationHistory.length === 0 ? (
                      <div style={{ padding: 'var(--space-4)', color: 'var(--color-text-secondary)', textAlign: 'center' }}>
                        No previous visits found.
                      </div>
                    ) : (
                      consultationHistory.map((c, idx) => (
                        <div key={c.id || c.ConsultationId || idx} className="list-item">
                          <div className="item-meta">
                            <span className="item-title">{c.ConsultationId || 'Consultation'}</span>
                            <span className="item-sub">{c.day} · {c.date} {c.time ? `· ${c.time}` : ''}</span>
                          </div>
                          <span className="badge badge-secondary" style={{ textTransform: 'capitalize' }}>{c.status || 'booked'}</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Prescriptions List */}
                <div className="glass-card list-card">
                  <h3>Recent Prescriptions</h3>
                  <div className="divider"></div>
                  <div className="list-items">
                    <div className="list-item">
                      <div className="item-meta">
                        <span className="item-title">Metformin 500mg</span>
                        <span className="item-sub">Dr. Sarah Chen · Twice Daily</span>
                      </div>
                      <button className="btn btn-secondary btn-sm">Download PDF</button>
                    </div>
                    <div className="list-item">
                      <div className="item-meta">
                        <span className="item-title">Panadol 500mg</span>
                        <span className="item-sub">Dr. Lisa Johnson · As Needed</span>
                      </div>
                      <button className="btn btn-secondary btn-sm">Download PDF</button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'reports' && (
            <div className="tab-panel reports-panel glass-card">
              <h2>My Medical Reports</h2>
              <p className="section-subtitle">View and download all previously submitted medical tests & diagnostic reports.</p>
              <div className="divider"></div>
              {loadingReports ? (
                <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--color-text-secondary)' }}>Loading reports…</div>
              ) : (
                <div className="reports-grid">
                  {fetchedConsultations.length === 0 || !fetchedConsultations.some(c => c.uploadedReports && c.uploadedReports.length > 0) ? (
                    <div style={{ color: 'var(--color-text-secondary)', padding: '2rem', textAlign: 'center', width: '100%' }}>
                      No medical reports uploaded yet.
                    </div>
                  ) : (
                    fetchedConsultations.map((consultation) => 
                      (consultation.uploadedReports || []).map((report, rIdx) => (
                        <div key={`${consultation._id || consultation.id}-${rIdx}`} className="report-item-card">
                          <div className="report-icon">📄</div>
                          <div className="report-info">
                            <h4>{report.fileName}</h4>
                            <p>Uploaded on {new Date(report.uploadedAt).toLocaleDateString()}</p>
                          </div>
                          <button 
                            className="btn btn-secondary btn-sm"
                            onClick={() => window.open(report.fileUrl, '_blank')}
                          >
                            View Report
                          </button>
                        </div>
                      ))
                    )
                  )}
                </div>
              )}
            </div>
          )}

          {activeTab === 'prescriptions' && (
            <div className="tab-panel prescriptions-panel glass-card">
              <h2>My Prescriptions</h2>
              <p className="section-subtitle">Active and past prescriptions from your consulting doctors.</p>
              <div className="divider"></div>
              <div className="reports-grid">
                <div className="report-item-card">
                  <div className="report-icon">💊</div>
                  <div className="report-info">
                    <h4>Cardio Consultation Prescription</h4>
                    <p>Issued by Dr. Sarah Chen · Today</p>
                  </div>
                  <button className="btn btn-primary btn-sm">Download PDF</button>
                </div>
              </div>
            </div>
          )}



          {activeTab === 'consultation' && (
            <div className="tab-panel consultation-panel">
              {submitSuccess ? (
                <div className="glass-card success-card-center animate-fade-in-up">
                  <div className="success-icon-wrap">🎉</div>
                  <h2>Consultation Submitted Successfully!</h2>
                  <p className="lead-text">
                    Your consultation has been submitted. Our AI is preparing your case summary. This usually takes a few moments.
                  </p>
                  <p className="sub-text">You do not need to wait on this screen. You will be notified once the doctor assigns your prescription.</p>
                  <button className="btn btn-primary btn-lg" onClick={resetConsultation}>
                    Go Back to Overview
                  </button>
                </div>
              ) : (
                <div className="consultation-wizard-wrap">
                  {/* Multi-step Navigation Header */}
                  <div className="wizard-stepper glass-card">
                    {[1, 2, 3, 4, 5, 6, 7].map((num) => (
                      <div key={num} className={`step-indicator ${consultationStep === num ? 'active' : ''} ${consultationStep > num ? 'completed' : ''}`}>
                        <span className="step-num">{num}</span>
                        <span className="step-label">
                          {num === 1 && 'Basic Info'}
                          {num === 2 && 'Symptoms'}
                          {num === 3 && 'History'}
                          {num === 4 && 'Allergies'}
                          {num === 5 && 'Meds'}
                          {num === 6 && 'Reports'}
                          {num === 7 && 'Review'}
                        </span>
                      </div>
                    ))}
                  </div>

                  <form className="glass-card wizard-form-body" onSubmit={handleSubmitConsultation}>
                    {/* Section 1: Basic Info */}
                    {consultationStep === 1 && (
                      <div className="wizard-step-content animate-fade-in-up">
                        <h2>Section 1 – Basic Information</h2>
                        <p className="step-description">Verify or update your profile details for this consultation.</p>
                        <div className="divider"></div>

                        <div className="form-grid">
                          <div className="form-group">
                            <label>Age</label>
                            <input type="number" className="auth-form__input" value={profile.age} onChange={(e) => handleProfileChange('age', e.target.value)} />
                          </div>

                          <div className="form-group">
                            <label>Blood Group</label>
                            <input type="text" className="auth-form__input" value={profile.bloodGroup} onChange={(e) => handleProfileChange('bloodGroup', e.target.value)} />
                          </div>

                          <div className="form-group">
                            <label>Height</label>
                            <input type="text" className="auth-form__input" value={profile.height} onChange={(e) => handleProfileChange('height', e.target.value)} />
                          </div>

                          <div className="form-group">
                            <label>Weight</label>
                            <input type="text" className="auth-form__input" value={profile.weight} onChange={(e) => handleProfileChange('weight', e.target.value)} />
                          </div>

                          <div className="form-group full-width">
                            <label>Emergency Contact</label>
                            <input type="text" className="auth-form__input" value={profile.emergencyContact} onChange={(e) => handleProfileChange('emergencyContact', e.target.value)} />
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Section 2: Symptoms */}
                    {consultationStep === 2 && (
                      <div className="wizard-step-content animate-fade-in-up">
                        <h2>Section 2 – Symptoms</h2>
                        <p className="step-description">Describe the primary reason for your visit in detail.</p>
                        <div className="divider"></div>

                        <div className="form-group">
                          <label>Chief Complaint (Primary Issue)</label>
                          <input
                            type="text"
                            placeholder="e.g. Severe headache, persistent cough"
                            className="auth-form__input"
                            value={symptoms.chiefComplaint}
                            onChange={(e) => setSymptoms({ ...symptoms, chiefComplaint: e.target.value })}
                            required
                          />
                        </div>

                        <div className="form-group" style={{ marginTop: 'var(--space-4)' }}>
                          <label>Symptom Description (Natural Language)</label>
                          <textarea
                            className="auth-form__input auth-form__textarea"
                            placeholder="Describe in your own words. e.g. I have had a fever and body pain for four days..."
                            rows={4}
                            value={symptoms.description}
                            onChange={(e) => setSymptoms({ ...symptoms, description: e.target.value })}
                            required
                          />
                        </div>

                        <div className="form-grid" style={{ marginTop: 'var(--space-4)' }}>
                          <div className="form-group">
                            <label>Duration of Symptoms</label>
                            <input
                              type="text"
                              placeholder="e.g. 4 days, 2 weeks"
                              className="auth-form__input"
                              value={symptoms.duration}
                              onChange={(e) => setSymptoms({ ...symptoms, duration: e.target.value })}
                              required
                            />
                          </div>

                          <div className="form-group">
                            <label>Pain Level (1 - 10): {symptoms.painLevel}</label>
                            <input
                              type="range"
                              min="1"
                              max="10"
                              className="pain-range-slider"
                              value={symptoms.painLevel}
                              onChange={(e) => setSymptoms({ ...symptoms, painLevel: parseInt(e.target.value) })}
                            />
                          </div>

                          <div className="form-group">
                            <label>Fever present?</label>
                            <select className="auth-form__input auth-form__select" value={symptoms.fever} onChange={(e) => setSymptoms({ ...symptoms, fever: e.target.value })}>
                              <option value="No">No</option>
                              <option value="Yes">Yes</option>
                            </select>
                          </div>

                          <div className="form-group">
                            <label>Difficulty Breathing?</label>
                            <select className="auth-form__input auth-form__select" value={symptoms.difficultyBreathing} onChange={(e) => setSymptoms({ ...symptoms, difficultyBreathing: e.target.value })}>
                              <option value="No">No</option>
                              <option value="Yes">Yes</option>
                            </select>
                          </div>
                        </div>

                        <div className="form-group" style={{ marginTop: 'var(--space-4)' }}>
                          <label>Additional Symptoms / Remarks</label>
                          <input
                            type="text"
                            placeholder="e.g. Sore throat, chills, dizziness"
                            className="auth-form__input"
                            value={symptoms.additionalSymptoms}
                            onChange={(e) => setSymptoms({ ...symptoms, additionalSymptoms: e.target.value })}
                          />
                        </div>
                      </div>
                    )}

                    {/* Section 3: Medical History */}
                    {consultationStep === 3 && (
                      <div className="wizard-step-content animate-fade-in-up">
                        <h2>Section 3 – Medical History</h2>
                        <p className="step-description">Provide existing conditions and medical background.</p>
                        <div className="divider"></div>

                        <label className="form-group-label" style={{ display: 'block', marginBottom: 'var(--space-4)' }}>Select Pre-existing Conditions</label>
                        <div className="checkbox-grid">
                          {[
                            { key: 'diabetes', label: 'Diabetes' },
                            { key: 'hypertension', label: 'Hypertension' },
                            { key: 'asthma', label: 'Asthma' },
                            { key: 'heartDisease', label: 'Heart Disease' }
                          ].map((cond) => (
                            <label key={cond.key} className="checkbox-card">
                              <input
                                type="checkbox"
                                checked={history[cond.key]}
                                onChange={(e) => setHistory({ ...history, [cond.key]: e.target.checked })}
                              />
                              <span>{cond.label}</span>
                            </label>
                          ))}
                        </div>

                        <div className="form-group" style={{ marginTop: 'var(--space-6)' }}>
                          <label>Previous Surgeries (if any)</label>
                          <input
                            type="text"
                            placeholder="e.g. Appendectomy in 2021, none"
                            className="auth-form__input"
                            value={history.surgeries}
                            onChange={(e) => setHistory({ ...history, surgeries: e.target.value })}
                          />
                        </div>

                        <div className="form-group" style={{ marginTop: 'var(--space-4)' }}>
                          <label>Other Chronic Conditions / Notes</label>
                          <textarea
                            placeholder="Type any other health conditions you are treating..."
                            className="auth-form__input auth-form__textarea"
                            rows={3}
                            value={history.otherConditions}
                            onChange={(e) => setHistory({ ...history, otherConditions: e.target.value })}
                          />
                        </div>
                      </div>
                    )}

                    {/* Section 4: Allergies */}
                    {consultationStep === 4 && (
                      <div className="wizard-step-content animate-fade-in-up">
                        <h2>Section 4 – Allergies</h2>
                        <p className="step-description">Specify any drug, food or environmental allergies you have.</p>
                        <div className="divider"></div>

                        <div className="form-group">
                          <label>Medicine Allergies</label>
                          <input
                            type="text"
                            placeholder="e.g. Penicillin, Sulfa drugs (Leave blank if none)"
                            className="auth-form__input"
                            value={allergies.medicine}
                            onChange={(e) => setAllergies({ ...allergies, medicine: e.target.value })}
                          />
                        </div>

                        <div className="form-group" style={{ marginTop: 'var(--space-4)' }}>
                          <label>Food Allergies</label>
                          <input
                            type="text"
                            placeholder="e.g. Peanuts, Dairy, Seafood"
                            className="auth-form__input"
                            value={allergies.food}
                            onChange={(e) => setAllergies({ ...allergies, food: e.target.value })}
                          />
                        </div>

                        <div className="form-group" style={{ marginTop: 'var(--space-4)' }}>
                          <label>Environmental Allergies</label>
                          <input
                            type="text"
                            placeholder="e.g. Pollen, Dust mites, Pet dander"
                            className="auth-form__input"
                            value={allergies.environmental}
                            onChange={(e) => setAllergies({ ...allergies, environmental: e.target.value })}
                          />
                        </div>
                      </div>
                    )}

                    {/* Section 5: Current Medications */}
                    {consultationStep === 5 && (
                      <div className="wizard-step-content animate-fade-in-up">
                        <h2>Section 5 – Current Medications</h2>
                        <p className="step-description">Add medications you are currently taking.</p>
                        <div className="divider"></div>

                        {/* Temp Med Input Row */}
                        <div className="med-input-row">
                          <input
                            type="text"
                            placeholder="Medicine Name (e.g. Metformin)"
                            className="auth-form__input"
                            value={tempMed.name}
                            onChange={(e) => setTempMed({ ...tempMed, name: e.target.value })}
                          />
                          <input
                            type="text"
                            placeholder="Dosage (e.g. 500 mg)"
                            className="auth-form__input"
                            value={tempMed.dosage}
                            onChange={(e) => setTempMed({ ...tempMed, dosage: e.target.value })}
                          />
                          <input
                            type="text"
                            placeholder="Frequency (e.g. Twice Daily)"
                            className="auth-form__input"
                            value={tempMed.frequency}
                            onChange={(e) => setTempMed({ ...tempMed, frequency: e.target.value })}
                          />
                          <button type="button" className="btn btn-primary" onClick={addMedication}>
                            Add Medicine
                          </button>
                        </div>

                        <div className="medication-table-wrap" style={{ marginTop: 'var(--space-6)' }}>
                          <table className="medication-table">
                            <thead>
                              <tr>
                                <th>Medicine</th>
                                <th>Dosage</th>
                                <th>Frequency</th>
                                <th>Action</th>
                              </tr>
                            </thead>
                            <tbody>
                              {medications.length === 0 ? (
                                <tr>
                                  <td colSpan="4" style={{ textAlign: 'center', color: 'var(--color-text-secondary)' }}>No current medications added.</td>
                                </tr>
                              ) : (
                                medications.map((med, idx) => (
                                  <tr key={idx}>
                                    <td><strong>{med.name}</strong></td>
                                    <td>{med.dosage}</td>
                                    <td>{med.frequency}</td>
                                    <td>
                                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => removeMedication(idx)}>Remove</button>
                                    </td>
                                  </tr>
                                ))
                              )}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}

                    {/* Section 6: Upload Reports */}
                    {consultationStep === 6 && (
                      <div className="wizard-step-content animate-fade-in-up">
                        <h2>Section 6 – Upload Medical Reports</h2>
                        <p className="step-description">Upload previous blood reports, CBC, MRI, CT scan, X-Ray, previous prescriptions, etc. (Simulated Cloudinary Upload)</p>
                        <div className="divider"></div>

                        <div className="file-uploader-box">
                          <input type="file" multiple id="report-file-picker" className="hidden-file-input" onChange={handleFileUpload} />
                          <label htmlFor="report-file-picker" className="uploader-label">
                            <span className="upload-icon">📁</span>
                            <strong>Click to select documents</strong>
                            <span>Supports CBC, MRI, CT Scan, X-Ray, ECG, Prescriptions</span>
                          </label>
                        </div>

                        {/* File Previews */}
                        {files.length > 0 && (
                          <div className="uploaded-files-previews" style={{ marginTop: 'var(--space-6)' }}>
                            <h3>Selected Reports for Secure Cloudinary Upload ({files.length})</h3>
                            <div className="file-preview-grid">
                              {files.map((file, idx) => (
                                <div key={idx} className="file-preview-card">
                                  <div className="file-icon-placeholder">📄</div>
                                  <div className="file-info">
                                    <p className="file-name">{file.name}</p>
                                    <p className="file-size">{file.size}</p>
                                  </div>
                                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => removeFile(idx)}>✕</button>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Section 7: Additional Notes & Final Submit */}
                    {consultationStep === 7 && (
                      <div className="wizard-step-content animate-fade-in-up">
                        <h2>Section 7 – Additional Notes & Review</h2>
                        <p className="step-description">Enter any additional notes and review your consultation summary before final submission.</p>
                        <div className="divider"></div>

                        <div className="form-group">
                          <label>Additional Notes (Optional)</label>
                          <textarea
                            placeholder="e.g. Chest pain becomes worse while climbing stairs."
                            className="auth-form__input auth-form__textarea"
                            rows={3}
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                          />
                        </div>

                        <div className="review-summary-card glass-card" style={{ marginTop: 'var(--space-6)', padding: 'var(--space-4)' }}>
                          <h3>Review Summary</h3>
                          <div className="divider"></div>
                          <div className="summary-grid">
                            <p><strong>Chief Complaint:</strong> {symptoms.chiefComplaint || 'Not specified'}</p>
                            <p><strong>Duration:</strong> {symptoms.duration || 'Not specified'}</p>
                            <p><strong>Pain Level:</strong> {symptoms.painLevel} / 10</p>
                            <p><strong>Emergency Contact:</strong> {profile.emergencyContact}</p>
                            <p>
                              <strong>Medications Added:</strong> {medications.map(m=>m.name).join(', ') || 'None'}
                            </p>
                            <p>
                              <strong>Uploaded Reports:</strong> {files.length} report(s) selected
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Stepper Actions Buttons */}
                    <div className="wizard-actions-row" style={{ marginTop: 'var(--space-8)' }}>
                      {consultationStep > 1 && (
                        <button type="button" className="btn btn-secondary" onClick={() => setConsultationStep(prev => prev - 1)}>
                          Back
                        </button>
                      )}

                      {consultationStep < 7 ? (
                        <button
                          type="button"
                          className="btn btn-primary"
                          style={{ marginLeft: 'auto' }}
                          onClick={() => {
                            if (consultationStep === 2 && (!symptoms.chiefComplaint || !symptoms.description || !symptoms.duration)) {
                              alert('Please fill out the Chief Complaint, Description, and Duration fields.');
                              return;
                            }
                            setConsultationStep(prev => prev + 1);
                          }}
                        >
                          Next Section
                        </button>
                      ) : (
                        <button
                          type="submit"
                          className="btn btn-primary auth-form__submit"
                          style={{ marginLeft: 'auto', maxWidth: '300px' }}
                          disabled={isSubmitting}
                        >
                          {isSubmitting ? 'Submitting Case...' : 'Submit Consultation'}
                        </button>
                      )}
                    </div>
                  </form>
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      {/* Floating AI Chat Assistant */}
      <AiChat />
    </div>
  );
};

export default PatientDashboard;
