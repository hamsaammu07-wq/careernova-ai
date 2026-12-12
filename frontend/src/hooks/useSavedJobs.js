import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { candidateService } from '../services/candidateService';

export function useSavedJobs() {
  const { isAuthenticated, user } = useAuth();
  const isCandidate = isAuthenticated && user?.role === 'CANDIDATE';
  const [savedJobs, setSavedJobs] = useState([]);
  const [loading, setLoading] = useState(false);

  const refreshSavedJobs = useCallback(async () => {
    if (!isCandidate) {
      setSavedJobs([]);
      return;
    }
    setLoading(true);
    try {
      const jobs = await candidateService.getSavedJobs();
      setSavedJobs(jobs);
    } finally {
      setLoading(false);
    }
  }, [isCandidate]);

  useEffect(() => {
    refreshSavedJobs().catch(() => {
      // Handled per-page when displaying saved jobs
    });
  }, [refreshSavedJobs]);

  const savedIds = savedJobs.map((job) => job.id);

  const toggleSavedJob = useCallback(
    async (jobId) => {
      if (!isCandidate) {
        throw new Error('Please sign in as a candidate to save jobs.');
      }
      const alreadySaved = savedIds.some((id) => String(id) === String(jobId));
      if (alreadySaved) {
        await candidateService.removeSavedJob(jobId);
        setSavedJobs((prev) => prev.filter((job) => String(job.id) !== String(jobId)));
      } else {
        const saved = await candidateService.saveJob(jobId);
        setSavedJobs((prev) => [...prev, saved]);
      }
    },
    [isCandidate, savedIds]
  );

  const isSaved = useCallback(
    (jobId) => savedIds.some((id) => String(id) === String(jobId)),
    [savedIds]
  );

  return { savedJobs, savedIds, loading, refreshSavedJobs, toggleSavedJob, isSaved };
}
