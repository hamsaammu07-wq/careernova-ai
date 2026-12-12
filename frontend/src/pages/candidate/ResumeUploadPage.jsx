import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, FileText, Upload } from 'lucide-react';
import CandidateLayout from '../../layouts/CandidateLayout';
import { ErrorBanner } from '../../components/portal/StateFeedback';
import { getApiErrorMessage } from '../../services/apiClient';
import { candidateService } from '../../services/candidateService';
import { useToast } from '../../context/ToastContext';

export default function ResumeUploadPage() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [activeResume, setActiveResume] = useState(null);
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);
  const { showSuccess, showError } = useToast();

  useEffect(() => {
    let active = true;
    candidateService
      .getResumes()
      .then((list) => {
        if (!active) return;
        const latest = list.find((r) => r.active) || list[0] || null;
        setActiveResume(latest);
      })
      .catch(() => {
        // Handled cleanly if no resume uploaded yet
      });
    return () => {
      active = false;
    };
  }, []);

  const handleFileChange = (event) => {
    setError('');
    const file = event.target.files?.[0];
    if (!file) return;

    const isPdfMime = file.type === 'application/pdf' || file.type === '';
    if (!/\.pdf$/i.test(file.name) || !isPdfMime) {
      setError('Please upload a valid PDF (.pdf) resume file.');
      setSelectedFile(null);
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('PDF file size must be 5 MB or less.');
      setSelectedFile(null);
      return;
    }

    setSelectedFile(file);
  };

  const handleUpload = async (event) => {
    event.preventDefault();
    if (!selectedFile) {
      setError('Select a PDF resume file before uploading.');
      return;
    }

    setUploading(true);
    setError('');
    try {
      const saved = await candidateService.uploadResume(selectedFile);
      setActiveResume(saved);
      setSelectedFile(null);
      showSuccess('PDF resume uploaded, extracted with PDFBox, and analyzed.');
    } catch (err) {
      const msg = getApiErrorMessage(err, 'Unable to upload and extract PDF resume.');
      setError(msg);
      showError(msg);
    } finally {
      setUploading(false);
    }
  };

  return (
    <CandidateLayout
      pageTitle="Resume Upload"
      pageSubtitle="Upload a PDF resume for Apache PDFBox extraction and compatibility analysis."
    >
      <div className="two-col-grid">
        <section className="panel-card" style={{ display: 'grid', gap: 18 }}>
          <div>
            <h2 className="panel-card__title">Upload PDF Resume</h2>
            <p className="panel-card__subtitle">Supported format: PDF (.pdf, Max 5 MB)</p>
          </div>

          <ErrorBanner message={error} />

          <form onSubmit={handleUpload} style={{ display: 'grid', gap: 16 }}>
            <label
              htmlFor="resume-file-input"
              style={{
                border: '2px dashed var(--cn-royal-500)',
                borderRadius: 14,
                padding: '34px 20px',
                textAlign: 'center',
                backgroundColor: 'var(--cn-ice-50)',
                cursor: 'pointer',
                display: 'grid',
                gap: 8,
              }}
            >
              <Upload size={28} color="#2563eb" style={{ marginInline: 'auto' }} aria-hidden="true" />
              <span style={{ fontWeight: 700, color: 'var(--cn-navy-900)' }}>
                {selectedFile ? selectedFile.name : 'Choose a PDF resume file to upload'}
              </span>
              <span style={{ fontSize: '0.84rem', color: 'var(--cn-slate-600)' }}>
                {selectedFile
                  ? `${(selectedFile.size / 1024).toFixed(1)} KB ready`
                  : 'Click to browse local PDF files'}
              </span>
              <input
                id="resume-file-input"
                type="file"
                accept="application/pdf,.pdf"
                onChange={handleFileChange}
                style={{ display: 'none' }}
              />
            </label>

            <button type="submit" className="btn btn--primary" disabled={uploading}>
              {uploading ? 'Extracting & Analyzing PDF...' : 'Upload & Analyze PDF'}
            </button>
          </form>
        </section>

        <section className="panel-card" style={{ display: 'grid', gap: 16, alignContent: 'start' }}>
          <h2 className="panel-card__title">Active Resume on Profile</h2>
          {activeResume ? (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                padding: 16,
                borderRadius: 12,
                backgroundColor: 'var(--cn-slate-50)',
                border: '1px solid var(--cn-slate-200)',
              }}
            >
              <div className="portal-stat-card__icon">
                <FileText size={20} aria-hidden="true" />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, color: 'var(--cn-navy-900)' }}>
                  {activeResume.fileName}
                </div>
                <div
                  style={{
                    fontSize: '0.82rem',
                    color: 'var(--cn-emerald-600)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 5,
                  }}
                >
                  <CheckCircle2 size={14} aria-hidden="true" />
                  Overall Score: {activeResume.overallScore}/100
                </div>
              </div>
            </div>
          ) : (
            <p style={{ color: 'var(--cn-slate-600)', fontSize: '0.9rem' }}>
              No PDF resume uploaded yet. Upload a PDF to extract skills, education, experience,
              and compatibility insights.
            </p>
          )}

          <Link to="/candidate/ai-resume-analyzer" className="btn btn--secondary">
            Open Resume Analyzer Report
          </Link>
        </section>
      </div>
    </CandidateLayout>
  );
}
