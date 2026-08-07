"use client";

import React from "react";
import { CalendarIcon, ClockIcon, PlusIcon } from "@/components/ui/icons";

export default function CalendarPage() {
  const hours = Array.from({ length: 10 }, (_, i) => i + 8);
  const days = ["Mon 28", "Tue 29", "Wed 30", "Thu 31", "Fri 1", "Sat 2", "Sun 3"];

  const events = [
    { day: 0, dayName: "Mon 28", startHour: 10, time: "10:00 - 11:00 AM", duration: 1, title: "Strategy Review", subtitle: "Pinnacle Group", color: "#00BFA6" },
    { day: 0, dayName: "Mon 28", startHour: 14, time: "2:00 - 3:30 PM", duration: 1.5, title: "Platform Demo", subtitle: "James Rivera", color: "#38D9FF" },
    { day: 1, dayName: "Tue 29", startHour: 9, time: "9:00 - 9:30 AM", duration: 0.5, title: "Daily Sync", subtitle: "Operations", color: "#22C55E" },
    { day: 1, dayName: "Tue 29", startHour: 16, time: "4:00 - 5:00 PM", duration: 1, title: "Sprint Review", subtitle: "Engineering", color: "#F59E0B" },
    { day: 2, dayName: "Wed 30", startHour: 11, time: "11:00 AM - 1:00 PM", duration: 2, title: "Client Workshop", subtitle: "Nova Digital", color: "#00BFA6" },
    { day: 3, dayName: "Thu 31", startHour: 13, time: "1:00 - 2:00 PM", duration: 1, title: "Quarterly Review", subtitle: "Leadership", color: "#38D9FF" },
    { day: 4, dayName: "Fri 1", startHour: 9, time: "9:00 - 10:00 AM", duration: 1, title: "All Hands", subtitle: "Company-wide", color: "#22C55E" },
  ];

  return (
    <div>
      <div className="dashboard-header">
        <h1 className="dashboard-greeting"><span>Calendar</span></h1>
        <p className="dashboard-subtitle">Schedule management, appointment booking & resource availability.</p>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-card-header">
            <span className="kpi-card-label">This Week</span>
            <div className="kpi-card-icon"><CalendarIcon size={18} /></div>
          </div>
          <div className="kpi-card-value">12</div>
          <span className="kpi-card-change positive">Events scheduled</span>
        </div>
        <div className="kpi-card">
          <div className="kpi-card-header">
            <span className="kpi-card-label">Today</span>
            <div className="kpi-card-icon"><ClockIcon size={18} /></div>
          </div>
          <div className="kpi-card-value">3</div>
          <span className="kpi-card-change positive">Appointments remaining</span>
        </div>
        <div className="kpi-card">
          <div className="kpi-card-header">
            <span className="kpi-card-label">Capacity</span>
            <div className="kpi-card-icon"><CalendarIcon size={18} /></div>
          </div>
          <div className="kpi-card-value">68%</div>
          <span className="kpi-card-change positive">Open schedule slots</span>
        </div>
      </div>

      <div className="dash-card">
        <div className="dash-card-header">
          <h2 className="dash-card-title">Schedule — July 28 – Aug 3</h2>
          <button className="btn btn-primary" style={{ fontSize: "var(--text-xs)" }}>
            <PlusIcon size={14} /> New Event
          </button>
        </div>

        {/* Mobile Agenda List View */}
        <div className="calendar-mobile-agenda">
          {events.map((event, idx) => (
            <div
              key={idx}
              style={{
                padding: "var(--space-3)",
                borderRadius: "var(--radius-md)",
                background: "var(--color-bg-secondary)",
                borderLeft: `4px solid ${event.color}`,
                display: "flex",
                flexDirection: "column",
                gap: "2px",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: "var(--text-xs)", fontWeight: 700, color: "var(--color-brand-primary)", textTransform: "uppercase" }}>
                  {event.dayName}
                </span>
                <span style={{ fontSize: "0.6875rem", color: "var(--color-text-tertiary)", fontFamily: "var(--font-mono)" }}>
                  {event.time}
                </span>
              </div>
              <div style={{ fontSize: "var(--text-sm)", fontWeight: 600, color: "var(--color-text-primary)" }}>
                {event.title}
              </div>
              <div style={{ fontSize: "var(--text-xs)", color: "var(--color-text-secondary)" }}>
                {event.subtitle}
              </div>
            </div>
          ))}
        </div>

        {/* Desktop Week Grid View */}
        <div className="dash-card-body calendar-week-grid" style={{ overflowX: "auto", padding: 0 }}>
          <div style={{ display: "grid", gridTemplateColumns: "60px repeat(7, 1fr)", minWidth: 800 }}>
            <div style={{ padding: "var(--space-3)", borderBottom: "1px solid var(--color-surface-border)", borderRight: "1px solid var(--color-surface-border)" }}></div>
            {days.map((day, i) => (
              <div key={i} style={{ padding: "var(--space-3)", textAlign: "center", fontSize: "var(--text-xs)", fontWeight: 600, color: i === 0 ? "var(--color-brand-primary)" : "var(--color-text-tertiary)", borderBottom: "1px solid var(--color-surface-border)", borderRight: "1px solid rgba(255,255,255,0.03)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                {day}
              </div>
            ))}

            {hours.map((hour) => (
              <React.Fragment key={`row-${hour}`}>
                <div style={{ padding: "var(--space-2) var(--space-3)", fontSize: "var(--text-xs)", color: "var(--color-text-muted)", borderRight: "1px solid var(--color-surface-border)", height: 56, display: "flex", alignItems: "flex-start", fontFamily: "var(--font-mono)" }}>
                  {hour}:00
                </div>
                {days.map((_, dayIdx) => {
                  const event = events.find(e => e.day === dayIdx && e.startHour === hour);
                  return (
                    <div key={`cell-${hour}-${dayIdx}`} style={{ borderRight: "1px solid rgba(255,255,255,0.03)", borderBottom: "1px solid rgba(255,255,255,0.03)", height: 56, position: "relative", padding: 2 }}>
                      {event && (
                        <div style={{
                          position: "absolute", top: 2, left: 2, right: 2,
                          height: `${event.duration * 56 - 4}px`,
                          background: `rgba(0, 191, 166, 0.12)`,
                          borderLeft: `3px solid ${event.color}`,
                          borderRadius: "var(--radius-sm)",
                          padding: "var(--space-1) var(--space-2)",
                          overflow: "hidden",
                          zIndex: 1,
                        }}>
                          <div style={{ fontSize: "0.6875rem", fontWeight: 600, color: "var(--color-text-primary)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{event.title}</div>
                          <div style={{ fontSize: "0.625rem", color: "var(--color-text-tertiary)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{event.subtitle}</div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
