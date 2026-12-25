import React, { useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from 'framer-motion';
import { SignupPage } from './pages/SignupPage';
import { LoginPage } from './pages/LoginPage';
import { WelcomePage } from './pages/WelcomePage';
import { OnboardingPage } from './pages/OnboardingPage';
import { DashboardPage } from './pages/DashboardPage';
import { RoomEditorPage } from './pages/RoomEditorPage';
import {
  fetchSavedDesigns,
  fetchUserProjects,
  getCurrentSessionUser,
  saveDesignSnapshot,
  saveUserProject,
  signOutUser,
  updateUserProfile,
} from './services/authService';
import { AppRoute, RoomProject, SavedDesign, UserProfile } from './types/roomify';

export function App() {
  const prefersReduced = useReducedMotion();
  const [route, setRoute] = useState<AppRoute>('signup');
  const [user, setUser] = useState<UserProfile | null>(null);
  const [projects, setProjects] = useState<RoomProject[]>([]);
  const [savedDesigns, setSavedDesigns] = useState<SavedDesign[]>([]);
  const [activeProject, setActiveProject] = useState<RoomProject | null>(null);
  const [booting, setBooting] = useState(true);

  useEffect(() => {
    (async () => {
      const existing = await getCurrentSessionUser();
      if (existing) {
        setUser(existing);
        const [p, s] = await Promise.all([
          fetchUserProjects(existing.id),
          fetchSavedDesigns(existing.id),
        ]);
        setProjects(p);
        setSavedDesigns(s);
        setRoute('dashboard');
      }
      setBooting(false);
    })();
  }, []);

  const loadWorkspaceData = async (u: UserProfile) => {
    const [p, s] = await Promise.all([fetchUserProjects(u.id), fetchSavedDesigns(u.id)]);
    setProjects(p);
    setSavedDesigns(s);
  };

  const handleSignupSuccess = async (newUser: UserProfile) => {
    setUser(newUser);
    await loadWorkspaceData(newUser);
    setRoute('welcome');
  };

  const handleLoginSuccess = async (loggedInUser: UserProfile) => {
    setUser(loggedInUser);
    await loadWorkspaceData(loggedInUser);
    setRoute('dashboard');
  };

  const handleCreateProject = async (project: RoomProject) => {
    const saved = await saveUserProject(project);
    setProjects((prev) => [saved, ...prev.filter((p) => p.id !== saved.id)]);
    setActiveProject(saved);
    setRoute('editor');
  };

  const handleOpenProject = (project: RoomProject) => {
    setActiveProject(project);
    setRoute('editor');
  };

  const handleSaveProject = async (updated: RoomProject, captureSnapshot = false) => {
    const saved = await saveUserProject(updated);
    setProjects((prev) => [saved, ...prev.filter((p) => p.id !== saved.id)]);
    setActiveProject(saved);
    if (captureSnapshot && user) {
      const snap = await saveDesignSnapshot(user.id, saved);
      setSavedDesigns((prev) => [snap, ...prev]);
    }
  };

  const handleUpdateProfile = async (
    updates: Partial<Pick<UserProfile, 'fullName' | 'preferredStyle' | 'colorTheme'>>
  ) => {
    if (!user) return;
    const updated = await updateUserProfile(user.id, updates);
    if (updated) setUser(updated);
  };

  const handleSignOut = async () => {
    await signOutUser();
    setUser(null);
    setProjects([]);
    setSavedDesigns([]);
    setActiveProject(null);
    setRoute('login');
  };

  if (booting) {
    return (
      <div className="min-h-screen w-full roomify-grid-bg flex items-center justify-center">
        <div className="flex items-center gap-2.5 text-sm font-display font-semibold text-[#181A1F]">
          <span className="w-2.5 h-2.5 rounded-full bg-[#48A983] animate-ping" />
          Loading Roomify Studio...
        </div>
      </div>
    );
  }

  // Distinct cinematic transition presets per route
  const getMotionProps = (currentRoute: AppRoute) => {
    if (prefersReduced) {
      return {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: 0.01 },
      };
    }

    if (currentRoute === 'editor') {
      // Cinematic zoom transition into the selected 3D room
      return {
        initial: { opacity: 0, scale: 0.93 },
        animate: { opacity: 1, scale: 1 },
        exit: { opacity: 0, scale: 0.97 },
        transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] as const },
      };
    }

    if (currentRoute === 'welcome') {
      // Smooth fade + slight scale transition from Signup
      return {
        initial: { opacity: 0, scale: 0.97 },
        animate: { opacity: 1, scale: 1 },
        exit: { opacity: 0, scale: 1.02 },
        transition: { duration: 0.48, ease: [0.22, 1, 0.36, 1] as const },
      };
    }

    // Consistent fade and subtle directional slide
    return {
      initial: { opacity: 0, y: 12 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: -10 },
      transition: { duration: 0.38, ease: [0.22, 1, 0.36, 1] as const },
    };
  };

  const motionProps = getMotionProps(route);

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence mode="wait">
        {route === 'signup' && (
          <motion.div key="signup" {...motionProps}>
            <SignupPage
              onSuccess={handleSignupSuccess}
              onNavigateLogin={() => setRoute('login')}
            />
          </motion.div>
        )}

        {route === 'login' && (
          <motion.div key="login" {...motionProps}>
            <LoginPage
              onSuccess={handleLoginSuccess}
              onNavigateSignup={() => setRoute('signup')}
            />
          </motion.div>
        )}

        {route === 'welcome' && user && (
          <motion.div key="welcome" {...motionProps}>
            <WelcomePage user={user} onContinue={() => setRoute('onboarding')} />
          </motion.div>
        )}

        {route === 'onboarding' && user && (
          <motion.div key="onboarding" {...motionProps}>
            <OnboardingPage
              user={user}
              onCreateProject={handleCreateProject}
              onSkipToDashboard={() => setRoute('dashboard')}
            />
          </motion.div>
        )}

        {route === 'dashboard' && user && (
          <motion.div key="dashboard" {...motionProps}>
            <DashboardPage
              user={user}
              projects={projects}
              savedDesigns={savedDesigns}
              onOpenProject={handleOpenProject}
              onCreateNewRoom={() => setRoute('onboarding')}
              onUseTemplate={handleCreateProject}
              onUpdateProfile={handleUpdateProfile}
              onSignOut={handleSignOut}
            />
          </motion.div>
        )}

        {route === 'editor' && activeProject && (
          <motion.div key="editor" {...motionProps}>
            <RoomEditorPage
              project={activeProject}
              onSaveProject={handleSaveProject}
              onBackToDashboard={() => setRoute('dashboard')}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}

export default App;
