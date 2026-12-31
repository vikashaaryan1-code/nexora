'use client';

import Link from 'next/link';
import React, { useEffect, useState } from 'react';
import { Employee, Task, TaskStatus } from '@agency/types';
import { Award, CheckSquare, Code2, Users } from 'lucide-react';
import { apiFetch } from '../../lib/api';

const TASK_STATES: TaskStatus[] = [
  'Backlog',
  'Assigned',
  'In Progress',
  'Review',
  'Client Approval',
  'Done',
  'Blocked',
];

export default function EmployeeAndDevWorkspacePage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);

  const loadData = async () => {
    try {
      const [t, e] = await Promise.all([
        apiFetch<Task[]>('/tasks'),
        apiFetch<Employee[]>('/employees'),
      ]);
      if (t.success && t.data) setTasks(t.data);
      if (e.success && e.data) setEmployees(e.data);
    } catch {
      // ignore if API offline
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleTaskStatus = async (taskId: string, status: TaskStatus) => {
    await apiFetch(`/tasks/${taskId}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    loadData();
  };

  return (
    <div className="container-page" style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
      <div>
        <h1 style={{ margin: '0 0 6px', fontSize: 28, color: 'var(--color-navy)' }}>
          Employee Workspace, HRMS & Development Factory
        </h1>
        <p style={{ margin: 0, fontSize: 14, color: 'var(--color-muted)' }}>
          M06, M07 & M12: Task lifecycle transitions, global employee directory, and deployment factory gates.
        </p>
      </div>

      {/* Task Lifecycle Table */}
      <section>
        <h2 style={{ margin: '0 0 12px', fontSize: 18, color: 'var(--color-navy)', display: 'flex', alignItems: 'center', gap: 8 }}>
          <CheckSquare size={18} color="var(--color-primary)" /> Production Task Lifecycle ({tasks.length})
        </h2>
        <div className="card table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Task</th>
                <th>Department</th>
                <th>Assignee</th>
                <th>Priority</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {tasks.map((t) => (
                <tr key={t.id}>
                  <td style={{ fontWeight: 600, color: 'var(--color-navy)' }}>{t.title}</td>
                  <td><span className="badge">{t.department}</span></td>
                  <td>{t.assigneeName}</td>
                  <td><span className="badge badge-warning">{t.priority}</span></td>
                  <td>
                    <select
                      className="select"
                      style={{ width: 'auto', padding: '5px 8px', fontSize: 12 }}
                      value={t.status}
                      onChange={(e) => handleTaskStatus(t.id, e.target.value as TaskStatus)}
                    >
                      {TASK_STATES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* HRMS & Dev Factory */}
      <div className="grid-responsive grid-responsive-2">
        <section className="card">
          <h2 style={{ margin: '0 0 12px', fontSize: 17, color: 'var(--color-navy)', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Users size={17} color="var(--color-primary)" /> Global Employee Directory (HRMS)
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {employees.map((emp) => (
              <div
                key={emp.id}
                style={{
                  border: '1px solid var(--color-border)',
                  borderRadius: 10,
                  padding: 12,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <div>
                  <strong style={{ fontSize: 14, color: 'var(--color-navy)' }}>{emp.name}</strong>
                  <div style={{ fontSize: 12, color: 'var(--color-muted)' }}>
                    {emp.title} • {emp.department} ({emp.country})
                  </div>
                </div>
                <span className="badge badge-success">{emp.attendanceStatus}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h2 style={{ margin: 0, fontSize: 17, color: 'var(--color-navy)', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Code2 size={17} color="var(--color-primary)" /> Development Factory (M12)
          </h2>
          <p style={{ margin: 0, fontSize: 13, color: 'var(--color-muted)' }}>
            Supported templates: WordPress, Shopify, WooCommerce, Next.js, Node.js/Express, React Native. All production releases require QA + human deployment approval.
          </p>
          <div style={{ border: '1px solid var(--color-border)', borderRadius: 10, padding: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong style={{ fontSize: 14 }}>Aurora Shopify Multi-Currency v2.4</strong>
              <span className="badge badge-warning">Awaiting Release Gate</span>
            </div>
            <div style={{ fontSize: 12, color: 'var(--color-muted)', marginTop: 4 }}>
              Staging: Passed • Security Scan: Clean • Rollback Snapshot: Ready
            </div>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 4 }}>
            <Link href="/documents" className="btn btn-primary" style={{ fontSize: 12.5 }}>
              <Award size={14} /> My Salary Slip & Offer Letter
            </Link>
            <Link href="/training" className="btn btn-outline" style={{ fontSize: 12.5 }}>
              Training Kit (PDF)
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
