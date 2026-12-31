'use client';

import React, { useEffect, useState } from 'react';
import { Award, Briefcase, CheckCircle2, ClipboardCheck, Sparkles } from 'lucide-react';
import { apiFetch } from '../../lib/api';

interface JobOpening {
  id: string;
  title: string;
  type: string;
  location: string;
  stipendOrCtc: string;
}

interface Question {
  id: string;
  question: string;
  options: string[];
}

interface ApplicationResult {
  id: string;
  jobTitle: string;
  name: string;
  testScorePercent?: number;
  status: string;
}

export default function CareersAndRecruitmentPage() {
  const [jobs, setJobs] = useState<JobOpening[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [selectedJobId, setSelectedJobId] = useState('job-1');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState('');

  const [application, setApplication] = useState<ApplicationResult | null>(null);
  const [answers, setAnswers] = useState<number[]>([1, 1, 0, 0, 1]);
  const [testResult, setTestResult] = useState<ApplicationResult | null>(null);

  useEffect(() => {
    apiFetch<{ jobs: JobOpening[]; questions: Question[] }>('/careers/jobs', {}, false)
      .then((res) => {
        if (res.success && res.data) {
          setJobs(res.data.jobs);
          setQuestions(res.data.questions);
        }
      })
      .catch(() => {});
  }, []);

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await apiFetch<ApplicationResult>(
      '/careers/apply',
      {
        method: 'POST',
        body: JSON.stringify({ jobId: selectedJobId, name, email, phone, portfolioUrl }),
      },
      false
    );
    if (res.success && res.data) {
      setApplication(res.data);
      setTestResult(null);
    }
  };

  const handleSubmitTest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!application) return;
    const res = await apiFetch<ApplicationResult>(
      '/careers/submit-test',
      {
        method: 'POST',
        body: JSON.stringify({ applicationId: application.id, answers }),
      },
      false
    );
    if (res.success && res.data) {
      setTestResult(res.data);
    }
  };

  return (
    <div className="container-page" style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
      <section
        className="panel"
        style={{ background: 'linear-gradient(135deg, #142C4B 0%, #24508F 100%)', color: '#fff' }}
      >
        <span className="badge" style={{ background: 'rgba(255,255,255,0.16)', color: '#fff' }}>
          <Sparkles size={13} /> Nexora Recruitment, Jobs & Internships + Screening Test
        </span>
        <h1 style={{ margin: '10px 0 6px', fontSize: 30 }}>
          Build the 2027 AI Agency Revolution With Us
        </h1>
        <p style={{ margin: 0, fontSize: 14.5, color: 'rgba(255,255,255,0.88)', maxWidth: 760 }}>
          Apply for Full-Time Jobs or Paid Internships, complete the instant 5-Question Online Screening Test, and qualify directly for Offer Letter / Internship Certificate onboarding.
        </p>
      </section>

      {/* Open Roles */}
      <section className="grid-responsive grid-responsive-2 grid-responsive-3">
        {jobs.map((job) => (
          <div
            key={job.id}
            className="card"
            style={{
              borderColor: selectedJobId === job.id ? 'var(--color-primary)' : undefined,
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
            }}
          >
            <span className={`badge ${job.type.includes('Internship') ? 'badge-warning' : 'badge-success'}`}>
              <Briefcase size={12} /> {job.type}
            </span>
            <h2 style={{ margin: 0, fontSize: 16, color: 'var(--color-navy)' }}>{job.title}</h2>
            <div style={{ fontSize: 12.5, color: 'var(--color-muted)' }}>{job.location}</div>
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--color-primary)' }}>{job.stipendOrCtc}</div>
            <button
              type="button"
              className={`btn ${selectedJobId === job.id ? 'btn-primary' : 'btn-outline'}`}
              style={{ marginTop: 'auto', fontSize: 12.5 }}
              onClick={() => setSelectedJobId(job.id)}
            >
              {selectedJobId === job.id ? 'Selected Role' : 'Apply for Role'}
            </button>
          </div>
        ))}
      </section>

      {/* Application + Screening Test */}
      <div className="grid-responsive grid-responsive-2">
        <section className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h2 style={{ margin: 0, fontSize: 18, color: 'var(--color-navy)' }}>
            Step 1: Submit Job / Internship Application
          </h2>
          <form onSubmit={handleApply} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <select className="select" value={selectedJobId} onChange={(e) => setSelectedJobId(e.target.value)}>
              {jobs.map((j) => (
                <option key={j.id} value={j.id}>{j.title} ({j.type})</option>
              ))}
            </select>
            <input className="input" required placeholder="Full Name" value={name} onChange={(e) => setName(e.target.value)} />
            <input className="input" type="email" required placeholder="Email Address" value={email} onChange={(e) => setEmail(e.target.value)} />
            <input className="input" required placeholder="Phone / WhatsApp" value={phone} onChange={(e) => setPhone(e.target.value)} />
            <input className="input" placeholder="GitHub / Portfolio / LinkedIn URL (Optional)" value={portfolioUrl} onChange={(e) => setPortfolioUrl(e.target.value)} />
            <button type="submit" className="btn btn-primary">Submit & Unlock Screening Test</button>
          </form>
        </section>

        <section className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h2 style={{ margin: 0, fontSize: 18, color: 'var(--color-navy)', display: 'flex', alignItems: 'center', gap: 8 }}>
            <ClipboardCheck size={18} color="var(--color-primary)" /> Step 2: Online Recruitment Screening Test
          </h2>
          {!application ? (
            <p style={{ margin: 0, fontSize: 13.5, color: 'var(--color-muted)' }}>
              Submit Step 1 first to unlock your instant 5-question screening assessment.
            </p>
          ) : testResult ? (
            <div className="card" style={{ background: '#e6f4ea', borderColor: '#0f9d58' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, color: '#0d652d' }}>
                <CheckCircle2 size={18} /> Test Evaluated: {testResult.testScorePercent}%
              </div>
              <p style={{ margin: '6px 0 0', fontSize: 13, color: '#1e4620' }}>
                Status: <strong>{testResult.status}</strong> • Application ID: <span className="mono">{testResult.id}</span>
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmitTest} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="badge badge-success" style={{ width: 'fit-content' }}>
                <Award size={13} /> Candidate: {application.name} ({application.id})
              </div>
              {questions.map((q, qIdx) => (
                <div key={q.id} style={{ borderBottom: '1px solid var(--color-border)', paddingBottom: 8 }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--color-navy)', marginBottom: 4 }}>
                    {qIdx + 1}. {q.question}
                  </div>
                  <select
                    className="select"
                    value={answers[qIdx] ?? 0}
                    onChange={(e) => {
                      const next = [...answers];
                      next[qIdx] = Number(e.target.value);
                      setAnswers(next);
                    }}
                  >
                    {q.options.map((opt, oIdx) => (
                      <option key={opt} value={oIdx}>{opt}</option>
                    ))}
                  </select>
                </div>
              ))}
              <button type="submit" className="btn btn-primary">Submit Screening Test</button>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}
