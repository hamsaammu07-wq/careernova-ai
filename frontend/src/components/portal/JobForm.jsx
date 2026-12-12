import { useState } from 'react';
import { JOB_CATEGORIES } from '../../data/sampleHomepageData';
import { hasFormErrors, validateRequired } from '../../utils/validators';

const INITIAL_STATE = {
  title: '',
  category: 'java-developer',
  location: '',
  workMode: 'Hybrid',
  employmentType: 'Full-Time',
  experience: '',
  salary: '',
  skills: '',
  description: '',
  requirements: '',
  applicationDeadline: '',
  status: 'ACTIVE',
};

export default function JobForm({
  initialValues = null,
  submitLabel = 'Publish Job Opening',
  submitting = false,
  onSubmit,
  onCancel,
}) {
  const [form, setForm] = useState(() => ({
    ...INITIAL_STATE,
    ...(initialValues || {}),
    skills: Array.isArray(initialValues?.skills)
      ? initialValues.skills.join(', ')
      : initialValues?.skills || '',
    requirements: Array.isArray(initialValues?.requirements)
      ? initialValues.requirements.join('\n')
      : initialValues?.requirements || '',
    applicationDeadline: initialValues?.applicationDeadline || '',
  }));
  const [errors, setErrors] = useState({});

  const updateField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const nextErrors = {
      title: validateRequired(form.title, 'Job title'),
      location: validateRequired(form.location, 'Location'),
      experience: validateRequired(form.experience, 'Experience level'),
      salary: validateRequired(form.salary, 'Salary range'),
      skills: validateRequired(form.skills, 'Required skills'),
      description: validateRequired(form.description, 'Role description'),
    };
    setErrors(nextErrors);
    if (hasFormErrors(nextErrors)) {
      return;
    }

    onSubmit({
      ...form,
      applicationDeadline: form.applicationDeadline || null,
      skills: form.skills
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      requirements: form.requirements
        .split('\n')
        .map((r) => r.trim())
        .filter(Boolean),
    });
  };

  return (
    <form className="form-grid" onSubmit={handleSubmit} noValidate>
      <div className="form-field">
        <label className="form-label" htmlFor="job-title">
          Job Title *
        </label>
        <input
          id="job-title"
          className={`form-control${errors.title ? ' form-control--error' : ''}`}
          value={form.title}
          onChange={(e) => updateField('title', e.target.value)}
          placeholder="e.g. Senior Java Spring Boot Developer"
        />
        {errors.title && <span className="form-error">{errors.title}</span>}
      </div>

      <div className="form-field">
        <label className="form-label" htmlFor="job-category">
          Job Category *
        </label>
        <select
          id="job-category"
          className="form-control"
          value={form.category}
          onChange={(e) => updateField('category', e.target.value)}
        >
          {JOB_CATEGORIES.map((cat) => (
            <option key={cat.slug} value={cat.slug}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      <div className="form-field">
        <label className="form-label" htmlFor="job-location">
          Location *
        </label>
        <input
          id="job-location"
          className={`form-control${errors.location ? ' form-control--error' : ''}`}
          value={form.location}
          onChange={(e) => updateField('location', e.target.value)}
          placeholder="e.g. Bengaluru, IN or Remote"
        />
        {errors.location && <span className="form-error">{errors.location}</span>}
      </div>

      <div className="form-field">
        <label className="form-label" htmlFor="job-work-mode">
          Work Mode
        </label>
        <select
          id="job-work-mode"
          className="form-control"
          value={form.workMode}
          onChange={(e) => updateField('workMode', e.target.value)}
        >
          <option value="Hybrid">Hybrid</option>
          <option value="Remote">Remote</option>
          <option value="On-site">On-site</option>
        </select>
      </div>

      <div className="form-field">
        <label className="form-label" htmlFor="job-emp-type">
          Employment Type
        </label>
        <select
          id="job-emp-type"
          className="form-control"
          value={form.employmentType}
          onChange={(e) => updateField('employmentType', e.target.value)}
        >
          <option value="Full-Time">Full-Time</option>
          <option value="Part-Time">Part-Time</option>
          <option value="Contract">Contract</option>
          <option value="Internship">Internship</option>
        </select>
      </div>

      <div className="form-field">
        <label className="form-label" htmlFor="job-exp">
          Experience Level *
        </label>
        <input
          id="job-exp"
          className={`form-control${errors.experience ? ' form-control--error' : ''}`}
          value={form.experience}
          onChange={(e) => updateField('experience', e.target.value)}
          placeholder="e.g. Mid-Senior (3–6 yrs)"
        />
        {errors.experience && <span className="form-error">{errors.experience}</span>}
      </div>

      <div className="form-field">
        <label className="form-label" htmlFor="job-salary">
          Salary Range *
        </label>
        <input
          id="job-salary"
          className={`form-control${errors.salary ? ' form-control--error' : ''}`}
          value={form.salary}
          onChange={(e) => updateField('salary', e.target.value)}
          placeholder="e.g. ₹16L – ₹24L / yr"
        />
        {errors.salary && <span className="form-error">{errors.salary}</span>}
      </div>

      <div className="form-field">
        <label className="form-label" htmlFor="job-deadline">
          Application Deadline
        </label>
        <input
          id="job-deadline"
          type="date"
          className="form-control"
          value={form.applicationDeadline}
          onChange={(e) => updateField('applicationDeadline', e.target.value)}
        />
      </div>

      <div className="form-field form-grid--full">
        <label className="form-label" htmlFor="job-skills">
          Required Skills (comma-separated) *
        </label>
        <input
          id="job-skills"
          className={`form-control${errors.skills ? ' form-control--error' : ''}`}
          value={form.skills}
          onChange={(e) => updateField('skills', e.target.value)}
          placeholder="Java 21, Spring Boot, Spring Security, MySQL 8, React.js"
        />
        {errors.skills && <span className="form-error">{errors.skills}</span>}
      </div>

      <div className="form-field form-grid--full">
        <label className="form-label" htmlFor="job-description">
          Role Description *
        </label>
        <textarea
          id="job-description"
          rows={4}
          className={`form-control${errors.description ? ' form-control--error' : ''}`}
          value={form.description}
          onChange={(e) => updateField('description', e.target.value)}
          placeholder="Describe key architecture ownership, team mission, and engineering stack..."
        />
        {errors.description && <span className="form-error">{errors.description}</span>}
      </div>

      <div className="form-field form-grid--full">
        <label className="form-label" htmlFor="job-requirements">
          Key Requirements (one per line)
        </label>
        <textarea
          id="job-requirements"
          rows={3}
          className="form-control"
          value={form.requirements}
          onChange={(e) => updateField('requirements', e.target.value)}
          placeholder="4+ years Java & Spring Boot&#10;Experience with MySQL 8 & REST APIs"
        />
      </div>

      <div className="form-actions form-grid--full">
        <button type="submit" className="btn btn--primary" disabled={submitting}>
          {submitting ? 'Saving...' : submitLabel}
        </button>
        {onCancel && (
          <button type="button" className="btn btn--secondary" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
