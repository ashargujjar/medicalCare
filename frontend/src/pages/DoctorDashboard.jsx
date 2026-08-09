import React, { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import AiChat from '../components/AiChat';
import './DoctorDashboard.css';

// Mock Patient Data representing incoming consultations processed by AI
const initialPatients = [
  {
    id: 'p-1',
    name: 'John Miller',
    age: 28,
    gender: 'Male',
    bloodGroup: 'O+',
    height: "5'9\"",
    weight: '74 kg',
    phone: '+92 300 1234567',
    email: 'john.miller@example.com',
    emergencyContact: '+92 321 4567890 (Jane Miller - Spouse)',
    symptoms: {
      chiefComplaint: 'Severe Chest Tightness & Shortness of Breath',
      description: 'Patient reports sharp retrosternal chest pain that radiates to the left shoulder, beginning 4 hours ago. Pain becomes progressively worse while climbing stairs. Accompanied by mild sweating and mild anxiety.',
      duration: '4 hours',
      severity: '7 / 10',
      fever: 'No',
      difficultyBreathing: 'Yes'
    },
    medicalHistory: {
      diabetes: false,
      hypertension: true,
      asthma: false,
      heartDisease: true,
      surgeries: 'Appendectomy (2021)',
      otherConditions: 'Mild Hypercholesterolemia'
    },
    allergies: {
      medicine: 'Penicillin (causes hives)',
      food: 'Peanuts',
      environmental: 'Pollen'
    },
    medications: [
      { name: 'Metformin', dosage: '500 mg', frequency: 'Twice Daily' },
      { name: 'Atorvastatin', dosage: '20 mg', frequency: 'Once Daily' }
    ],
    aiSummary: {
      summary: '28-year-old male presenting with acute retrosternal chest pain (7/10) radiating to the left shoulder, exacerbated by exertion. Patient has a medical history of hypertension and hypercholesterolemia. Symptoms are highly suspicious of atypical Angina or early-onset Acute Coronary Syndrome.',
      suggestedSpecialty: 'Cardiology (Best Match: Urgent Referral)',
      keyFindings: 'Elevated blood pressure trends noted. Pre-visit notes state pain is exertion-dependent.',
      recommendedQuestions: [
        'Does the chest pain resolve with rest?',
        'Is there any history of cardiovascular diseases in your immediate family?',
        'Are you experiencing any numbness or tingling in your left arm?'
      ]
    },
    reports: [
      { name: 'ECG_Report_July2026.pdf', size: '1.2 MB', type: 'ECG', aiNotes: 'Mild ST-segment depression in anterior leads. Suggests ischemia.' },
      { name: 'CBC_Blood_Panel.pdf', size: '2.4 MB', type: 'Blood Report', aiNotes: 'All markers within normal limits. Troponin test pending.' }
    ],
    timeline: [
      { date: '12 June 2026', type: 'Consultation', doctor: 'Dr. Sarah Chen', diagnosis: 'Essential Hypertension', prescription: 'Lisinopril 10mg' },
      { date: '01 May 2026', type: 'Lab Test', doctor: 'City Labs', diagnosis: 'Lipid Profile', prescription: 'Started Atorvastatin 20mg' }
    ]
  },
  {
    id: 'p-2',
    name: 'Aisha Khan',
    age: 34,
    gender: 'Female',
    bloodGroup: 'B+',
    height: "5'4\"",
    weight: '62 kg',
    phone: '+92 312 9876543',
    email: 'aisha.k@example.com',
    emergencyContact: '+92 333 1112223 (Father)',
    symptoms: {
      chiefComplaint: 'Chronic Migraines and Visual Disturbances',
      description: 'Throbbing unilateral headache lasting 2 days, accompanied by photophobia, phonophobia, and temporary visual aura (zig-zag lines).',
      duration: '2 days',
      severity: '8 / 10',
      fever: 'No',
      difficultyBreathing: 'No'
    },
    medicalHistory: {
      diabetes: false,
      hypertension: false,
      asthma: true,
      heartDisease: false,
      surgeries: 'None',
      otherConditions: 'Allergic Rhinitis'
    },
    allergies: {
      medicine: 'Sulfa Drugs',
      food: 'None',
      environmental: 'Dust Mites'
    },
    medications: [
      { name: 'Inhaler Albuterol', dosage: '2 puffs', frequency: 'As needed' }
    ],
    aiSummary: {
      summary: '34-year-old female presenting with severe throbbing migraine with aura. Triggers include bright lights and stress.',
      suggestedSpecialty: 'Neurology (Best Match)',
      keyFindings: 'Visual aura precedes headache onset.',
      recommendedQuestions: [
        'How often do these migraines occur in a month?',
        'Does sleep or resting in a dark room resolve the symptoms?',
        'Have you noticed any dietary triggers?'
      ]
    },
    reports: [
      { name: 'Brain_MRI_2025.jpg', size: '4.8 MB', type: 'MRI', aiNotes: 'MRI Brain scan shows no structural abnormalities or lesions.' }
    ],
    timeline: [
      { date: '10 Feb 2026', type: 'Consultation', doctor: 'Dr. Rajan Patel', diagnosis: 'Migraine with Aura', prescription: 'Sumatriptan 50mg' }
    ]
  }
];

const DoctorDashboard = ({ navigate }) => {
  const [patients, setPatients] = useState(initialPatients);
  const [selectedPatientId, setSelectedPatientId] = useState('p-1');
  const [activeView, setActiveView] = useState('overview'); // 'overview' | 'case-view' | 'chat' | 'settings'

  // Qualifications and timings state
  const [qualifications, setQualifications] = useState([]);
  const [newQual, setNewQual] = useState('');
  const [timing, setTiming] = useState({
    startTime: '09:00',
    endTime: '17:00',
    days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']
  });

  const fetchQualifications = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000';
      const response = await fetch(`${apiUrl}/doctor/qualifications`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (response.ok && data.success) {
        setQualifications(data.qualifications || []);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const saveQualifications = async (updatedQuals) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000';
      const response = await fetch(`${apiUrl}/doctor/qualifications`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ qualifications: updatedQuals })
      });
      const data = await response.json();
      if (response.ok && data.success) {
        setQualifications(updatedQuals);
      } else {
        alert(data.message || 'Failed to update qualifications');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchTimings = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000';
      const response = await fetch(`${apiUrl}/doctor/timings`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (response.ok && data.success && data.timings) {
        setTiming({
          startTime: data.timings.startTime,
          endTime: data.timings.endTime,
          days: data.timings.days
        });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const saveTimings = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000';
      const response = await fetch(`${apiUrl}/doctor/timings`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          days: timing.days,
          startTime: timing.startTime,
          endTime: timing.endTime
        })
      });
      const data = await response.json();
      if (response.ok && data.success) {
        alert('Timings successfully saved to database!');
      } else {
        alert(data.message || 'Failed to update timings');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const [loadingPatients, setLoadingPatients] = useState(false);

  const fetchPatientConsultations = async () => {
    try {
      setLoadingPatients(true);
      const token = localStorage.getItem('token');
      if (!token) return;
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000';
      const response = await fetch(`${apiUrl}/patient/all-consultations`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (response.ok && data.success && Array.isArray(data.consultations) && data.consultations.length > 0) {
        const fetchedPatients = await Promise.all(data.consultations.map(async (c, index) => {
          const consultationId = c._id || c.ConsultationId;
          
          let aiReportText = '';
          try {
            const reportRes = await fetch(`${apiUrl}/consultation/getReport?ConsultationId=${consultationId}`, {
              headers: { 'Authorization': `Bearer ${token}` }
            });
            const reportData = await reportRes.json();
            if (reportRes.ok && reportData.success && reportData.report) {
              aiReportText = reportData.report.report || (typeof reportData.report === 'string' ? reportData.report : '');
            }
          } catch (e) {
            console.error('Error fetching report for consultation:', consultationId, e);
          }

          return {
            id: c._id || `backend-${index}`,
            ConsultationId: consultationId,
            name: c.name || `Patient #${c.userId}`,
            age: c.age || 'N/A',
            gender: c.gender || 'Not Specified',
            bloodGroup: c.bloodGroup || 'N/A',
            height: c.height || "N/A",
            weight: c.weight || 'N/A',
            phone: c.phone || 'N/A',
            email: c.email || 'N/A',
            emergencyContact: c.emergencyContact || 'N/A',
            symptoms: {
              chiefComplaint: c.chiefComplaint || 'Consultation Intake',
              description: c.description || 'No description provided.',
              duration: c.duration || 'N/A',
              severity: `${c.painLevel || 5} / 10`,
              fever: c.fever || 'No',
              difficultyBreathing: c.difficultyBreathing || 'No'
            },
            medicalHistory: c.preExistingConditions || {
              diabetes: false,
              hypertension: false,
              asthma: false,
              heartDisease: false,
              surgeries: 'None',
              otherConditions: 'None'
            },
            allergies: c.allergies || {
              medicine: 'None',
              food: 'None',
              environmental: 'None'
            },
            medications: Array.isArray(c.currentMedications) ? c.currentMedications : [],
            aiSummary: {
              summary: c.chiefComplaint ? `Patient presenting with: ${c.chiefComplaint}. Duration: ${c.duration}` : 'Patient consultation summary',
              suggestedSpecialty: 'General Practice',
              keyFindings: c.additionalNotes || 'Pre-check intake completed.',
              fullReport: aiReportText,
              recommendedQuestions: [
                'How long have you experienced these symptoms?',
                'Are you currently taking any unlisted medications?'
              ]
            },
            reports: (c.uploadedReports || []).map(r => ({
              name: r.fileName || 'Uploaded Report',
              size: 'PDF / Image',
              type: 'Patient Upload',
              fileUrl: r.fileUrl,
              aiNotes: 'Uploaded by patient during intake'
            })),
            timeline: [
              {
                date: c.createdAt ? new Date(c.createdAt).toLocaleDateString() : 'Recent',
                type: 'Patient Intake',
                doctor: 'AI Pre-Check Receptionist',
                diagnosis: c.chiefComplaint || 'Initial Visit',
                prescription: 'Pending Doctor Evaluation'
              }
            ]
          };
        }));

        setPatients(fetchedPatients);
        if (fetchedPatients.length > 0) {
          setSelectedPatientId(fetchedPatients[0].id);
        }
      }
    } catch (err) {
      console.error('Error fetching patient consultations:', err);
    } finally {
      setLoadingPatients(false);
    }
  };

  useEffect(() => {
    fetchQualifications();
    fetchTimings();
    fetchPatientConsultations();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Fetch / refresh PreCheckReport when selected patient changes
  useEffect(() => {
    if (!selectedPatientId) return;
    const currentPat = patients.find(p => p.id === selectedPatientId);
    if (!currentPat) return;
    const token = localStorage.getItem('token');
    if (!token) return;
    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000';
    const consultationId = currentPat.ConsultationId || currentPat.id;

    fetch(`${apiUrl}/consultation/getReport?ConsultationId=${consultationId}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        if (data.success && data.report && data.report.report) {
          const reportContent = data.report.report;
          setPatients(prev => prev.map(p => p.id === selectedPatientId ? {
            ...p,
            aiSummary: {
              ...p.aiSummary,
              fullReport: reportContent
            }
          } : p));
        }
      })
      .catch(err => console.error('Error fetching report for selected patient:', err));
  }, [selectedPatientId]);

  const handleAddQualification = () => {
    if (newQual.trim()) {
      const updated = [...qualifications, newQual.trim()];
      saveQualifications(updated);
      setNewQual('');
    }
  };

  const handleRemoveQualification = (idx) => {
    const updated = qualifications.filter((_, i) => i !== idx);
    saveQualifications(updated);
  };

  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  // Tabs inside patient case details view
  const [caseActiveTab, setCaseActiveTab] = useState('summary'); // 'summary' | 'notebook' | 'history' | 'reports' | 'chat'

  // Custom AI Patient Context Chatbot states
  const [patientChatMessages, setPatientChatMessages] = useState({});
  const [patientChatInput, setPatientChatInput] = useState('');
  const [patientChatTyping, setPatientChatTyping] = useState(false);

  // Live notes fields
  const [clinicalNotes, setClinicalNotes] = useState('');
  const [diagnosisInput, setDiagnosisInput] = useState('');
  const [investigationsInput, setInvestigationsInput] = useState('');

  // Prescription generator state
  const [prescriptionForm, setPrescriptionForm] = useState({ name: '', dosage: '', frequency: '', duration: '' });
  const [prescribedMeds, setPrescribedMeds] = useState([]);
  const [prescriptionUploaded, setPrescriptionUploaded] = useState(false);

  const selectedPatient = patients.find(p => p.id === selectedPatientId) || patients[0] || null;

  const currentChatHistory = (selectedPatient && patientChatMessages[selectedPatient.id]) || [
    {
      id: 'welcome',
      sender: 'ai',
      text: selectedPatient
        ? `Hello Dr. Sarah Chen! I have fully indexed ${selectedPatient.name}'s medical files, intake symptoms, and history. Ask me anything about this patient's allergies, current medications, clinical summary, or past timeline.`
        : `Hello Dr. Sarah Chen! Select a patient from the queue to review their medical files.`
    }
  ];

  const handleSendPatientChatMessage = async (e) => {
    e.preventDefault();
    if (!selectedPatient || !patientChatInput.trim()) return;

    const queryText = patientChatInput.trim();
    const userMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: queryText
    };

    const newChatHistory = [...currentChatHistory, userMessage];
    setPatientChatMessages(prev => ({
      ...prev,
      [selectedPatient.id]: newChatHistory
    }));
    setPatientChatInput('');
    setPatientChatTyping(true);

    try {
      const token = localStorage.getItem('token');
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000';
      const consultationId = selectedPatient.ConsultationId || selectedPatient.id;

      const response = await fetch(`${apiUrl}/doctor/chatWithAi`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          question: queryText,
          consultationId: consultationId,
          reportId: selectedPatient.reportId || consultationId
        })
      });

      const data = await response.json();
      let aiText = '';
      if (response.ok && data.success && data.answer) {
        aiText = data.answer;
      } else {
        aiText = data.message || 'Unable to retrieve answer from AI doctor assistant.';
      }

      setPatientChatMessages(prev => ({
        ...prev,
        [selectedPatient.id]: [...newChatHistory, {
          id: (Date.now() + 1).toString(),
          sender: 'ai',
          text: aiText
        }]
      }));
    } catch (err) {
      console.error('Error calling doctor chatWithAi API:', err);
      setPatientChatMessages(prev => ({
        ...prev,
        [selectedPatient.id]: [...newChatHistory, {
          id: (Date.now() + 1).toString(),
          sender: 'ai',
          text: 'An error occurred while connecting to the AI assistant.'
        }]
      }));
    } finally {
      setPatientChatTyping(false);
    }
  };

  // Fetch existing Prescription & Clinical Notes when selected patient changes
  useEffect(() => {
    if (!selectedPatientId) return;
    const currentPat = patients.find(p => p.id === selectedPatientId);
    if (!currentPat) return;
    const token = localStorage.getItem('token');
    if (!token) return;
    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000';
    const consultationId = currentPat.ConsultationId || currentPat.id;

    fetch(`${apiUrl}/consultation/prescription?consultationId=${consultationId}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        if (data.success && data.prescription) {
          setClinicalNotes(data.prescription.consultationNotes || '');
          setDiagnosisInput(data.prescription.diagnosis || '');
          setInvestigationsInput(Array.isArray(data.prescription.testRequired) ? data.prescription.testRequired.join(', ') : '');
          setPrescribedMeds(Array.isArray(data.prescription.prescription) ? data.prescription.prescription : []);
        } else {
          setClinicalNotes('');
          setDiagnosisInput('');
          setInvestigationsInput('');
          setPrescribedMeds([]);
        }
      })
      .catch(err => console.error('Error fetching prescription for selected patient:', err));
  }, [selectedPatientId]);

  const handleAddMedToPrescription = () => {
    if (prescriptionForm.name.trim()) {
      setPrescribedMeds([...prescribedMeds, prescriptionForm]);
      setPrescriptionForm({ name: '', dosage: '', frequency: '', duration: '' });
    }
  };

  const handleRemoveMedFromPrescription = (idx) => {
    setPrescribedMeds(prescribedMeds.filter((_, i) => i !== idx));
  };

  // Submit Prescription to Backend Database
  const handleSubmitPrescription = async (e) => {
    e.preventDefault();
    if (!selectedPatient) return;
    if (prescribedMeds.length === 0 && !clinicalNotes && !diagnosisInput) {
      alert('Please enter clinical notes, diagnosis, or add a prescribed medicine.');
      return;
    }

    setPrescriptionUploaded(true);

    try {
      const token = localStorage.getItem('token');
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000';
      const consultationId = selectedPatient.ConsultationId || selectedPatient.id;

      const response = await fetch(`${apiUrl}/consultation/prescription`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          consultationId: String(consultationId),
          consultationNotes: clinicalNotes,
          diagnosis: diagnosisInput,
          testRequired: investigationsInput ? investigationsInput.split(',').map(s => s.trim()).filter(Boolean) : [],
          prescription: prescribedMeds
        })
      });

      const data = await response.json();
      if (response.ok && data.success) {
        const updatedPatients = patients.map(p => {
          if (p.id === selectedPatient.id) {
            const newVisit = {
              date: 'Today',
              type: 'Consultation',
              doctor: 'Dr. Sarah Chen',
              diagnosis: diagnosisInput || 'General Assessment',
              prescription: prescribedMeds.map(m => `${m.name} (${m.dosage} - ${m.frequency})`).join(', ') || 'See Notes'
            };
            return {
              ...p,
              timeline: [newVisit, ...p.timeline]
            };
          }
          return p;
        });

        setPatients(updatedPatients);
        alert(`Prescription & notes successfully saved to database for ${selectedPatient.name}!`);
      } else {
        alert(data.message || 'Failed to save prescription to backend.');
      }
    } catch (err) {
      console.error('Error saving prescription:', err);
      alert('Network error while saving prescription.');
    } finally {
      setPrescriptionUploaded(false);
    }
  };

  return (
    <div className="doctor-dashboard-container">
      {/* Sidebar */}
      <aside className="doctor-sidebar">
        <div className="sidebar-brand">
          <svg width="28" height="28" viewBox="0 0 32 32" fill="none">
            <rect width="32" height="32" rx="10" fill="url(#doc-logo)" />
            <path d="M16 7v18M7 16h18" stroke="#050d1a" strokeWidth="3.5" strokeLinecap="round" />
            <defs>
              <linearGradient id="doc-logo" x1="0" y1="0" x2="32" y2="32">
                <stop stopColor="#00d4ff" />
                <stop offset="1" stopColor="#06ffa5" />
              </linearGradient>
            </defs>
          </svg>
          <span className="sidebar-brand-text">Medi<span className="gradient-text">Care</span></span>
        </div>

        <div className="doctor-profile-summary">
          <div className="profile-avatar doc-avatar-bg">SC</div>
          <div className="profile-details">
            <h4>Dr. Sarah Chen</h4>
            <span className="badge badge-accent" style={{ fontSize: '0.65rem', marginBottom: '4px', display: 'inline-block' }}>Cardiologist</span>
            <div className="profile-quals" style={{ fontSize: '0.7rem', color: 'var(--color-text-secondary)' }}>
              {qualifications.join(', ')}
            </div>
          </div>
        </div>

        <nav className="sidebar-nav">
          <button className={`nav-item ${activeView === 'overview' ? 'active' : ''}`} onClick={() => setActiveView('overview')}>
            📋 Queue Overview
          </button>
          <button className={`nav-item ${activeView === 'case-view' ? 'active' : ''}`} onClick={() => setActiveView('case-view')}>
            🔎 Patient Case View
          </button>
          <button className={`nav-item ${activeView === 'chat' ? 'active' : ''}`} onClick={() => setActiveView('chat')}>
            🤖 AI Medical Assistant
          </button>
          <button className={`nav-item ${activeView === 'settings' ? 'active' : ''}`} onClick={() => setActiveView('settings')}>
            ⚙️ Settings & Timings
          </button>
        </nav>

        <div className="sidebar-footer">
          <button className="btn btn-secondary btn-sm" style={{ width: '100%' }} onClick={() => navigate('home')}>
            Log Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="dashboard-main-content">
        <header className="content-header">
          <div className="header-title-area">
            <h1>Doctor Portal</h1>
            <p>Today is July 26, 2026. Review incoming cases and AI-triaged patient summaries.</p>
          </div>
        </header>

        <div className="dashboard-content-body">
          {activeView === 'overview' && (
            <div className="tab-panel overview-panel animate-fade-in-up">
              <div className="overview-stats grid-3" style={{ marginBottom: 'var(--space-8)' }}>
                <div className="glass-card stat-card">
                  <h3>Consultation Queue</h3>
                  <p className="large-stat">{patients.length}</p>
                  <p className="stat-sub">Active patients waiting in queue</p>
                </div>
                <div className="glass-card stat-card">
                  <h3>Avg Consultation Time</h3>
                  <p className="large-stat" style={{ color: 'var(--color-secondary)' }}>12 Min</p>
                  <p className="stat-sub">Optimized via AI Case Summaries</p>
                </div>
                <div className="glass-card stat-card">
                  <h3>System Status</h3>
                  <p className="large-stat" style={{ color: 'var(--color-accent)' }}>Online</p>
                  <p className="stat-sub">AI Receptionist Core Active</p>
                </div>
              </div>

              {/* Waiting queue list */}
              <div className="glass-card list-card">
                <h2>Today's Patient Queue</h2>
                <p className="section-subtitle">Select a patient below to open their comprehensive consultation profile.</p>
                <div className="divider"></div>

                <div className="queue-list">
                  {patients.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: 'var(--space-6)', color: 'var(--color-text-secondary)' }}>
                      No patients in queue. All appointments completed or cancelled.
                    </div>
                  ) : (
                    patients.map(p => (
                      <div key={p.id} className={`queue-list-item ${selectedPatient && selectedPatient.id === p.id ? 'selected' : ''}`} onClick={() => { setSelectedPatientId(p.id); setActiveView('case-view'); }}>
                        <div className="patient-main-info">
                          <div className="avatar-small">{p.name.split(' ').map(n => n[0]).join('')}</div>
                          <div>
                            <strong>{p.name}</strong>
                            <p className="sub-text">{p.age} years old · {p.gender}</p>
                          </div>
                        </div>
                        <div className="patient-complaint-info">
                          <strong>Chief Complaint:</strong>
                          <p className="sub-text text-truncate">{p.symptoms.chiefComplaint}</p>
                        </div>
                        <div className="queue-actions" style={{ display: 'flex', gap: 'var(--space-2)' }}>
                          <button className="btn btn-primary btn-sm" onClick={(e) => { e.stopPropagation(); setSelectedPatientId(p.id); setActiveView('case-view'); }}>
                            Open Consultation
                          </button>
                          <button
                            className="btn btn-secondary btn-sm"
                            style={{ borderColor: 'var(--color-warm)', color: 'var(--color-warm)' }}
                            onClick={(e) => {
                              e.stopPropagation();
                              if (window.confirm(`Are you sure you want to cancel the appointment for ${p.name}?`)) {
                                setPatients(prev => prev.filter(patient => patient.id !== p.id));
                              }
                            }}
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {activeView === 'case-view' && (
            <div className="tab-panel case-view-panel animate-fade-in-up">
              {/* Patient Top Header Bar */}
              {selectedPatient ? (
                <>
                  <div className="patient-case-header glass-card">
                    <div className="patient-case-profile">
                      <div className="avatar-large">{selectedPatient.name.split(' ').map(n => n[0]).join('')}</div>
                      <div>
                        <h2>{selectedPatient.name}</h2>
                        <p className="lead-text">{selectedPatient.age} years · {selectedPatient.gender} · Blood Group {selectedPatient.bloodGroup}</p>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
                      <button
                        className="btn btn-secondary"
                        style={{ borderColor: 'var(--color-warm)', color: 'var(--color-warm)' }}
                        onClick={() => {
                          if (window.confirm(`Are you sure you want to cancel the appointment for ${selectedPatient.name}?`)) {
                            setPatients(prev => prev.filter(p => p.id !== selectedPatient.id));
                            setActiveView('overview');
                          }
                        }}
                      >
                        Cancel Appointment
                      </button>
                      <button className="btn btn-secondary" onClick={() => setActiveView('overview')}>
                        ← Back to Queue
                      </button>
                    </div>
                  </div>

                  <div className="case-view-grid" style={{ gridTemplateColumns: '2.1fr 1fr' }}>
                    {/* Left Column: Intake details & reports */}
                    <div className="left-column">

                      {/* Tab Selector for Patient Info */}
                      <div className="case-tabs-row" style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)', marginBottom: 'var(--space-4)' }}>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => setCaseActiveTab('summary')}
                          style={caseActiveTab === 'summary' ? { backgroundColor: 'var(--color-primary)', color: '#fff', borderColor: 'var(--color-primary)' } : {}}
                        >
                          📝 Symptoms
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => setCaseActiveTab('notebook')}
                          style={caseActiveTab === 'notebook' ? { backgroundColor: 'var(--color-accent)', color: '#050d1a', borderColor: 'var(--color-accent)' } : {}}
                        >
                          📖 Clinical Notebook (Final Report)
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => setCaseActiveTab('history')}
                          style={caseActiveTab === 'history' ? { backgroundColor: 'var(--color-primary)', color: '#fff', borderColor: 'var(--color-primary)' } : {}}
                        >
                          📋 Medical History & Meds
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => setCaseActiveTab('reports')}
                          style={caseActiveTab === 'reports' ? { backgroundColor: 'var(--color-primary)', color: '#fff', borderColor: 'var(--color-primary)' } : {}}
                        >
                          📂 Reports & Timeline
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => setCaseActiveTab('chat')}
                          style={caseActiveTab === 'chat' ? { backgroundColor: 'var(--color-secondary)', color: '#fff', borderColor: 'var(--color-secondary)' } : {}}
                        >
                          🤖 AI Chat: {selectedPatient.name}
                        </button>
                      </div>

                      {caseActiveTab === 'notebook' && (
                        <div className="glass-card section-card" style={{ padding: 'var(--space-6)', minHeight: '600px', display: 'flex', flexDirection: 'column' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-4)' }}>
                            <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}>
                              📖 Clinical Report Notebook
                            </h3>
                            <span className="badge badge-accent">AI Generated</span>
                          </div>
                          <div className="divider" style={{ margin: '0 0 var(--space-4) 0' }}></div>
                          
                          {/* Notebook paper style layout */}
                          <div style={{
                            flex: 1,
                            backgroundColor: '#faf8f5',
                            borderLeft: '4px solid #dcd7cd',
                            boxShadow: 'inset 0 0 10px rgba(0,0,0,0.05)',
                            padding: 'var(--space-6)',
                            color: '#2d2b2a',
                            fontFamily: '"Georgia", serif',
                            lineHeight: '1.8',
                            fontSize: '1.05rem',
                            borderRadius: '4px',
                            overflowY: 'auto'
                          }}>
                            {selectedPatient?.aiSummary?.fullReport ? (
                              <ReactMarkdown>{selectedPatient.aiSummary.fullReport}</ReactMarkdown>
                            ) : (
                              <div style={{ textAlign: 'center', padding: 'var(--space-8)', color: 'var(--color-text-secondary)' }}>
                                <div style={{ fontSize: '2.5rem', marginBottom: '12px' }}>📋</div>
                                <h4 style={{ fontSize: '1.2rem', marginBottom: '8px', color: 'var(--color-text-primary)' }}>Report not available</h4>
                                <p style={{ fontSize: '0.9rem', color: 'var(--color-text-secondary)', maxWidth: '400px', margin: '0 auto' }}>
                                  No pre-check report has been generated in the database for Consultation ID: <strong>{selectedPatient?.ConsultationId || selectedPatient?.id}</strong>.
                                </p>
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {caseActiveTab === 'summary' && (
                        <>
                          {/* Section: Symptoms details */}
                          <div className="glass-card section-card">
                            <h3>Symptoms Description (Patient Intake Form)</h3>
                            <div className="divider"></div>
                            <p><strong>Chief Complaint:</strong> {selectedPatient.symptoms.chiefComplaint}</p>
                            <p><strong>Duration:</strong> {selectedPatient.symptoms.duration} · <strong>Severity:</strong> {selectedPatient.symptoms.severity}</p>
                            <p><strong>Fever present:</strong> {selectedPatient.symptoms.fever} · <strong>Difficulty Breathing:</strong> {selectedPatient.symptoms.difficultyBreathing}</p>
                            <div className="divider"></div>
                            <p><strong>Full Narrative:</strong> "{selectedPatient.symptoms.description}"</p>
                          </div>
                        </>
                      )}

                      {caseActiveTab === 'history' && (
                        <>
                          {/* Section: Medical History & Allergies */}
                          <div className="glass-card section-card grid-2-columns">
                            <div>
                              <h3>Medical History</h3>
                              <div className="divider"></div>
                              <p><strong>Diabetes:</strong> {selectedPatient.medicalHistory.diabetes ? 'Yes' : 'No'}</p>
                              <p><strong>Hypertension:</strong> {selectedPatient.medicalHistory.hypertension ? 'Yes' : 'No'}</p>
                              <p><strong>Asthma:</strong> {selectedPatient.medicalHistory.asthma ? 'Yes' : 'No'}</p>
                              <p><strong>Heart Disease:</strong> {selectedPatient.medicalHistory.heartDisease ? 'Yes' : 'No'}</p>
                              <p><strong>Surgeries:</strong> {selectedPatient.medicalHistory.surgeries || 'None'}</p>
                              <p><strong>Other Conditions:</strong> {selectedPatient.medicalHistory.otherConditions || 'None'}</p>
                            </div>

                            <div>
                              <h3>Allergies & Drugs</h3>
                              <div className="divider"></div>
                              <p><strong>Medicine:</strong> <span style={{ color: 'var(--color-warm)' }}>{selectedPatient.allergies.medicine || 'None'}</span></p>
                              <p><strong>Food:</strong> {selectedPatient.allergies.food || 'None'}</p>
                              <p><strong>Environmental:</strong> {selectedPatient.allergies.environmental || 'None'}</p>
                            </div>
                          </div>

                          {/* Section: Medications */}
                          <div className="glass-card section-card">
                            <h3>Current Medications</h3>
                            <div className="divider"></div>
                            <table className="medication-table" style={{ width: '100%' }}>
                              <thead>
                                <tr>
                                  <th>Medication</th>
                                  <th>Dosage</th>
                                  <th>Frequency</th>
                                </tr>
                              </thead>
                              <tbody>
                                {selectedPatient.medications.map((m, idx) => (
                                  <tr key={idx}>
                                    <td><strong>{m.name}</strong></td>
                                    <td>{m.dosage}</td>
                                    <td>{m.frequency}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </>
                      )}

                      {caseActiveTab === 'reports' && (
                        <>
                          {/* Section: Medical Reports Viewer */}
                          <div className="glass-card section-card">
                            <h3>Uploaded Medical Reports ({selectedPatient.reports.length})</h3>
                            <div className="divider"></div>
                            <div className="reports-vertical-list">
                              {selectedPatient.reports.map((r, idx) => (
                                <div key={idx} className="report-item-card" style={{ background: 'var(--color-bg-secondary)' }}>
                                  <div className="report-icon">📄</div>
                                  <div className="report-info">
                                    <strong>{r.name}</strong> ({r.size})
                                    <p style={{ fontStyle: 'italic', fontSize: '0.8rem', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
                                      AI Findings: {r.aiNotes}
                                    </p>
                                  </div>
                                  <button 
                                    type="button" 
                                    className="btn btn-secondary btn-sm" 
                                    onClick={() => {
                                      if (r.fileUrl) {
                                        window.open(r.fileUrl, '_blank');
                                      } else {
                                        alert(`Opening original report file ${r.name} in secure preview mode.`);
                                      }
                                    }}
                                  >
                                    View PDF / Original
                                  </button>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Section: Patient Timeline History */}
                          <div className="glass-card section-card">
                            <h3>Patient Visit Timeline & Past Diagnoses</h3>
                            <div className="divider"></div>
                            <div className="timeline-trail">
                              {selectedPatient.timeline.map((event, idx) => (
                                <div key={idx} className="timeline-node">
                                  <div className="timeline-node-dot"></div>
                                  <div className="timeline-node-content">
                                    <strong>{event.date} - {event.type}</strong>
                                    <p className="sub-text">Assigned by: {event.doctor}</p>
                                    <p><strong>Diagnosis:</strong> {event.diagnosis}</p>
                                    <p className="prescription-text">💊 Prescription: {event.prescription}</p>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </>
                      )}

                      {caseActiveTab === 'chat' && (
                        <div className="glass-card section-card" style={{ display: 'flex', flexDirection: 'column', height: '550px' }}>
                          <h3>AI Consultation Chatbot</h3>
                          <p className="section-subtitle">Ask details about {selectedPatient.name}'s records (e.g. allergies, previous visits, medications).</p>
                          <div className="divider" style={{ margin: 'var(--space-3) 0' }}></div>

                          <div className="chat-messages-area" style={{ flex: 1, overflowY: 'auto', padding: 'var(--space-2)', display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
                            {currentChatHistory.map((msg) => (
                              <div 
                                key={msg.id} 
                                className={`chat-message-bubble ${msg.sender === 'user' ? 'message-user' : 'message-ai'}`} 
                                style={{ 
                                  alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start', 
                                  background: msg.sender === 'user' ? 'var(--color-primary)' : '#1e293b', 
                                  color: '#ffffff', 
                                  padding: 'var(--space-3) var(--space-4)', 
                                  borderRadius: 'var(--radius-lg)', 
                                  maxWidth: '85%',
                                  boxShadow: '0 2px 5px rgba(0,0,0,0.1)',
                                  border: msg.sender === 'user' ? 'none' : '1px solid #334155',
                                  fontSize: '0.98rem',
                                  lineHeight: '1.6'
                                }}
                              >
                                <div className="message-text">
                                  <strong style={{ color: msg.sender === 'user' ? '#ffffff' : '#38bdf8', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                    {msg.sender === 'user' ? 'You' : 'AI Assistant'}
                                  </strong>
                                  <div style={{ marginTop: '4px', fontWeight: '500' }}>{msg.text}</div>
                                </div>
                              </div>
                            ))}
                            {patientChatTyping && (
                              <div className="chat-message-bubble message-ai typing-indicator" style={{ alignSelf: 'flex-start' }}>
                                <span></span>
                                <span></span>
                                <span></span>
                              </div>
                            )}
                          </div>

                          <form className="chat-input-area" onSubmit={handleSendPatientChatMessage} style={{ display: 'flex', gap: 'var(--space-2)', marginTop: 'var(--space-3)' }}>
                            <input
                              type="text"
                              className="auth-form__input"
                              placeholder={`Ask AI about ${selectedPatient.name}'s records...`}
                              value={patientChatInput}
                              onChange={(e) => setPatientChatInput(e.target.value)}
                              style={{ flex: 1 }}
                            />
                            <button type="submit" className="btn btn-primary btn-sm">Send</button>
                          </form>
                        </div>
                      )}
                    </div>

                    {/* Right Column: Interactive Clinical Notes & Prescription generator */}
                    <div className="right-column">
                      <div className="glass-card section-card sticky-card">
                        <h3>Active Consultation Notes</h3>
                        <p className="section-subtitle">Record clinical findings, diagnostic notes, and write prescriptions.</p>
                        <div className="divider"></div>

                        <form onSubmit={handleSubmitPrescription}>
                          <div className="form-group">
                            <label>Clinical Consultation Notes</label>
                            <textarea
                              placeholder="Type heart rate, blood pressure, physical examination notes..."
                              className="auth-form__input auth-form__textarea"
                              rows={4}
                              value={clinicalNotes}
                              onChange={(e) => setClinicalNotes(e.target.value)}
                            />
                          </div>

                          <div className="form-group" style={{ marginTop: 'var(--space-4)' }}>
                            <label>Record Diagnosis / Outcome</label>
                            <input
                              type="text"
                              placeholder="e.g. Mild Angina pectoris"
                              className="auth-form__input"
                              value={diagnosisInput}
                              onChange={(e) => setDiagnosisInput(e.target.value)}
                            />
                          </div>

                          <div className="form-group" style={{ marginTop: 'var(--space-4)' }}>
                            <label>Request Further Investigations / Labs</label>
                            <input
                              type="text"
                              placeholder="e.g. Urgent Cardiac Troponin-I test, 12-lead ECG"
                              className="auth-form__input"
                              value={investigationsInput}
                              onChange={(e) => setInvestigationsInput(e.target.value)}
                            />
                          </div>

                          <div className="divider" style={{ margin: 'var(--space-6) 0' }}></div>

                          {/* Prescription Generator */}
                          <h3>Generate New Prescription</h3>
                          <p className="section-subtitle">Medicines added here will update the patient portal instantly.</p>

                          <div className="prescription-builder" style={{ marginTop: 'var(--space-4)' }}>
                            <div className="form-group">
                              <label>Medicine Name</label>
                              <input
                                type="text"
                                placeholder="e.g. Lisinopril"
                                className="auth-form__input"
                                value={prescriptionForm.name}
                                onChange={(e) => setPrescriptionForm({ ...prescriptionForm, name: e.target.value })}
                              />
                            </div>

                            <div className="form-grid-3" style={{ marginTop: 'var(--space-2)' }}>
                              <input
                                type="text"
                                placeholder="Dosage (e.g. 10mg)"
                                className="auth-form__input"
                                value={prescriptionForm.dosage}
                                onChange={(e) => setPrescriptionForm({ ...prescriptionForm, dosage: e.target.value })}
                              />
                              <input
                                type="text"
                                placeholder="Freq (e.g. Once Daily)"
                                className="auth-form__input"
                                value={prescriptionForm.frequency}
                                onChange={(e) => setPrescriptionForm({ ...prescriptionForm, frequency: e.target.value })}
                              />
                              <input
                                type="text"
                                placeholder="Duration (e.g. 30 days)"
                                className="auth-form__input"
                                value={prescriptionForm.duration}
                                onChange={(e) => setPrescriptionForm({ ...prescriptionForm, duration: e.target.value })}
                              />
                            </div>

                            <button type="button" className="btn btn-secondary btn-sm" style={{ marginTop: 'var(--space-3)', width: '100%' }} onClick={handleAddMedToPrescription}>
                              ➕ Add to Prescription List
                            </button>
                          </div>

                          {/* Prescribed Meds Preview */}
                          {prescribedMeds.length > 0 && (
                            <div className="prescription-previews-list" style={{ marginTop: 'var(--space-4)' }}>
                              <h4>Prescribed Medications:</h4>
                              <ul>
                                {prescribedMeds.map((med, index) => (
                                  <li key={index} className="prescribed-med-tag">
                                    <span><strong>{med.name}</strong> - {med.dosage} ({med.frequency} for {med.duration})</span>
                                    <button type="button" className="remove-med-btn" onClick={() => handleRemoveMedFromPrescription(index)}>✕</button>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}

                          <button
                            type="submit"
                            className="btn btn-primary auth-form__submit"
                            style={{ marginTop: 'var(--space-6)', width: '100%', justifyContent: 'center' }}
                            disabled={prescriptionUploaded}
                          >
                            {prescriptionUploaded ? 'Uploading & Syncing...' : 'Finalize & Upload Prescription'}
                          </button>
                        </form>
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <div className="glass-card section-card" style={{ textAlign: 'center', padding: 'var(--space-8)' }}>
                  <h3>No Patient Selected or Active in Queue</h3>
                  <p className="section-subtitle">Please select a patient from the queue or manage settings below.</p>
                  <button className="btn btn-primary" style={{ marginTop: 'var(--space-4)' }} onClick={() => setActiveView('overview')}>
                    Go to Queue
                  </button>
                </div>
              )}
            </div>
          )}

          {activeView === 'chat' && (
            <div className="tab-panel chat-panel animate-fade-in-up">
              <AiChat />
            </div>
          )}

          {activeView === 'settings' && (
            <div className="tab-panel settings-panel animate-fade-in-up">
              <div className="case-view-grid">
                {/* Left Column: Qualifications Manager */}
                <div className="left-column">
                  <div className="glass-card section-card">
                    <h3>Manage Qualifications</h3>
                    <p className="section-subtitle">Add or remove your medical qualifications displayed on your profile.</p>
                    <div className="divider"></div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)', marginBottom: 'var(--space-4)' }}>
                      {qualifications.map((qual, idx) => (
                        <div
                          key={idx}
                          className="prescribed-med-tag"
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '8px',
                            padding: '6px 12px',
                            background: 'var(--color-primary-dim)',
                            color: 'var(--color-primary)',
                            borderRadius: 'var(--radius-full)',
                            border: '1px solid var(--color-border)'
                          }}
                        >
                          <strong>{qual}</strong>
                          <button
                            type="button"
                            className="remove-med-btn"
                            onClick={() => handleRemoveQualification(idx)}
                          >
                            ✕
                          </button>
                        </div>
                      ))}
                    </div>

                    <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
                      <input
                        type="text"
                        placeholder="e.g. FCPS, FRCP, MD (Pediatrics)"
                        className="auth-form__input"
                        value={newQual}
                        onChange={(e) => setNewQual(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddQualification();
                          }
                        }}
                      />
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={handleAddQualification}
                      >
                        Add
                      </button>
                    </div>
                  </div>
                </div>

                {/* Right Column: Timings Manager */}
                <div className="right-column">
                  <div className="glass-card section-card">
                    <h3>Available Timings</h3>
                    <p className="section-subtitle">Set your weekly consultation hours and active days.</p>
                    <div className="divider"></div>

                    <div className="form-group" style={{ marginBottom: 'var(--space-4)' }}>
                      <label>Daily Hours</label>
                      <div style={{ display: 'flex', gap: 'var(--space-2)', marginTop: 'var(--space-2)' }}>
                        <div style={{ flex: 1 }}>
                          <span style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)', display: 'block', marginBottom: '4px' }}>Start Time</span>
                          <input
                            type="time"
                            className="auth-form__input"
                            value={timing.startTime}
                            onChange={(e) => setTiming(prev => ({ ...prev, startTime: e.target.value }))}
                          />
                        </div>
                        <div style={{ flex: 1 }}>
                          <span style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)', display: 'block', marginBottom: '4px' }}>End Time</span>
                          <input
                            type="time"
                            className="auth-form__input"
                            value={timing.endTime}
                            onChange={(e) => setTiming(prev => ({ ...prev, endTime: e.target.value }))}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="form-group">
                      <label>Active Days</label>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-2)', marginTop: 'var(--space-2)' }}>
                        {daysOfWeek.map((day) => {
                          const isChecked = timing.days.includes(day);
                          return (
                            <label key={day} style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '0.9rem' }}>
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={() => {
                                  if (isChecked) {
                                    setTiming(prev => ({ ...prev, days: prev.days.filter(d => d !== day) }));
                                  } else {
                                    setTiming(prev => ({ ...prev, days: [...prev.days, day] }));
                                  }
                                }}
                              />
                              {day}
                            </label>
                          );
                        })}
                      </div>
                    </div>

                    <button
                      type="button"
                      className="btn btn-primary"
                      style={{ marginTop: 'var(--space-6)', width: '100%', justifyContent: 'center' }}
                      onClick={saveTimings}
                    >
                      Save Timings
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default DoctorDashboard;
